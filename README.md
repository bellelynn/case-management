# LEXIS - Law Firm Case Management System

A single-page web application for managing legal cases in a law firm. Users can create, view, edit, and delete cases, assign lawyers, track case statuses, and monitor firm-wide statistics through an interactive dashboard.

## Tech Stack

- **Frontend:** React 19 (with Vite), Ant Design 6, ECharts
- **Backend:** Node.js, Express 5
- **Database:** PostgreSQL (via `pg` driver)
- **Routing:** React Router DOM 7 (client-side SPA routing)
- **HTTP Client:** Axios

## Features

- **Dashboard** with real-time statistics (total cases, in-progress, closed, estimated revenue) and a monthly case growth chart (bar + line)
- **Full CRUD operations** on cases — all changes persist to the PostgreSQL database
- **Client & Lawyer dropdowns** populated from the database, supporting multi-lawyer assignment per case
- **Search & filter** — search cases by name, client, or lawyer; filter by status; sort by columns
- **Responsive sidebar** with active-link highlighting, adapts to smaller screens
- **Dynamic filtering** — "Dark mode toggle" style SPA behavior with no full-page reloads

## Folder Structure

```
case-management/
├── client/                  # React frontend (Vite)
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── main.jsx         # App entry point
│       ├── App.jsx          # Layout with sidebar and routing
│       ├── api.js           # Axios instance with base URL config
│       ├── index.css         # Global styles (sidebar, layout, responsive)
│       └── pages/
│           ├── Dashboard.jsx # Statistics cards and ECharts trend chart
│           └── CaseList.jsx  # CRUD table with modal form
├── server/
│   ├── package.json
│   └── server.js            # Express API server (all CRUD endpoints)
├── database/
│   ├── init.sql             # Schema + seed data (PostgreSQL with SERIAL)
│   └── lawfirmdatabase.sql  # Alternative schema + seed data
├── package.json              # Root package (shared dependencies)
└── README.md
```

## Database Design

Five normalised tables:

| Table | Purpose |
|-------|---------|
| `Office` | Law firm office locations |
| `Lawyer` | Lawyers with FK to Office |
| `Client` | Client companies |
| `Case` | Legal cases with FK to Client, status constraint, and financials |
| `Case Assignment` | Many-to-many junction table linking Cases to Lawyers |

## How to Run

### Prerequisites

- Node.js (v18+)
- PostgreSQL running locally (e.g. via DBngin, Homebrew, or Docker)

### 1. Set up the database

```bash
psql -U postgres -f database/init.sql
```

### 2. Start the backend

```bash
cd server
npm install
npx nodemon server.js
```

The API runs on `http://localhost:5001`.

### 3. Start the frontend

```bash
cd client
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/test` | Health check |
| GET | `/api/cases` | List all cases (joined with client, lawyer, office) |
| POST | `/api/cases` | Create a new case with lawyer assignments |
| PUT | `/api/cases/:id` | Update a case and reassign lawyers |
| DELETE | `/api/cases/:id` | Delete a case (cascades to assignments) |
| GET | `/api/clients` | List all clients |
| GET | `/api/lawyers` | List all lawyers with office info |
| GET | `/api/cases/monthly-stats` | Monthly new/closed case counts for chart |

## Challenges Overcome

- **Many-to-many relationship handling:** Cases can have multiple lawyers assigned. Implementing create/update required database transactions to atomically insert into both the `Case` and `Case Assignment` tables, with rollback on failure.
- **Keeping frontend and database in sync:** Ensuring that every create, update, and delete operation calls the real API and refreshes the table from the database, rather than just manipulating local state.
- **Responsive sidebar design:** Building a sidebar that shows full labels on desktop but collapses to icons on mobile, while maintaining active-link highlighting via React Router's `NavLink`.
- **Dashboard statistics accuracy:** Computing statistics (total, in-progress, closed, revenue) directly from the live database query results, so the dashboard always reflects the current state of the data.
