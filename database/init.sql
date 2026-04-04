DROP TABLE IF EXISTS "Case Assignment";
DROP TABLE IF EXISTS "Case";
DROP TABLE IF EXISTS "Client";
DROP TABLE IF EXISTS "Lawyer";
DROP TABLE IF EXISTS "Office";

CREATE TABLE "Office" (
    office_id   SERIAL PRIMARY KEY,
    office_name VARCHAR(100) NOT NULL
);

CREATE TABLE "Lawyer" (
    lawyer_id   SERIAL PRIMARY KEY,
    lawyer_name VARCHAR(100) NOT NULL,
    office_id   INT REFERENCES "Office"(office_id)
);

CREATE TABLE "Client" (
    client_id   SERIAL PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL
);

CREATE TABLE "Case" (
    case_id    SERIAL PRIMARY KEY,
    case_name  VARCHAR(200) NOT NULL,
    client_id  INT REFERENCES "Client"(client_id),
    status     VARCHAR(20) NOT NULL CHECK (status IN ('Created', 'Closed', 'Pending')),
    priority   VARCHAR(10) NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
    start_date DATE,
    close_date DATE,
    amount     NUMERIC(12, 2) NOT NULL
);

CREATE TABLE "Case Assignment" (
    assignment_id SERIAL PRIMARY KEY,
    case_id       INT NOT NULL REFERENCES "Case"(case_id) ON DELETE CASCADE,
    lawyer_id     INT NOT NULL REFERENCES "Lawyer"(lawyer_id) ON DELETE CASCADE,
    UNIQUE(case_id, lawyer_id)
);

INSERT INTO "Office" (office_id, office_name) VALUES
    (1, 'New York Office'),
    (2, 'Los Angeles Office'),
    (3, 'Chicago Office');
ALTER SEQUENCE "Office_office_id_seq" RESTART WITH 4;

INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES
    (1, 'John Smith',    1),
    (2, 'Emily Johnson', 1),
    (3, 'Michael Brown', 2),
    (4, 'Sarah Davis',   3),
    (5, 'David Wilson',  2),
    (6, 'Lisa Chen',     3);
ALTER SEQUENCE "Lawyer_lawyer_id_seq" RESTART WITH 7;

INSERT INTO "Client" (client_id, client_name) VALUES
    (1, 'Acme Corporation'),
    (2, 'Global Tech Inc.'),
    (3, 'Sunrise Holdings'),
    (4, 'Delta Enterprises'),
    (5, 'Pacific Trading Co.'),
    (6, 'Metro Finance Group'),
    (7, 'Atlas Logistics'),
    (8, 'Pinnacle Media'),
    (9, 'Crescent Energy'),
    (10, 'Vertex Pharma');
ALTER SEQUENCE "Client_client_id_seq" RESTART WITH 11;

INSERT INTO "Case" (case_id, case_name, client_id, status, priority, start_date, close_date, amount) VALUES
    (1,  'Contract Dispute #2025-001',     1, 'Closed',  'High',   '2025-10-05', '2025-10-28', 25000.00),
    (2,  'IP Licensing Review #2025-002',  2, 'Closed',  'Medium', '2025-10-12', '2025-10-30', 18000.00),
    (3,  'Employment Screening #2025-003', 3, 'Closed',  'Low',    '2025-10-22', '2025-11-05', 12000.00),
    (4,  'Trademark Filing #2025-004',     4, 'Closed',  'Medium', '2025-11-01', '2025-11-20', 9500.00),
    (5,  'Corporate Merger #2025-005',     5, 'Closed',  'High',   '2025-11-08', '2025-11-27', 85000.00),
    (6,  'Lease Agreement #2025-006',      6, 'Closed',  'Low',    '2025-11-14', '2025-11-28', 7200.00),
    (7,  'Insurance Claim #2025-007',      7, 'Created', 'High',   '2025-11-25', NULL,         22000.00),
    (8,  'Tax Compliance #2025-008',       8, 'Closed',  'Medium', '2025-12-03', '2025-12-22', 30000.00),
    (9,  'Data Privacy Audit #2025-009',   9, 'Closed',  'High',   '2025-12-11', '2025-12-29', 15000.00),
    (10, 'Partnership Dispute #2025-010', 10, 'Pending', 'High',   '2025-12-20', NULL,         45000.00),
    (11, 'Securities Fraud #2025-011',     1, 'Closed',  'High',   '2026-01-05', '2026-01-18', 120000.00),
    (12, 'Vendor Contract #2025-012',      3, 'Closed',  'Low',    '2026-01-12', '2026-01-25', 11000.00),
    (13, 'Workplace Injury #2025-013',     5, 'Closed',  'High',   '2026-01-20', '2026-01-30', 55000.00),
    (14, 'Real Estate Closing #2025-014',  7, 'Created', 'Medium', '2026-01-28', NULL,         38000.00),
    (15, 'Antitrust Review #2025-015',     2, 'Closed',  'Medium', '2026-02-03', '2026-02-19', 67000.00),
    (16, 'Patent Infringement #2025-016',  4, 'Closed',  'High',   '2026-02-10', '2026-02-26', 92000.00),
    (17, 'Debt Collection #2025-017',      6, 'Closed',  'Low',    '2026-02-17', '2026-02-28', 8500.00),
    (18, 'Regulatory Filing #2025-018',    8, 'Pending', 'Medium', '2026-02-22', NULL,         19000.00),
    (19, 'Class Action Defense #2025-019', 9, 'Closed',  'High',   '2026-03-03', '2026-03-20', 150000.00),
    (20, 'M&A Due Diligence #2025-020',   10, 'Closed',  'Medium', '2026-03-11', '2026-03-25', 75000.00),
    (21, 'Franchise Agreement #2025-021',  1, 'Created', 'Low',    '2026-03-19', NULL,         32000.00);
ALTER SEQUENCE "Case_case_id_seq" RESTART WITH 22;

INSERT INTO "Case Assignment" (case_id, lawyer_id) VALUES
    (1, 1),
    (1, 2),
    (2, 3),
    (3, 1),
    (4, 4),
    (5, 2),
    (5, 5),
    (6, 3),
    (7, 6),
    (8, 1),
    (8, 4),
    (9, 5),
    (10, 2),
    (11, 3),
    (11, 6),
    (12, 1),
    (13, 4),
    (14, 2),
    (14, 5),
    (15, 6),
    (16, 3),
    (17, 1),
    (18, 4),
    (18, 6),
    (19, 2),
    (19, 5),
    (20, 3),
    (21, 1),
    (21, 6);
