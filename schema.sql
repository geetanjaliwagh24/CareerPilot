-- CareerPilot PostgreSQL Database Schema
-- Version 2 — includes TNP Admin Module (§7) tables

-- ────────────────────────────────────────
-- Core: Students
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    prn_number VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    tenth_marks NUMERIC(5,2) NOT NULL,
    twelfth_marks NUMERIC(5,2) NOT NULL,
    cgpa NUMERIC(4,2) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    passing_year INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ────────────────────────────────────────
-- TNP §7.1 — Company Records
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    logo_url VARCHAR(500),
    website VARCHAR(300),
    industry VARCHAR(150),
    description TEXT,
    created_by VARCHAR(100),                -- TNP user who created it
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ────────────────────────────────────────
-- TNP §7.1 — Placement Drives
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS company_drives (
    id SERIAL PRIMARY KEY,
    company_id INT REFERENCES companies(id) ON DELETE SET NULL,
    company_name VARCHAR(255) NOT NULL,     -- denormalized for quick reads
    logo_url VARCHAR(500),
    role VARCHAR(255) NOT NULL,
    package_lpa NUMERIC(5,2) NOT NULL,
    location VARCHAR(255) NOT NULL,
    -- Eligibility criteria
    min_cgpa NUMERIC(4,2) DEFAULT 0,
    min_tenth_marks NUMERIC(5,2) DEFAULT 0,
    min_twelfth_marks NUMERIC(5,2) DEFAULT 0,
    allowed_branches TEXT[] DEFAULT ARRAY[]::TEXT[],
    max_backlogs INT DEFAULT 0,
    -- Content
    job_description TEXT NOT NULL,
    jd_document_url VARCHAR(500),           -- uploaded JD file URL
    required_skills TEXT[] DEFAULT ARRAY[]::TEXT[],
    recruitment_stages JSONB DEFAULT '[]'::jsonb, -- e.g. [{name, date, notes}]
    -- Scheduling
    deadline DATE NOT NULL,
    drive_date DATE,
    -- Status lifecycle: DRAFT → ACTIVE → SHORTLISTED → CLOSED | POSTPONED | CANCELLED
    status VARCHAR(50) DEFAULT 'DRAFT',
    postponed_reason TEXT,
    cancelled_reason TEXT,
    -- Audit
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ────────────────────────────────────────
-- Applications
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
    id SERIAL PRIMARY KEY,
    drive_id INT REFERENCES company_drives(id) ON DELETE CASCADE,
    student_prn VARCHAR(50) REFERENCES students(prn_number) ON DELETE CASCADE,
    resume_name VARCHAR(255),
    resume_text TEXT,
    ai_score INT DEFAULT 0,
    ai_breakdown JSONB DEFAULT '{}'::jsonb,
    -- Status: APPLIED → SHORTLISTED | REJECTED | WITHDRAWN
    status VARCHAR(50) DEFAULT 'APPLIED',
    changed_by VARCHAR(100),               -- TNP member who last changed status
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(drive_id, student_prn)
);

-- ────────────────────────────────────────
-- TNP §7.2 — Notices
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notices (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'GENERAL',  -- GENERAL, DRIVE_UPDATE, CANCELLATION, CORRECTION
    related_drive_id INT REFERENCES company_drives(id) ON DELETE SET NULL,
    -- Status: DRAFT → PUBLISHED | SCHEDULED | WITHDRAWN
    status VARCHAR(50) DEFAULT 'DRAFT',
    scheduled_at TIMESTAMP,
    published_at TIMESTAMP,
    withdrawn_at TIMESTAMP,
    -- Audit
    author VARCHAR(100) NOT NULL,
    version INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notice version history (§7.2 — version history)
CREATE TABLE IF NOT EXISTS notice_versions (
    id SERIAL PRIMARY KEY,
    notice_id INT REFERENCES notices(id) ON DELETE CASCADE,
    version INT NOT NULL,
    title VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    changed_by VARCHAR(100),
    change_summary VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ────────────────────────────────────────
-- TNP §7.3 — Audit Log (sensitive changes)
-- ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,      -- 'drive', 'notice', 'application', 'company'
    entity_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,          -- e.g. 'STATUS_CHANGED', 'SHORTLIST_PUBLISHED'
    old_value JSONB,
    new_value JSONB,
    performed_by VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ────────────────────────────────────────
-- Indexes for common queries
-- ────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_drives_status ON company_drives(status);
CREATE INDEX IF NOT EXISTS idx_drives_deadline ON company_drives(deadline);
CREATE INDEX IF NOT EXISTS idx_applications_drive ON applications(drive_id);
CREATE INDEX IF NOT EXISTS idx_applications_prn ON applications(student_prn);
CREATE INDEX IF NOT EXISTS idx_notices_status ON notices(status);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id);
