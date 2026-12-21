import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole, requirePermission, requireFeature } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, cleanUrl, parseJsonSafe } from '../utils/sanitize.js';
import { broadcastToRole, createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

function formatDrive(row, registeredDriveIds) {
  return {
    id: row.id,
    companyId: row.company_id,
    company: row.company,
    logoInitials: row.logo_initials,
    logoColor: row.logo_color,
    industry: row.industry,
    intro: row.intro,
    website: row.website,
    location: row.location,
    role: row.role,
    ctc: row.ctc,
    driveDate: row.drive_date,
    applicationDeadline: row.application_deadline,
    applicationOpen: Boolean(row.application_open),
    eligibility: row.eligibility,
    minCgpa: row.min_cgpa,
    eligibleDepartments: parseJsonSafe(row.eligible_departments_json, []),
    eligibleDegrees: parseJsonSafe(row.eligible_degrees_json, []),
    graduationYear: row.graduation_year,
    backlogsPolicy: row.backlogs_policy,
    otherEligibility: row.other_eligibility,
    status: row.status,
    registered: registeredDriveIds.has(row.id),
    jobType: row.job_type,
    workLocation: row.work_location,
    responsibilities: parseJsonSafe(row.responsibilities_json, []),
    requiredSkills: parseJsonSafe(row.required_skills_json, []),
    preferredSkills: parseJsonSafe(row.preferred_skills_json, []),
    roundsCount: row.rounds_count,
    selectionRounds: parseJsonSafe(row.selection_rounds_json, []),
    requiredDocuments: parseJsonSafe(row.required_documents_json, []),
    employmentType: row.employment_type,
    trainingDetails: row.training_details,
    benefits: parseJsonSafe(row.benefits_json, []),
  };
}

/**
 * GET /api/admin/drives (also mounted under /api/drives)
 */
router.get('/drives', authenticate, requireFeature('placement_training'), (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM placement_drives ORDER BY created_at DESC').all();
  const apps = db
    .prepare("SELECT drive_id FROM placement_applications WHERE user_id = ? AND application_type = 'drive'")
    .all(req.user.id);
  const regIds = new Set(apps.map((a) => a.drive_id));
  return sendSuccess(res, rows.map((r) => formatDrive(r, regIds)));
});

/**
 * POST /api/admin/drives (Admin creates a new placement drive)
 */
router.post('/drives', authenticate, requireRole('admin', 'super_admin'), requirePermission('placement.create', 'placement.manage'), (req, res) => {
  const b = req.body || {};
  const company = cleanText(b.company, 120);
  const role = cleanText(b.role, 120);
  const ctc = cleanText(b.ctc, 40);
  const driveDate = cleanText(b.driveDate, 40);
  const deadline = cleanText(b.applicationDeadline, 60);
  const minCgpa = Number(b.minCgpa) || 6.5;

  if (!company || !role || !ctc || !driveDate) {
    return sendError(res, 'Company, role, CTC, and drive date are required.', 400);
  }

  const db = getDb();
  const driveId = `d-${Date.now()}`;
  const initials = company
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const depts = Array.isArray(b.eligibleDepartments)
    ? b.eligibleDepartments
    : String(b.eligibleDepartments || 'CSE, IT, ECE')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const reqSkills = Array.isArray(b.requiredSkills)
    ? b.requiredSkills
    : String(b.requiredSkills || 'Data Structures, SQL, Problem Solving')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  db.prepare(
    `INSERT INTO placement_drives (
      id, company, logo_initials, logo_color, industry, intro, website, location,
      role, ctc, drive_date, application_deadline, application_open, eligibility, min_cgpa,
      eligible_departments_json, eligible_degrees_json, graduation_year, backlogs_policy,
      status, job_type, work_location, responsibilities_json, required_skills_json,
      preferred_skills_json, rounds_count, selection_rounds_json, required_documents_json,
      employment_type, benefits_json, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, 'Eligible', 'Full-Time', ?, ?, ?, ?, ?, ?, ?, 'Full-Time Employment', ?, ?)`
  ).run(
    driveId,
    company,
    initials,
    cleanText(b.logoColor, 20) || '#2563eb',
    cleanText(b.industry, 100) || 'Technology',
    cleanText(b.intro, 600) || `${company} campus hiring drive for ${role}.`,
    cleanUrl(b.website),
    cleanText(b.location, 120) || 'Chennai / Bengaluru',
    role,
    ctc,
    driveDate,
    deadline || driveDate,
    `CGPA >= ${minCgpa} | ${depts.join('/')}`,
    minCgpa,
    JSON.stringify(depts),
    JSON.stringify(['B.E', 'B.Tech']),
    cleanText(b.graduationYear, 10) || '2027',
    cleanText(b.backlogsPolicy, 120) || 'No standing arrears',
    cleanText(b.workLocation, 120) || 'Hybrid / On-site',
    JSON.stringify(b.responsibilities || ['Develop scalable software modules and collaborate with engineering teams.']),
    JSON.stringify(reqSkills),
    JSON.stringify(b.preferredSkills || ['Git', 'REST APIs']),
    Number(b.roundsCount) || 3,
    JSON.stringify(b.selectionRounds || ['Round 1: Online Assessment', 'Round 2: Technical Interview', 'Round 3: HR Interview']),
    JSON.stringify(['Updated Resume (PDF)', 'Academic Transcripts']),
    JSON.stringify(['Health Insurance', 'Learning Allowance']),
    req.user.id
  );

  // Notify 3rd and 4th year students automatically
  broadcastToRole(
    'student',
    {
      type: 'placement_drive',
      title: `New Placement Drive: ${company} — ${role} (${ctc})`,
      message: `Drive Date: ${driveDate}. Min CGPA: ${minCgpa}. Apply before ${deadline || driveDate}.`,
      linkRoute: `/drives/${driveId}`,
      metadata: { driveId },
    },
    3
  );

  const created = db.prepare('SELECT * FROM placement_drives WHERE id = ?').get(driveId);
  return sendSuccess(res, formatDrive(created, new Set()), `Placement drive "${company}" created.`, 201);
});

/**
 * POST /api/admin/drives/:id/apply (Student applies to a drive)
 */
router.post('/drives/:id/apply', authenticate, requireRole('student'), requireFeature('placement_training'), (req, res) => {
  const driveId = req.params.id;
  const db = getDb();
  const drive = db.prepare('SELECT * FROM placement_drives WHERE id = ?').get(driveId);
  if (!drive) return sendError(res, 'Placement drive not found.', 404);
  if (!drive.application_open) return sendError(res, 'Applications for this drive are closed.', 400);

  const academics = db.prepare('SELECT cgpa FROM academic_records WHERE user_id = ?').get(req.user.id);
  const cgpa = Number(academics?.cgpa) || 0;
  if (cgpa < drive.min_cgpa) {
    return sendError(res, `Minimum CGPA required is ${drive.min_cgpa} (your CGPA is ${cgpa}).`, 400);
  }

  const existing = db
    .prepare("SELECT id FROM placement_applications WHERE user_id = ? AND drive_id = ? AND application_type = 'drive'")
    .get(req.user.id, driveId);
  if (existing) {
    return sendError(res, 'You have already registered for this placement drive.', 409);
  }

  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const primaryResume = db
    .prepare('SELECT id FROM resume_records WHERE user_id = ? AND is_primary = 1 LIMIT 1')
    .get(req.user.id);

  db.prepare(
    `INSERT INTO placement_applications (
      user_id, drive_id, application_type, company_name, role_title, status, cover_note, resume_id, history_json
    ) VALUES (?, ?, 'drive', ?, ?, 'Applied', ?, ?, ?)`
  ).run(
    req.user.id,
    driveId,
    drive.company,
    drive.role,
    cleanText(req.body?.coverNote, 1000),
    primaryResume?.id || null,
    JSON.stringify([{ status: 'Applied', date: today }])
  );

  createNotification(req.user.id, {
    type: 'placement_drive',
    title: `Applied: ${drive.company} (${drive.role})`,
    message: `Your campus placement application for ${drive.company} has been submitted.`,
    linkRoute: `/drives/${driveId}`,
  });

  return sendSuccess(res, { driveId, registered: true }, `Applied to ${drive.company}!`, 201);
});

/**
 * POST /api/admin/internships/apply (Student applies to an internship)
 */
router.post('/internships/apply', authenticate, requireRole('student'), requireFeature('placement_training'), (req, res) => {
  const b = req.body || {};
  const internshipId = cleanText(b.internshipId, 60);
  const companyName = cleanText(b.company, 120);
  const roleTitle = cleanText(b.role, 120);

  if (!internshipId || !companyName || !roleTitle) {
    return sendError(res, 'Internship details are required.', 400);
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM placement_applications WHERE user_id = ? AND internship_id = ? AND application_type = 'internship'")
    .get(req.user.id, internshipId);
  if (existing) return sendError(res, 'You have already applied for this internship.', 409);

  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const primaryResume = db
    .prepare('SELECT id FROM resume_records WHERE user_id = ? AND is_primary = 1 LIMIT 1')
    .get(req.user.id);

  const r = db
    .prepare(
      `INSERT INTO placement_applications (
        user_id, internship_id, application_type, company_name, role_title, status, cover_note, resume_id, history_json
      ) VALUES (?, ?, 'internship', ?, ?, 'Applied', ?, ?, ?)`
    )
    .run(
      req.user.id,
      internshipId,
      companyName,
      roleTitle,
      cleanText(b.coverNote, 1000),
      primaryResume?.id || null,
      JSON.stringify([{ status: 'Applied', date: today }])
    );

  createNotification(req.user.id, {
    type: 'placement_drive',
    title: `Internship Applied: ${companyName} — ${roleTitle}`,
    message: `Your application status is now Applied.`,
    linkRoute: '/internships',
  });

  return sendSuccess(res, { id: r.lastInsertRowid, internshipId, status: 'Applied' }, 'Internship application submitted.', 201);
});

/**
 * PATCH /api/admin/applications/:id/status
 */
router.patch('/applications/:id/status', authenticate, (req, res) => {
  const appId = Number(req.params.id);
  const nextStatus = cleanText(req.body?.status, 40);
  if (!nextStatus) return sendError(res, 'Status is required.', 400);

  const db = getDb();
  const app = db.prepare('SELECT * FROM placement_applications WHERE id = ?').get(appId);
  if (!app) return sendError(res, 'Application not found.', 404);

  if (app.user_id !== req.user.id && !['faculty', 'admin'].includes(req.user.role)) {
    return sendError(res, 'Access denied.', 403);
  }

  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const history = [...parseJsonSafe(app.history_json, []), { status: nextStatus, date: today }];

  db.prepare("UPDATE placement_applications SET status = ?, history_json = ?, updated_at = datetime('now') WHERE id = ?")
    .run(nextStatus, JSON.stringify(history), appId);

  return sendSuccess(res, { id: appId, status: nextStatus, history }, `Application updated to ${nextStatus}.`);
});

/**
 * GET /api/admin/overview (Faculty & Admin Dashboard Analytics)
 */
router.get('/overview', authenticate, requireRole('faculty', 'admin'), (_req, res) => {
  const db = getDb();
  const counts = {
    totalStudents: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get()?.c || 0,
    totalAlumni: db.prepare('SELECT COUNT(*) AS c FROM alumni_profiles').get()?.c || 0,
    totalCompanies: db.prepare('SELECT COUNT(*) AS c FROM companies').get()?.c || 0,
    activeDrives: db.prepare('SELECT COUNT(*) AS c FROM placement_drives WHERE application_open = 1').get()?.c || 0,
    openInterviewSlots: db.prepare("SELECT COALESCE(SUM(max_slots - booked_slots), 0) AS c FROM interview_schedules WHERE status = 'Open'").get()?.c || 0,
    totalBookings: db.prepare("SELECT COUNT(*) AS c FROM interview_bookings WHERE status != 'Cancelled'").get()?.c || 0,
    pendingMentorships: db.prepare("SELECT COUNT(*) AS c FROM mentorship_requests WHERE status = 'Pending'").get()?.c || 0,
    totalApplications: db.prepare('SELECT COUNT(*) AS c FROM placement_applications').get()?.c || 0,
  };

  const recentBookings = db
    .prepare(
      `SELECT ib.id, ib.status, u.name AS student_name, u.register_number,
              s.title AS schedule_title, s.interview_date, c.name AS company_name
       FROM interview_bookings ib
       JOIN users u ON u.id = ib.student_id
       JOIN interview_schedules s ON s.id = ib.schedule_id
       JOIN companies c ON c.id = s.company_id
       ORDER BY ib.booked_at DESC LIMIT 8`
    )
    .all();

  const recentApplications = db
    .prepare(
      `SELECT pa.*, u.name AS student_name, u.register_number, u.department
       FROM placement_applications pa
       JOIN users u ON u.id = pa.user_id
       ORDER BY pa.applied_at DESC LIMIT 8`
    )
    .all();

  return sendSuccess(res, { counts, recentBookings, recentApplications });
});

/**
 * GET /api/admin/users (Faculty & Admin Directory)
 */
router.get('/users', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const db = getDb();
  const { role, search } = req.query;
  let query = `
    SELECT u.id, u.name, u.short_name, u.email, u.role, u.academic_year, u.year_label,
           u.register_number, u.department, u.batch, u.is_active, u.created_at,
           ar.cgpa, ar.standing_arrears,
           (SELECT COUNT(*) FROM student_skills ss WHERE ss.user_id = u.id) AS skills_count,
           (SELECT COUNT(*) FROM student_projects sp WHERE sp.user_id = u.id) AS projects_count,
           (SELECT COUNT(*) FROM interview_bookings ib WHERE ib.student_id = u.id AND ib.status != 'Cancelled') AS interviews_count
    FROM users u
    LEFT JOIN academic_records ar ON ar.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (role && role !== 'All') {
    query += ' AND u.role = ?';
    params.push(role);
  }
  if (search) {
    query += ' AND (LOWER(u.name) LIKE ? OR LOWER(u.email) LIKE ? OR LOWER(u.register_number) LIKE ?)';
    const like = `%${String(search).toLowerCase()}%`;
    params.push(like, like, like);
  }
  query += ' ORDER BY u.role ASC, u.academic_year DESC, u.name ASC';
  return sendSuccess(res, db.prepare(query).all(...params));
});

/**
 * PATCH /api/admin/users/:id/toggle-active (Admin only)
 */
router.patch('/users/:id/toggle-active', authenticate, requireRole('admin', 'super_admin'), requirePermission('users.manage'), (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) {
    return sendError(res, 'You cannot deactivate your own admin account.', 400);
  }
  const db = getDb();
  const user = db.prepare('SELECT id, email, is_active FROM users WHERE id = ?').get(targetId);
  if (!user) return sendError(res, 'User not found.', 404);
  const nextActive = user.is_active ? 0 : 1;
  db.prepare("UPDATE users SET is_active = ?, updated_at = datetime('now') WHERE id = ?").run(nextActive, targetId);
  logAudit({
    actor: req.user,
    action: nextActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    targetType: 'user',
    targetId,
    targetLabel: user.email,
    req,
  });
  return sendSuccess(res, { id: targetId, is_active: nextActive }, `User ${nextActive ? 'activated' : 'deactivated'}.`);
});

/**
 * POST /api/admin/backup (Admin triggers database backup)
 */
router.post('/backup', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const backupPath = db.backup();
  return sendSuccess(res, { backupPath }, 'Database backup created successfully.');
});

export default router;
