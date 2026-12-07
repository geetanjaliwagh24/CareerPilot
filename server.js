const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ─────────────────────────────────────────────────────────────────────────────
// In-Memory Storage (mirrors the PostgreSQL schema in schema.sql)
// Replace each array with a real pg query when connecting to a live database.
// ─────────────────────────────────────────────────────────────────────────────

const db = {
  // ── Students ────────────────────────────────────────────────────────────────
  students: [
    {
      id: 1, name: "Aarav Sharma", prn_number: "2023BTCS042",
      email: "aarav.sharma@college.edu", mobile_number: "+91 9876543210",
      tenth_marks: 92.5, twelfth_marks: 89.0, cgpa: 8.85,
      branch: "Computer Science", passing_year: 2025
    },
    {
      id: 2, name: "Priya Patel", prn_number: "2023BTIT019",
      email: "priya.patel@college.edu", mobile_number: "+91 9812345678",
      tenth_marks: 95.0, twelfth_marks: 91.2, cgpa: 9.12,
      branch: "Information Technology", passing_year: 2025
    },
    {
      id: 3, name: "Rohan Verma", prn_number: "2023BTECE008",
      email: "rohan.verma@college.edu", mobile_number: "+91 9845671234",
      tenth_marks: 81.0, twelfth_marks: 79.5, cgpa: 7.60,
      branch: "Electronics & Telecom", passing_year: 2025
    },
    {
      id: 4, name: "Sneha Kulkarni", prn_number: "2023BTCS071",
      email: "sneha.kulkarni@college.edu", mobile_number: "+91 9734561289",
      tenth_marks: 88.0, twelfth_marks: 84.5, cgpa: 8.20,
      branch: "Computer Science", passing_year: 2025
    },
    {
      id: 5, name: "Arjun Mehta", prn_number: "2023BTIT033",
      email: "arjun.mehta@college.edu", mobile_number: "+91 9823456712",
      tenth_marks: 76.0, twelfth_marks: 74.0, cgpa: 7.10,
      branch: "Information Technology", passing_year: 2025
    }
  ],

  // ── Companies ────────────────────────────────────────────────────────────────
  companies: [
    {
      id: 1, name: "Google", website: "https://google.com", industry: "Technology",
      logo_url: "https://images.unsplash.com/photo-1573804633927-bf77132966a2?w=120&auto=format&fit=crop&q=80",
      description: "Multinational technology company specializing in Internet services and AI.",
      created_by: "tnp_admin", created_at: "2026-09-01T09:00:00Z"
    },
    {
      id: 2, name: "Microsoft", website: "https://microsoft.com", industry: "Technology",
      logo_url: "https://images.unsplash.com/photo-1642132652859-3ef5a1048fd1?w=120&auto=format&fit=crop&q=80",
      description: "Global leader in software, cloud computing, and productivity tools.",
      created_by: "tnp_admin", created_at: "2026-09-01T09:00:00Z"
    },
    {
      id: 3, name: "TATA Consultancy Services", website: "https://tcs.com", industry: "IT Services",
      logo_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=120&auto=format&fit=crop&q=80",
      description: "India's largest IT services company delivering digital transformation.",
      created_by: "tnp_admin", created_at: "2026-09-01T09:00:00Z"
    }
  ],

  // ── Drives ────────────────────────────────────────────────────────────────
  drives: [
    {
      id: 1, company_id: 1, company_name: "Google",
      logo_url: "https://images.unsplash.com/photo-1573804633927-bf77132966a2?w=120&auto=format&fit=crop&q=80",
      role: "Software Development Engineer (SDE-1)", package_lpa: 24.5,
      location: "Bengaluru / Remote", min_cgpa: 7.5, min_tenth_marks: 75.0,
      min_twelfth_marks: 75.0, max_backlogs: 0,
      allowed_branches: ["Computer Science", "Information Technology", "Electronics & Telecom"],
      job_description: "We are seeking talented SDE-1 engineers proficient in Data Structures, Algorithms, React, Node.js, System Design, REST APIs, PostgreSQL, and Git. The ideal candidate builds scalable cloud backend microservices and responsive modern web frontend applications.",
      required_skills: ["React", "Node.js", "PostgreSQL", "Data Structures", "Algorithms", "REST APIs", "Git", "JavaScript", "Docker"],
      recruitment_stages: [
        { name: "Online Aptitude Test", date: "2026-10-28", notes: "90 min, 60 MCQs" },
        { name: "Technical Interview Round 1", date: "2026-11-05", notes: "DSA & Coding" },
        { name: "Technical Interview Round 2", date: "2026-11-08", notes: "System Design" },
        { name: "HR Interview", date: "2026-11-10", notes: "Culture fit" }
      ],
      deadline: "2026-10-25", drive_date: "2026-10-28",
      status: "ACTIVE", created_by: "tnp_admin", updated_by: "tnp_admin",
      created_at: "2026-09-20T10:00:00Z", updated_at: "2026-09-20T10:00:00Z"
    },
    {
      id: 2, company_id: 2, company_name: "Microsoft",
      logo_url: "https://images.unsplash.com/photo-1642132652859-3ef5a1048fd1?w=120&auto=format&fit=crop&q=80",
      role: "Cloud Engineer & DevOps Trainee", package_lpa: 18.0,
      location: "Hyderabad", min_cgpa: 7.0, min_tenth_marks: 70.0,
      min_twelfth_marks: 70.0, max_backlogs: 1,
      allowed_branches: ["Computer Science", "Information Technology"],
      job_description: "Role involves working with Azure Cloud infrastructure, Docker containers, Kubernetes, CI/CD pipelines, Python scripting, Linux systems, and database management SQL systems.",
      required_skills: ["Python", "Azure", "Docker", "Kubernetes", "CI/CD", "Linux", "SQL", "Git"],
      recruitment_stages: [
        { name: "Coding Round", date: "2026-11-02", notes: "2 problems, 60 min" },
        { name: "Technical Interview", date: "2026-11-07", notes: "Azure & Cloud concepts" },
        { name: "HR Round", date: "2026-11-09", notes: "" }
      ],
      deadline: "2026-10-30", drive_date: "2026-11-02",
      status: "ACTIVE", created_by: "tnp_admin", updated_by: "tnp_admin",
      created_at: "2026-09-22T10:00:00Z", updated_at: "2026-09-22T10:00:00Z"
    },
    {
      id: 3, company_id: 3, company_name: "TATA Consultancy Services",
      logo_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=120&auto=format&fit=crop&q=80",
      role: "Digital Systems Engineer", package_lpa: 9.0,
      location: "Pune / Mumbai", min_cgpa: 6.5, min_tenth_marks: 60.0,
      min_twelfth_marks: 60.0, max_backlogs: 2,
      allowed_branches: ["Computer Science", "Information Technology", "Electronics & Telecom", "Mechanical"],
      job_description: "Looking for core developers with expertise in Java, Spring Boot, SQL, HTML, CSS, JavaScript, Agile methodologies, and Object Oriented Design patterns.",
      required_skills: ["Java", "Spring Boot", "SQL", "JavaScript", "HTML", "CSS", "OOP"],
      recruitment_stages: [
        { name: "TCS NQT", date: "2026-10-18", notes: "National Qualifier Test" },
        { name: "Technical Interview", date: "2026-10-22", notes: "" },
        { name: "Managerial Round", date: "2026-10-24", notes: "" }
      ],
      deadline: "2026-10-15", drive_date: "2026-10-18",
      status: "SHORTLISTED", created_by: "tnp_admin", updated_by: "tnp_admin",
      created_at: "2026-09-18T10:00:00Z", updated_at: "2026-10-02T14:00:00Z"
    }
  ],

  // ── Applications ────────────────────────────────────────────────────────────
  applications: [
    {
      id: 101, drive_id: 3, student_prn: "2023BTCS042",
      resume_name: "Aarav_Sharma_Resume.pdf",
      resume_text: "Aarav Sharma | SDE Aspirant. Skills: Java, Spring Boot, SQL, HTML, CSS, JavaScript, Git. Built Fullstack E-commerce system and DBMS student portal.",
      ai_score: 92,
      ai_breakdown: {
        skill_match: 95, keyword_density: 91,
        match_reason: "High alignment with Java, SQL, and Fullstack Web development requirements.",
        matched_skills: ["Java", "Spring Boot", "SQL", "JavaScript", "HTML", "CSS"],
        missing_skills: ["OOP"]
      },
      status: "SHORTLISTED", changed_by: "tnp_admin",
      applied_at: "2026-10-01T09:00:00Z", updated_at: "2026-10-02T14:00:00Z"
    },
    {
      id: 102, drive_id: 3, student_prn: "2023BTIT019",
      resume_name: "Priya_Patel_Resume.pdf",
      resume_text: "Priya Patel | Full Stack Developer. JavaScript, React, Node.js, Java, SQL, Spring Boot, HTML, CSS, OOP, Git.",
      ai_score: 96,
      ai_breakdown: {
        skill_match: 98, keyword_density: 93,
        match_reason: "Exceptional match with TCS Digital requirements.",
        matched_skills: ["Java", "Spring Boot", "SQL", "JavaScript", "HTML", "CSS", "OOP"],
        missing_skills: []
      },
      status: "SHORTLISTED", changed_by: "tnp_admin",
      applied_at: "2026-10-01T11:00:00Z", updated_at: "2026-10-02T14:00:00Z"
    },
    {
      id: 103, drive_id: 3, student_prn: "2023BTECE008",
      resume_name: "Rohan_Verma_Resume.pdf",
      resume_text: "Rohan Verma | EC Engineer. C++, VLSI, Embedded Systems, Python, MATLAB.",
      ai_score: 48,
      ai_breakdown: {
        skill_match: 28, keyword_density: 62,
        match_reason: "Low match — resume lacks Java, Spring Boot, and web development skills.",
        matched_skills: ["HTML"],
        missing_skills: ["Java", "Spring Boot", "SQL", "JavaScript", "CSS", "OOP"]
      },
      status: "REJECTED", changed_by: "tnp_admin",
      applied_at: "2026-10-01T14:00:00Z", updated_at: "2026-10-02T14:00:00Z"
    },
    {
      id: 104, drive_id: 1, student_prn: "2023BTCS071",
      resume_name: "Sneha_Kulkarni_Resume.pdf",
      resume_text: "Sneha Kulkarni | React Developer. React, Node.js, JavaScript, PostgreSQL, REST APIs, Git, Docker, Algorithms.",
      ai_score: 88,
      ai_breakdown: {
        skill_match: 89, keyword_density: 85,
        match_reason: "Strong candidate for Google SDE-1 with solid frontend and backend skills.",
        matched_skills: ["React", "Node.js", "JavaScript", "PostgreSQL", "REST APIs", "Git", "Docker"],
        missing_skills: ["Data Structures", "Algorithms"]
      },
      status: "APPLIED", changed_by: null,
      applied_at: "2026-10-03T10:00:00Z", updated_at: "2026-10-03T10:00:00Z"
    },
    {
      id: 105, drive_id: 1, student_prn: "2023BTIT033",
      resume_name: "Arjun_Mehta_Resume.pdf",
      resume_text: "Arjun Mehta | Junior Dev. JavaScript, HTML, CSS, basic React, SQL.",
      ai_score: 62,
      ai_breakdown: {
        skill_match: 55, keyword_density: 68,
        match_reason: "Moderate match — missing key backend and algorithmic skills.",
        matched_skills: ["JavaScript", "React", "REST APIs"],
        missing_skills: ["Node.js", "PostgreSQL", "Data Structures", "Algorithms", "Docker", "Git"]
      },
      status: "APPLIED", changed_by: null,
      applied_at: "2026-10-03T12:00:00Z", updated_at: "2026-10-03T12:00:00Z"
    }
  ],

  // ── Notices ─────────────────────────────────────────────────────────────────
  notices: [
    {
      id: 1, title: "Google SDE-1 Drive — Registration Open",
      body: "Applications are now open for Google Software Development Engineer (SDE-1) placement drive. All eligible students from Computer Science, IT, and ECE branches with CGPA ≥ 7.5 are encouraged to apply before the deadline on 25th October 2026.\n\nPlease upload your updated resume through CareerPilot before the deadline.",
      category: "DRIVE_UPDATE", related_drive_id: 1,
      status: "PUBLISHED", author: "tnp_admin", version: 1,
      published_at: "2026-09-21T10:00:00Z", created_at: "2026-09-20T18:00:00Z", updated_at: "2026-09-21T10:00:00Z"
    },
    {
      id: 2, title: "TCS Digital — Shortlist Announced",
      body: "The shortlist for TATA Consultancy Services Digital Systems Engineer role has been published. Shortlisted candidates will be contacted via registered email for the next round. Please check your application status on CareerPilot.\n\nCongratulations to the shortlisted students!",
      category: "DRIVE_UPDATE", related_drive_id: 3,
      status: "PUBLISHED", author: "tnp_admin", version: 1,
      published_at: "2026-10-02T15:00:00Z", created_at: "2026-10-02T14:30:00Z", updated_at: "2026-10-02T15:00:00Z"
    },
    {
      id: 3, title: "Important: Microsoft Drive — Venue Change",
      body: "[DRAFT] The Microsoft Cloud Engineer drive date may be subject to change. Please monitor CareerPilot for official updates.",
      category: "CORRECTION", related_drive_id: 2,
      status: "DRAFT", author: "tnp_admin", version: 1,
      published_at: null, created_at: "2026-10-04T09:00:00Z", updated_at: "2026-10-04T09:00:00Z"
    }
  ],

  // ── Notice Version History ────────────────────────────────────────────────
  noticeVersions: [
    {
      id: 1, notice_id: 1, version: 1,
      title: "Google SDE-1 Drive — Registration Open",
      body: "Applications are now open for Google SDE-1 placement drive...",
      changed_by: "tnp_admin", change_summary: "Initial publication",
      created_at: "2026-09-21T10:00:00Z"
    }
  ],

  // ── Audit Log ──────────────────────────────────────────────────────────────
  auditLog: [
    {
      id: 1, entity_type: "application", entity_id: 101,
      action: "STATUS_CHANGED", old_value: { status: "APPLIED" }, new_value: { status: "SHORTLISTED" },
      performed_by: "tnp_admin", notes: "Batch shortlist for TCS drive",
      created_at: "2026-10-02T14:00:00Z"
    },
    {
      id: 2, entity_type: "drive", entity_id: 3,
      action: "STATUS_CHANGED", old_value: { status: "ACTIVE" }, new_value: { status: "SHORTLISTED" },
      performed_by: "tnp_admin", notes: "Shortlist published",
      created_at: "2026-10-02T14:00:00Z"
    }
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Resume Scoring Engine
// ─────────────────────────────────────────────────────────────────────────────
function calculateAiResumeScore(resumeText, jobDescription, requiredSkills = []) {
  if (!resumeText || !jobDescription) return { score: 50, breakdown: {} };

  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach(skill => {
    if (resumeLower.includes(skill.toLowerCase())) matchedSkills.push(skill);
    else missingSkills.push(skill);
  });

  const skillMatchRatio = requiredSkills.length > 0 ? (matchedSkills.length / requiredSkills.length) : 0.7;
  const skillScore = Math.min(100, Math.round(skillMatchRatio * 100));

  const jdWords = jdLower.match(/\b[a-z]{3,}\b/g) || [];
  const uniqueJdWords = [...new Set(jdWords)].filter(w =>
    !['the', 'and', 'for', 'with', 'you', 'are', 'that', 'this', 'from', 'will'].includes(w)
  );

  let matchCount = 0;
  uniqueJdWords.forEach(word => { if (resumeLower.includes(word)) matchCount++; });
  const keywordScore = Math.min(100, Math.round((matchCount / (uniqueJdWords.length || 1)) * 100 + 20));

  const totalScore = Math.min(99, Math.max(35, Math.round(skillScore * 0.6 + keywordScore * 0.4)));

  let matchReason = "Solid candidate match. Standard background alignment with job expectations.";
  if (totalScore >= 85) matchReason = `Exceptional Match (${totalScore}%)! Strong alignment with required stack: ${matchedSkills.slice(0, 4).join(', ')}.`;
  else if (totalScore >= 70) matchReason = `Strong Candidate (${totalScore}%). Good technical coverage with minor skill gaps.`;
  else matchReason = `Moderate Match (${totalScore}%). Resume missing key skills: ${missingSkills.slice(0, 3).join(', ')}.`;

  return { score: totalScore, breakdown: { skill_match: skillScore, keyword_density: keywordScore, matched_skills: matchedSkills, missing_skills: missingSkills, match_reason: matchReason } };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: write audit log entry
// ─────────────────────────────────────────────────────────────────────────────
function writeAudit(entityType, entityId, action, oldValue, newValue, performedBy, notes = '') {
  db.auditLog.push({
    id: db.auditLog.length + 1,
    entity_type: entityType, entity_id: entityId, action,
    old_value: oldValue, new_value: newValue,
    performed_by: performedBy || 'tnp_admin', notes,
    created_at: new Date().toISOString()
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: check student eligibility for a drive
// ─────────────────────────────────────────────────────────────────────────────
function checkEligibility(student, drive) {
  const reasons = [];
  if (parseFloat(student.cgpa) < parseFloat(drive.min_cgpa))
    reasons.push(`CGPA ${student.cgpa} below minimum ${drive.min_cgpa}`);
  if (parseFloat(student.tenth_marks) < parseFloat(drive.min_tenth_marks))
    reasons.push(`10th ${student.tenth_marks}% below minimum ${drive.min_tenth_marks}%`);
  if (parseFloat(student.twelfth_marks) < parseFloat(drive.min_twelfth_marks))
    reasons.push(`12th ${student.twelfth_marks}% below minimum ${drive.min_twelfth_marks}%`);
  if (drive.allowed_branches && drive.allowed_branches.length > 0 && !drive.allowed_branches.includes(student.branch))
    reasons.push(`Branch ${student.branch} not in allowed list`);
  return { eligible: reasons.length === 0, reasons };
}

// ─────────────────────────────────────────────────────────────────────────────
// REST API Routes
// ─────────────────────────────────────────────────────────────────────────────

// ── Students ──────────────────────────────────────────────────────────────────
app.get('/api/students', (req, res) => {
  // Omit resume_text for list views
  const safe = db.students.map(({ ...s }) => s);
  res.json(safe);
});

app.get('/api/students/:prn', (req, res) => {
  const student = db.students.find(s => s.prn_number.toUpperCase() === req.params.prn.toUpperCase());
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
});

app.post('/api/students', (req, res) => {
  const profile = req.body;
  const idx = db.students.findIndex(s => s.prn_number.toUpperCase() === profile.prn_number.toUpperCase());
  if (idx >= 0) {
    db.students[idx] = { ...db.students[idx], ...profile, updated_at: new Date().toISOString() };
    return res.json({ success: true, student: db.students[idx] });
  }
  const newStudent = { id: db.students.length + 1, ...profile, created_at: new Date().toISOString() };
  db.students.push(newStudent);
  res.json({ success: true, student: newStudent });
});

// ── Companies (§7.1) ──────────────────────────────────────────────────────────
app.get('/api/companies', (req, res) => res.json(db.companies));

app.get('/api/companies/:id', (req, res) => {
  const company = db.companies.find(c => c.id === parseInt(req.params.id));
  if (!company) return res.status(404).json({ message: "Company not found" });
  res.json(company);
});

app.post('/api/companies', (req, res) => {
  const newCompany = {
    id: db.companies.length + 1, ...req.body,
    created_by: req.body.created_by || 'tnp_admin',
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  db.companies.push(newCompany);
  writeAudit('company', newCompany.id, 'CREATED', null, newCompany, newCompany.created_by);
  res.json({ success: true, company: newCompany });
});

app.put('/api/companies/:id', (req, res) => {
  const idx = db.companies.findIndex(c => c.id === parseInt(req.params.id));
  if (idx < 0) return res.status(404).json({ message: "Company not found" });
  const old = { ...db.companies[idx] };
  db.companies[idx] = { ...db.companies[idx], ...req.body, updated_at: new Date().toISOString() };
  writeAudit('company', parseInt(req.params.id), 'UPDATED', old, db.companies[idx], req.body.updated_by);
  res.json({ success: true, company: db.companies[idx] });
});

// ── Drives (§7.1) ─────────────────────────────────────────────────────────────
app.get('/api/drives', (req, res) => {
  let drives = [...db.drives];
  if (req.query.status) drives = drives.filter(d => d.status === req.query.status);
  res.json(drives);
});

app.get('/api/drives/:id', (req, res) => {
  const drive = db.drives.find(d => d.id === parseInt(req.params.id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  res.json(drive);
});

app.post('/api/drives', (req, res) => {
  const body = req.body;
  const newDrive = {
    id: db.drives.length + 1,
    ...body,
    allowed_branches: Array.isArray(body.allowed_branches)
      ? body.allowed_branches
      : (body.allowed_branches || '').split(',').map(b => b.trim()).filter(Boolean),
    required_skills: Array.isArray(body.required_skills)
      ? body.required_skills
      : (body.required_skills || '').split(',').map(s => s.trim()).filter(Boolean),
    recruitment_stages: body.recruitment_stages || [],
    status: body.status || 'DRAFT',
    created_by: body.created_by || 'tnp_admin',
    updated_by: body.created_by || 'tnp_admin',
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  db.drives.unshift(newDrive);
  writeAudit('drive', newDrive.id, 'CREATED', null, { status: newDrive.status }, newDrive.created_by);
  res.json({ success: true, drive: newDrive });
});

app.put('/api/drives/:id', (req, res) => {
  const idx = db.drives.findIndex(d => d.id === parseInt(req.params.id));
  if (idx < 0) return res.status(404).json({ message: "Drive not found" });
  const old = { ...db.drives[idx] };
  const body = req.body;
  db.drives[idx] = {
    ...db.drives[idx], ...body,
    allowed_branches: Array.isArray(body.allowed_branches)
      ? body.allowed_branches
      : (body.allowed_branches || db.drives[idx].allowed_branches.join(', ')).split(',').map(b => b.trim()).filter(Boolean),
    required_skills: Array.isArray(body.required_skills)
      ? body.required_skills
      : (body.required_skills || db.drives[idx].required_skills.join(', ')).split(',').map(s => s.trim()).filter(Boolean),
    updated_by: body.updated_by || 'tnp_admin',
    updated_at: new Date().toISOString()
  };
  if (old.status !== db.drives[idx].status)
    writeAudit('drive', parseInt(req.params.id), 'STATUS_CHANGED', { status: old.status }, { status: db.drives[idx].status }, body.updated_by);
  else
    writeAudit('drive', parseInt(req.params.id), 'UPDATED', { status: old.status }, { status: db.drives[idx].status }, body.updated_by);
  res.json({ success: true, drive: db.drives[idx] });
});

// Drive status actions (publish, postpone, cancel)
app.post('/api/drives/:id/publish', (req, res) => {
  const drive = db.drives.find(d => d.id === parseInt(req.params.id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  const old = drive.status;
  drive.status = 'ACTIVE';
  drive.updated_at = new Date().toISOString();
  writeAudit('drive', drive.id, 'PUBLISHED', { status: old }, { status: 'ACTIVE' }, req.body.by);
  res.json({ success: true, drive });
});

app.post('/api/drives/:id/postpone', (req, res) => {
  const drive = db.drives.find(d => d.id === parseInt(req.params.id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  const old = drive.status;
  drive.status = 'POSTPONED';
  drive.postponed_reason = req.body.reason || '';
  drive.updated_at = new Date().toISOString();
  writeAudit('drive', drive.id, 'POSTPONED', { status: old }, { status: 'POSTPONED', reason: drive.postponed_reason }, req.body.by);
  res.json({ success: true, drive });
});

app.post('/api/drives/:id/cancel', (req, res) => {
  const drive = db.drives.find(d => d.id === parseInt(req.params.id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  const old = drive.status;
  drive.status = 'CANCELLED';
  drive.cancelled_reason = req.body.reason || '';
  drive.updated_at = new Date().toISOString();
  writeAudit('drive', drive.id, 'CANCELLED', { status: old }, { status: 'CANCELLED', reason: drive.cancelled_reason }, req.body.by);
  res.json({ success: true, drive });
});

// Eligibility check for all students against a specific drive
app.get('/api/drives/:id/eligibility', (req, res) => {
  const drive = db.drives.find(d => d.id === parseInt(req.params.id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });

  const results = db.students.map(s => {
    const { eligible, reasons } = checkEligibility(s, drive);
    const application = db.applications.find(a => a.drive_id === drive.id && a.student_prn === s.prn_number);
    return {
      prn_number: s.prn_number, name: s.name, branch: s.branch,
      cgpa: s.cgpa, tenth_marks: s.tenth_marks, twelfth_marks: s.twelfth_marks,
      eligible, ineligibility_reasons: reasons,
      has_applied: !!application,
      application_status: application ? application.status : null,
      ai_score: application ? application.ai_score : null
    };
  });

  const summary = {
    total: results.length,
    eligible: results.filter(r => r.eligible).length,
    applied: results.filter(r => r.has_applied).length,
    shortlisted: results.filter(r => r.application_status === 'SHORTLISTED').length
  };

  res.json({ drive_id: drive.id, summary, students: results });
});

// ── Applications & Shortlisting (§7.3) ────────────────────────────────────────
app.get('/api/applications', (req, res) => {
  const { drive_id, prn, status } = req.query;
  let results = [...db.applications];
  if (drive_id) results = results.filter(a => a.drive_id === parseInt(drive_id));
  if (prn) results = results.filter(a => a.student_prn.toUpperCase() === prn.toUpperCase());
  if (status) results = results.filter(a => a.status === status);

  const enriched = results.map(app => {
    const student = db.students.find(s => s.prn_number === app.student_prn) || {};
    const drive = db.drives.find(d => d.id === app.drive_id) || {};
    return {
      ...app,
      student_name: student.name || app.student_prn,
      student_cgpa: student.cgpa || 0,
      student_branch: student.branch || 'N/A',
      tenth_marks: student.tenth_marks || 0,
      twelfth_marks: student.twelfth_marks || 0,
      company_name: drive.company_name,
      role: drive.role
    };
  });

  res.json(enriched);
});

// CSV export for a drive's applications (§7.3)
app.get('/api/drives/:id/applications/csv', (req, res) => {
  const driveId = parseInt(req.params.id);
  const drive = db.drives.find(d => d.id === driveId);
  if (!drive) return res.status(404).json({ message: "Drive not found" });

  const apps = db.applications.filter(a => a.drive_id === driveId);
  const rows = apps.map(app => {
    const s = db.students.find(st => st.prn_number === app.student_prn) || {};
    return [
      s.name || '', app.student_prn, s.branch || '', s.cgpa || '',
      s.tenth_marks || '', s.twelfth_marks || '', app.ai_score, app.status, app.applied_at
    ].join(',');
  });

  const csv = [
    'Name,PRN,Branch,CGPA,10th %,12th %,AI Score,Status,Applied At',
    ...rows
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="applications_${drive.company_name.replace(/\s/g, '_')}.csv"`);
  res.send(csv);
});

app.post('/api/apply', (req, res) => {
  const { drive_id, student_prn, resume_name, resume_text } = req.body;
  const drive = db.drives.find(d => d.id === parseInt(drive_id));
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  if (drive.status !== 'ACTIVE') return res.status(400).json({ message: "Drive is not accepting applications" });

  const student = db.students.find(s => s.prn_number === student_prn);
  if (student) {
    const { eligible, reasons } = checkEligibility(student, drive);
    if (!eligible) return res.status(403).json({ message: "Student not eligible", reasons });
  }

  const aiResult = calculateAiResumeScore(resume_text, drive.job_description, drive.required_skills);
  const newApp = {
    id: db.applications.length + 100, drive_id: parseInt(drive_id), student_prn,
    resume_name, resume_text, ai_score: aiResult.score, ai_breakdown: aiResult.breakdown,
    status: 'APPLIED', changed_by: null,
    applied_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };

  const existingIdx = db.applications.findIndex(a => a.drive_id === parseInt(drive_id) && a.student_prn === student_prn);
  if (existingIdx >= 0) db.applications[existingIdx] = newApp;
  else db.applications.push(newApp);

  res.json({ success: true, application: newApp, aiResult });
});

// Change individual application status (§7.3)
app.patch('/api/applications/:id/status', (req, res) => {
  const app = db.applications.find(a => a.id === parseInt(req.params.id));
  if (!app) return res.status(404).json({ message: "Application not found" });
  const { status, changed_by } = req.body;
  const old = app.status;
  app.status = status;
  app.changed_by = changed_by || 'tnp_admin';
  app.updated_at = new Date().toISOString();
  writeAudit('application', app.id, 'STATUS_CHANGED', { status: old }, { status }, changed_by, `Manual status update`);
  res.json({ success: true, application: app });
});

// Batch shortlist for a drive (§7.3)
app.post('/api/drives/:id/shortlist', (req, res) => {
  const driveId = parseInt(req.params.id);
  const drive = db.drives.find(d => d.id === driveId);
  if (!drive) return res.status(404).json({ message: "Drive not found" });
  const { shortlisted_prns, by } = req.body;

  const old = drive.status;
  drive.status = 'SHORTLISTED';
  drive.updated_at = new Date().toISOString();

  db.applications.forEach(app => {
    if (app.drive_id === driveId) {
      const prev = app.status;
      app.status = shortlisted_prns.includes(app.student_prn) ? 'SHORTLISTED' : 'REJECTED';
      app.changed_by = by || 'tnp_admin';
      app.updated_at = new Date().toISOString();
      if (prev !== app.status)
        writeAudit('application', app.id, 'STATUS_CHANGED', { status: prev }, { status: app.status }, by, 'Batch shortlist');
    }
  });

  writeAudit('drive', driveId, 'SHORTLIST_PUBLISHED', { status: old }, { status: 'SHORTLISTED' }, by);
  res.json({ success: true, message: `Shortlisted ${shortlisted_prns.length} candidates` });
});

// Audit history for an entity (§7.3)
app.get('/api/audit', (req, res) => {
  const { entity_type, entity_id } = req.query;
  let logs = [...db.auditLog].reverse(); // newest first
  if (entity_type) logs = logs.filter(l => l.entity_type === entity_type);
  if (entity_id) logs = logs.filter(l => l.entity_id === parseInt(entity_id));
  res.json(logs);
});

// ── Notices (§7.2) ────────────────────────────────────────────────────────────
app.get('/api/notices', (req, res) => {
  let notices = [...db.notices];
  if (req.query.status) notices = notices.filter(n => n.status === req.query.status);
  res.json(notices.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)));
});

app.get('/api/notices/:id', (req, res) => {
  const notice = db.notices.find(n => n.id === parseInt(req.params.id));
  if (!notice) return res.status(404).json({ message: "Notice not found" });
  res.json(notice);
});

app.get('/api/notices/:id/versions', (req, res) => {
  const versions = db.noticeVersions
    .filter(v => v.notice_id === parseInt(req.params.id))
    .sort((a, b) => b.version - a.version);
  res.json(versions);
});

app.post('/api/notices', (req, res) => {
  const { title, body, category, related_drive_id, status, scheduled_at, author } = req.body;
  const newNotice = {
    id: db.notices.length + 1, title, body,
    category: category || 'GENERAL',
    related_drive_id: related_drive_id || null,
    status: status || 'DRAFT',
    scheduled_at: scheduled_at || null,
    published_at: status === 'PUBLISHED' ? new Date().toISOString() : null,
    withdrawn_at: null,
    author: author || 'tnp_admin', version: 1,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  db.notices.push(newNotice);

  // Save initial version
  db.noticeVersions.push({
    id: db.noticeVersions.length + 1, notice_id: newNotice.id, version: 1,
    title, body, changed_by: newNotice.author,
    change_summary: status === 'PUBLISHED' ? 'Initial publication' : 'Draft saved',
    created_at: new Date().toISOString()
  });

  writeAudit('notice', newNotice.id, 'CREATED', null, { status: newNotice.status }, newNotice.author);
  res.json({ success: true, notice: newNotice });
});

app.put('/api/notices/:id', (req, res) => {
  const idx = db.notices.findIndex(n => n.id === parseInt(req.params.id));
  if (idx < 0) return res.status(404).json({ message: "Notice not found" });
  const old = { ...db.notices[idx] };
  const newVersion = old.version + 1;
  db.notices[idx] = {
    ...old, ...req.body, version: newVersion,
    updated_at: new Date().toISOString()
  };

  // Save version snapshot
  db.noticeVersions.push({
    id: db.noticeVersions.length + 1, notice_id: parseInt(req.params.id), version: newVersion,
    title: db.notices[idx].title, body: db.notices[idx].body,
    changed_by: req.body.author || 'tnp_admin',
    change_summary: req.body.change_summary || 'Notice updated',
    created_at: new Date().toISOString()
  });

  writeAudit('notice', parseInt(req.params.id), 'UPDATED', { title: old.title, status: old.status }, { title: db.notices[idx].title, status: db.notices[idx].status }, req.body.author);
  res.json({ success: true, notice: db.notices[idx] });
});

app.post('/api/notices/:id/publish', (req, res) => {
  const notice = db.notices.find(n => n.id === parseInt(req.params.id));
  if (!notice) return res.status(404).json({ message: "Notice not found" });
  const old = notice.status;
  notice.status = 'PUBLISHED';
  notice.published_at = new Date().toISOString();
  notice.updated_at = new Date().toISOString();
  writeAudit('notice', notice.id, 'PUBLISHED', { status: old }, { status: 'PUBLISHED' }, req.body.by);
  res.json({ success: true, notice });
});

app.post('/api/notices/:id/withdraw', (req, res) => {
  const notice = db.notices.find(n => n.id === parseInt(req.params.id));
  if (!notice) return res.status(404).json({ message: "Notice not found" });
  const old = notice.status;
  notice.status = 'WITHDRAWN';
  notice.withdrawn_at = new Date().toISOString();
  notice.updated_at = new Date().toISOString();
  writeAudit('notice', notice.id, 'WITHDRAWN', { status: old }, { status: 'WITHDRAWN' }, req.body.by);
  res.json({ success: true, notice });
});

// ── Analytics (§7.4) ──────────────────────────────────────────────────────────
app.get('/api/analytics', (req, res) => {
  const now = new Date();
  const threeDaysAhead = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  // Active drives
  const activeDrives = db.drives.filter(d => d.status === 'ACTIVE');

  // Applications by drive (counts only — no individual data)
  const appsByDrive = db.drives.map(d => {
    const apps = db.applications.filter(a => a.drive_id === d.id);
    return {
      drive_id: d.id, company_name: d.company_name, role: d.role, status: d.status,
      total_applications: apps.length,
      applied: apps.filter(a => a.status === 'APPLIED').length,
      shortlisted: apps.filter(a => a.status === 'SHORTLISTED').length,
      rejected: apps.filter(a => a.status === 'REJECTED').length
    };
  });

  // Eligibility distribution per drive
  const eligibilityByDrive = db.drives.map(d => {
    const eligible = db.students.filter(s => checkEligibility(s, d).eligible).length;
    return { drive_id: d.id, company_name: d.company_name, total_students: db.students.length, eligible_students: eligible };
  });

  // Upcoming deadlines (within 3 days)
  const upcomingDeadlines = db.drives
    .filter(d => d.status === 'ACTIVE' && new Date(d.deadline) <= threeDaysAhead)
    .map(d => ({ drive_id: d.id, company_name: d.company_name, role: d.role, deadline: d.deadline }));

  // Status distribution
  const driveStatusDist = {};
  db.drives.forEach(d => { driveStatusDist[d.status] = (driveStatusDist[d.status] || 0) + 1; });

  res.json({
    summary: {
      total_drives: db.drives.length,
      active_drives: activeDrives.length,
      total_applications: db.applications.length,
      total_students: db.students.length,
      total_notices: db.notices.filter(n => n.status === 'PUBLISHED').length
    },
    drive_status_distribution: driveStatusDist,
    applications_by_drive: appsByDrive,
    eligibility_by_drive: eligibilityByDrive,
    upcoming_deadlines: upcomingDeadlines
  });
});

// ── Authentication ───────────────────────────────────────────────────────────
const users = [
  { id: 1, email: 'student@college.edu', password: 'student123', role: 'STUDENT', name: 'Aarav Sharma', prn_number: '2023BTCS042', branch: 'Computer Science', cgpa: 8.85 },
  { id: 2, email: 'coordinator@college.edu', password: 'coord123', role: 'TNP_COORDINATOR', name: 'Prof. Ramesh Iyer', department: 'Computer Engineering' },
  { id: 3, email: 'head@college.edu', password: 'head123', role: 'TNP_HEAD', name: 'Dr. Anjali Deshmukh', designation: 'Head of Training & Placement' },
];

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email.toLowerCase() === (email || '').trim().toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid email or password' });
  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser, token: `mock-token-${user.id}-${Date.now()}` });
});

// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`CareerPilot Express Server (v2 — TNP Module) running on port ${PORT}`);
});
