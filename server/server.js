const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  user: 'postgres',
  password: '',
  database: 'postgres'
});

pool.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Successfully connected to PostgreSQL database.');
  }
});

// ---------- Health Check ----------
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend is running and connected to the database.'
  });
});

// ---------- Lookup Data ----------
app.get('/api/clients', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT client_id, client_name FROM "Client" ORDER BY client_name'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch clients:', err.message);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

app.get('/api/lawyers', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT l.lawyer_id, l.lawyer_name, o.office_name
      FROM "Lawyer" l
      LEFT JOIN "Office" o ON l.office_id = o.office_id
      ORDER BY l.lawyer_name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch lawyers:', err.message);
    res.status(500).json({ error: 'Failed to fetch lawyers' });
  }
});

// ---------- READ: Get All Cases ----------
app.get('/api/cases', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.case_id        AS "key",
        c.case_name      AS "caseName",
        c.client_id      AS "clientId",
        cl.client_name   AS "clientName",
        c.status         AS "status",
        c.priority       AS "priority",
        TO_CHAR(c.start_date, 'YYYY-MM-DD') AS "date",
        c.amount         AS "amount",
        STRING_AGG(DISTINCT l.lawyer_name, ', ')  AS "lawyerName",
        STRING_AGG(DISTINCT o.office_name, ', ')  AS "officeName",
        ARRAY_AGG(DISTINCT l.lawyer_id) FILTER (WHERE l.lawyer_id IS NOT NULL) AS "lawyerIds"
      FROM "Case" c
      LEFT JOIN "Client" cl ON c.client_id = cl.client_id
      LEFT JOIN "Case Assignment" ca ON c.case_id = ca.case_id
      LEFT JOIN "Lawyer" l ON ca.lawyer_id = l.lawyer_id
      LEFT JOIN "Office" o ON l.office_id = o.office_id
      GROUP BY c.case_id, cl.client_name, c.case_name, c.client_id, c.status, c.priority, c.start_date, c.amount
      ORDER BY CASE c.priority WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 WHEN 'Low' THEN 2 ELSE 1 END, c.case_id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch cases:', err.message);
    res.status(500).json({ error: 'Database query failed' });
  }
});

// ---------- CREATE: Add a New Case ----------
app.post('/api/cases', async (req, res) => {
  const { caseName, clientId, lawyerIds, date, amount, status, priority } = req.body;

  if (!caseName || !clientId || !status || amount == null) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Auto-generate case number: #YYYY-NNN (per year, starting from 001)
    const year = new Date().getFullYear();
    const maxResult = await client.query(
      `SELECT MAX(SUBSTRING(case_name FROM '#${year}-(\\d+)$')::INT) AS max_seq FROM "Case" WHERE case_name LIKE '%#${year}-%'`
    );
    const seq = String((maxResult.rows[0].max_seq || 0) + 1).padStart(3, '0');
    const fullCaseName = `${caseName} #${year}-${seq}`;

    const caseResult = await client.query(
      `INSERT INTO "Case" (case_name, client_id, status, priority, start_date, amount)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING case_id`,
      [fullCaseName, clientId, status, priority || 'Medium', date || null, amount]
    );
    const caseId = caseResult.rows[0].case_id;

    if (lawyerIds && lawyerIds.length > 0) {
      for (const lawyerId of lawyerIds) {
        await client.query(
          `INSERT INTO "Case Assignment" (case_id, lawyer_id) VALUES ($1, $2)`,
          [caseId, lawyerId]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, caseId });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to create case:', err.message);
    res.status(500).json({ error: 'Failed to create case' });
  } finally {
    client.release();
  }
});

// ---------- UPDATE: Edit an Existing Case ----------
app.put('/api/cases/:id', async (req, res) => {
  const { id } = req.params;
  const { caseName, clientId, lawyerIds, date, amount, status, priority } = req.body;

  // Validate required fields
  if (!caseName || !clientId || !status || amount == null) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Handle empty string dates to prevent Postgres format errors
    const safeDate = date === '' ? null : (date || null);
    const closeDate = status === 'Closed' ? new Date().toISOString().split('T')[0] : null;

    // Update the case record
    // close_date logic: if Closed, keep existing close_date or set to today; otherwise set to NULL
    const updateResult = await client.query(
      `UPDATE "Case"
       SET case_name = $1,
           client_id = $2,
           status = $3::TEXT,
           priority = $4,
           start_date = $5,
           amount = $6,
           close_date = CASE
                          WHEN $7::TEXT = 'Closed' THEN COALESCE(close_date, CURRENT_DATE)
                          ELSE NULL
                        END
       WHERE case_id = $8
       RETURNING case_id`,
      [caseName, clientId, status, priority || 'Medium', safeDate, amount, status, id]
    );

    // Return 404 if the case was not found
    if (updateResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Case not found. Please check the ID.' });
    }

    // Replace lawyer assignments
    await client.query(`DELETE FROM "Case Assignment" WHERE case_id = $1`, [id]);
    if (lawyerIds && Array.isArray(lawyerIds) && lawyerIds.length > 0) {
      for (const lawyerId of lawyerIds) {
        await client.query(
          `INSERT INTO "Case Assignment" (case_id, lawyer_id) VALUES ($1, $2)`,
          [id, lawyerId]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, updatedId: id });
  } catch (err) {
    await client.query('ROLLBACK');
    // Log the detailed error for debugging
    console.error(`Failed to update case ${id}:`, err.message);
    res.status(500).json({ error: 'Failed to update case', details: err.message });
  } finally {
    client.release();
  }
});

// ---------- DELETE: Remove a Case ----------
app.delete('/api/cases/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM "Case" WHERE case_id = $1 RETURNING case_id`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Case not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete case:', err.message);
    res.status(500).json({ error: 'Failed to delete case' });
  }
});

// ---------- Dashboard: Monthly Stats ----------
app.get('/api/cases/monthly-stats', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(ms, 'YYYY-Mon') AS "month",
        COALESCE(new_count, 0)    AS "newCases",
        COALESCE(closed_count, 0) AS "closedCases"
      FROM generate_series(
        DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months',
        DATE_TRUNC('month', CURRENT_DATE),
        '1 month'
      ) AS ms
      LEFT JOIN (
        SELECT DATE_TRUNC('month', start_date) AS m, COUNT(*) AS new_count
        FROM "Case"
        WHERE start_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months'
        GROUP BY m
      ) n ON ms = n.m
      LEFT JOIN (
        SELECT DATE_TRUNC('month', close_date) AS m, COUNT(*) AS closed_count
        FROM "Case"
        WHERE close_date IS NOT NULL
          AND close_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months'
        GROUP BY m
      ) cl ON ms = cl.m
      ORDER BY ms
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch monthly stats:', err.message);
    res.status(500).json({ error: 'Database query failed' });
  }
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
