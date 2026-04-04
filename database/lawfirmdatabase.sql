BEGIN;

DROP TABLE IF EXISTS "Case Assignment";
DROP TABLE IF EXISTS "Case";
DROP TABLE IF EXISTS "Client";
DROP TABLE IF EXISTS "Lawyer";
DROP TABLE IF EXISTS "Office";

CREATE TABLE "Office" (
    office_id   INTEGER PRIMARY KEY,
    office_name VARCHAR(100) NOT NULL
);

CREATE TABLE "Lawyer" (
    lawyer_id   INTEGER PRIMARY KEY,
    lawyer_name VARCHAR(100) NOT NULL,
    office_id   INT REFERENCES "Office"(office_id)
);

CREATE TABLE "Client" (
    client_id   INTEGER PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL
);

CREATE TABLE "Case" (
    case_id    INTEGER PRIMARY KEY,
    case_name  VARCHAR(200) NOT NULL,
    client_id  INT REFERENCES "Client"(client_id),
    status     VARCHAR(20) NOT NULL CHECK (status IN ('Created', 'Closed', 'Pending')),
    start_date DATE,
    close_date DATE,
    amount     NUMERIC(12, 2) NOT NULL
);

CREATE TABLE "Case Assignment" (
    assignment_id INTEGER PRIMARY KEY,
    case_id       INT NOT NULL REFERENCES "Case"(case_id) ON DELETE CASCADE,
    lawyer_id     INT NOT NULL REFERENCES "Lawyer"(lawyer_id) ON DELETE CASCADE,
    UNIQUE(case_id, lawyer_id)
);

INSERT INTO "Office" (office_id, office_name) VALUES (1, 'New York Office');
INSERT INTO "Office" (office_id, office_name) VALUES (2, 'Los Angeles Office');
INSERT INTO "Office" (office_id, office_name) VALUES (3, 'Chicago Office');

INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (1, 'John Smith', 1);
INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (2, 'Emily Johnson', 1);
INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (3, 'Michael Brown', 2);
INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (4, 'Sarah Davis', 3);
INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (5, 'David Wilson', 2);
INSERT INTO "Lawyer" (lawyer_id, lawyer_name, office_id) VALUES (6, 'Lisa Chen', 3);

INSERT INTO "Client" (client_id, client_name) VALUES (1, 'Acme Corporation');
INSERT INTO "Client" (client_id, client_name) VALUES (2, 'Global Tech Inc.');
INSERT INTO "Client" (client_id, client_name) VALUES (3, 'Sunrise Holdings');
INSERT INTO "Client" (client_id, client_name) VALUES (4, 'Delta Enterprises');
INSERT INTO "Client" (client_id, client_name) VALUES (5, 'Pacific Trading Co.');
INSERT INTO "Client" (client_id, client_name) VALUES (6, 'Metro Finance Group');
INSERT INTO "Client" (client_id, client_name) VALUES (7, 'Atlas Logistics');
INSERT INTO "Client" (client_id, client_name) VALUES (8, 'Pinnacle Media');
INSERT INTO "Client" (client_id, client_name) VALUES (9, 'Crescent Energy');
INSERT INTO "Client" (client_id, client_name) VALUES (10, 'Vertex Pharma');

INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (1, 'Contract Dispute #2024-001', 1, 'Closed', '2024-01-05', '2024-01-28', 25000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (2, 'IP Licensing Review #2024-002', 2, 'Closed', '2024-01-12', '2024-01-30', 18000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (3, 'Employment Screening #2024-003', 3, 'Created', '2024-01-22', NULL, 12000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (4, 'Trademark Filing #2024-004', 4, 'Closed', '2024-02-01', '2024-02-20', 9500.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (5, 'Corporate Merger #2024-005', 5, 'Closed', '2024-02-08', '2024-02-27', 85000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (6, 'Lease Agreement #2024-006', 6, 'Closed', '2024-02-14', '2024-02-28', 7200.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (7, 'Insurance Claim #2024-007', 7, 'Created', '2024-02-25', NULL, 22000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (8, 'Tax Compliance #2024-008', 8, 'Closed', '2024-03-03', '2024-03-22', 30000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (9, 'Data Privacy Audit #2024-009', 9, 'Closed', '2024-03-11', '2024-03-29', 15000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (10, 'Partnership Dispute #2024-010', 10, 'Pending', '2024-03-20', NULL, 45000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (11, 'Securities Fraud #2024-011', 1, 'Closed', '2024-04-02', '2024-04-18', 120000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (12, 'Vendor Contract #2024-012', 3, 'Closed', '2024-04-09', '2024-04-25', 11000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (13, 'Workplace Injury #2024-013', 5, 'Closed', '2024-04-15', '2024-04-30', 55000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (14, 'Real Estate Closing #2024-014', 7, 'Created', '2024-04-23', NULL, 38000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (15, 'Antitrust Review #2024-015', 2, 'Closed', '2024-05-01', '2024-05-19', 67000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (16, 'Patent Infringement #2024-016', 4, 'Closed', '2024-05-07', '2024-05-26', 92000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (17, 'Debt Collection #2024-017', 6, 'Closed', '2024-05-14', '2024-05-30', 8500.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (18, 'Regulatory Filing #2024-018', 8, 'Pending', '2024-05-22', NULL, 19000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (19, 'Class Action Defense #2024-019', 9, 'Closed', '2024-06-03', '2024-06-20', 150000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (20, 'M&A Due Diligence #2024-020', 10, 'Closed', '2024-06-11', '2024-06-28', 75000.00);
INSERT INTO "Case" (case_id, case_name, client_id, status, start_date, close_date, amount) VALUES (21, 'Franchise Agreement #2024-021', 1, 'Created', '2024-06-19', NULL, 32000.00);

INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (1, 1, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (2, 1, 2);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (3, 2, 3);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (4, 3, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (5, 4, 4);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (6, 5, 2);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (7, 5, 5);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (8, 6, 3);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (9, 7, 6);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (10, 8, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (11, 8, 4);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (12, 9, 5);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (13, 10, 2);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (14, 11, 3);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (15, 11, 6);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (16, 12, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (17, 13, 4);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (18, 14, 2);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (19, 14, 5);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (20, 15, 6);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (21, 16, 3);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (22, 17, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (23, 18, 4);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (24, 18, 6);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (25, 19, 2);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (26, 19, 5);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (27, 20, 3);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (28, 21, 1);
INSERT INTO "Case Assignment" (assignment_id, case_id, lawyer_id) VALUES (29, 21, 6);

COMMIT;
