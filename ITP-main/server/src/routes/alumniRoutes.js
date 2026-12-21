import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { authenticate, requireRole, requireFeature } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, cleanUrl, isValidEmail, parseJsonSafe } from '../utils/sanitize.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();
router.use(authenticate, requireFeature('alumni_mentorship'));

function formatAlumniRow(row) {
  return {
    ...row,
    skills: parseJsonSafe(row.skills_json, []),
    isAvailable: Boolean(row.is_available_for_mentorship),
  };
}

/**
 * GET /api/alumni
 * Search and filter alumni by company, department, graduationYear, skill, availability, or free text.
 */
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const { company, department, graduationYear, skill, availableOnly, search } = req.query;

  let query = 'SELECT * FROM alumni_profiles WHERE 1=1';
  const params = [];

  if (company && company !== 'All') {
    query += ' AND LOWER(company) LIKE ?';
    params.push(`%${String(company).toLowerCase()}%`);
  }
  if (department && department !== 'All') {
    query += ' AND LOWER(department) LIKE ?';
    params.push(`%${String(department).toLowerCase()}%`);
  }
  if (graduationYear && graduationYear !== 'All') {
    query += ' AND graduation_year = ?';
    params.push(Number(graduationYear));
  }
  if (availableOnly === 'true') {
    query += ' AND is_available_for_mentorship = 1';
  }

  query += ' ORDER BY graduation_year DESC, name ASC';
  let rows = db.prepare(query).all(...params).map(formatAlumniRow);

  if (skill && skill !== 'All') {
    const sk = String(skill).trim().toLowerCase();
    rows = rows.filter((a) =>
      a.skills.some((s) => s.toLowerCase().includes(sk))
    );
  }

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    rows = rows.filter((a) => {
      const hay = [
        a.name,
        a.company,
        a.job_title,
        a.department,
        a.location,
        a.bio,
        ...a.skills,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return sendSuccess(res, rows);
});

/**
 * GET /api/alumni/filters
 */
router.get('/filters', authenticate, (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT company, department, graduation_year, skills_json FROM alumni_profiles').all();
  const companies = [...new Set(rows.map((r) => r.company))].sort();
  const departments = [...new Set(rows.map((r) => r.department))].sort();
  const graduationYears = [...new Set(rows.map((r) => r.graduation_year))].sort((a, b) => b - a);
  const skillsSet = new Set();
  for (const r of rows) {
    parseJsonSafe(r.skills_json, []).forEach((s) => skillsSet.add(s));
  }
  return sendSuccess(res, {
    companies,
    departments,
    graduationYears,
    skills: Array.from(skillsSet).sort(),
  });
});

/**
 * POST /api/alumni/register
 * Allows an authenticated alumni (or admin, or new alumni registration) to create/update an alumni profile.
 */
router.post('/register', authenticate, (req, res) => {
  const b = req.body || {};
  const name = cleanText(b.name, 120) || req.user.name;
  const email = String(b.email || req.user.email).trim().toLowerCase();
  const department = cleanText(b.department, 120) || req.user.department;
  const graduationYear = Number(b.graduationYear) || 2024;
  const company = cleanText(b.company, 120);
  const jobTitle = cleanText(b.jobTitle, 120);

  if (!name || !isValidEmail(email) || !company || !jobTitle) {
    return sendError(res, 'Name, valid email, company, and job title are required.', 400);
  }

  if (req.user.role === 'student') {
    return sendError(res, 'Alumni registration is reserved for alumni or administrators.', 403);
  }

  const skills = Array.isArray(b.skills)
    ? b.skills
    : String(b.skills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const db = getDb();
  const existing = db.prepare('SELECT * FROM alumni_profiles WHERE LOWER(email) = ?').get(email);

  if (existing) {
    db.prepare(
      `UPDATE alumni_profiles
       SET name = ?, department = ?, graduation_year = ?, company = ?, job_title = ?,
           location = ?, experience_years = ?, skills_json = ?, bio = ?, linkedin_url = ?,
           placement_experience = ?, success_story = ?, is_available_for_mentorship = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      name,
      department,
      graduationYear,
      company,
      jobTitle,
      cleanText(b.location, 100),
      Number(b.experienceYears) || 1,
      JSON.stringify(skills),
      cleanText(b.bio, 800),
      cleanUrl(b.linkedinUrl),
      cleanText(b.placementExperience, 2000),
      cleanText(b.successStory, 2000),
      b.isAvailable === false ? 0 : 1,
      existing.id
    );
    const updated = db.prepare('SELECT * FROM alumni_profiles WHERE id = ?').get(existing.id);
    return sendSuccess(res, formatAlumniRow(updated), 'Alumni profile updated.');
  }

  // Create linked user account if admin adds a new alumni
  let linkedUserId = req.user.role === 'alumni' ? req.user.id : null;
  if (!linkedUserId) {
    const existingUser = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
    if (existingUser) {
      linkedUserId = existingUser.id;
    } else {
      const passHash = bcrypt.hashSync('Alumni@123', 10);
      const uRes = db
        .prepare(
          `INSERT INTO users (name, short_name, email, password_hash, role, academic_year, year_label, department, batch)
           VALUES (?, ?, ?, ?, 'alumni', 4, ?, ?, ?)`
        )
        .run(
          name,
          name.split(/\s+/)[0].toUpperCase().slice(0, 14),
          email,
          passHash,
          `Alumni ${graduationYear}`,
          department,
          String(graduationYear)
        );
      linkedUserId = uRes.lastInsertRowid;
      db.prepare('INSERT OR IGNORE INTO notification_preferences (user_id) VALUES (?)').run(linkedUserId);
    }
  }

  const ins = db
    .prepare(
      `INSERT INTO alumni_profiles (
        user_id, name, email, department, graduation_year, company, job_title,
        location, experience_years, skills_json, bio, linkedin_url,
        placement_experience, success_story, is_available_for_mentorship
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      linkedUserId,
      name,
      email,
      department,
      graduationYear,
      company,
      jobTitle,
      cleanText(b.location, 100),
      Number(b.experienceYears) || 1,
      JSON.stringify(skills),
      cleanText(b.bio, 800),
      cleanUrl(b.linkedinUrl),
      cleanText(b.placementExperience, 2000),
      cleanText(b.successStory, 2000),
      b.isAvailable === false ? 0 : 1
    );

  const created = db.prepare('SELECT * FROM alumni_profiles WHERE id = ?').get(ins.lastInsertRowid);
  return sendSuccess(res, formatAlumniRow(created), 'Alumni profile registered.', 201);
});

/**
 * GET /api/alumni/mentorship/requests
 */
router.get('/mentorship/requests', authenticate, (req, res) => {
  const db = getDb();
  let query = `
    SELECT mr.*,
           u.name AS student_name, u.email AS student_email, u.register_number, u.department AS student_department, u.year_label,
           ap.name AS alumni_name, ap.company AS alumni_company, ap.job_title AS alumni_job_title, ap.user_id AS alumni_user_id
    FROM mentorship_requests mr
    JOIN users u ON u.id = mr.student_id
    JOIN alumni_profiles ap ON ap.id = mr.alumni_id
    WHERE 1=1
  `;
  const params = [];

  if (req.user.role === 'student') {
    query += ' AND mr.student_id = ?';
    params.push(req.user.id);
  } else if (req.user.role === 'alumni') {
    query += ' AND ap.user_id = ?';
    params.push(req.user.id);
  }

  query += ' ORDER BY mr.updated_at DESC, mr.id DESC';
  const rows = db.prepare(query).all(...params);
  return sendSuccess(res, rows);
});

/**
 * POST /api/alumni/mentorship/requests (Student sends request)
 */
router.post('/mentorship/requests', authenticate, requireRole('student'), (req, res) => {
  const alumniId = Number(req.body?.alumniId);
  const topic = cleanText(req.body?.topic, 160);
  const message = cleanText(req.body?.message, 1200);
  const targetCompany = cleanText(req.body?.targetCompany, 120);

  if (!alumniId || !topic || !message) {
    return sendError(res, 'Alumni mentor, topic, and introduction message are required.', 400);
  }

  const db = getDb();
  const alumni = db.prepare('SELECT * FROM alumni_profiles WHERE id = ?').get(alumniId);
  if (!alumni) return sendError(res, 'Alumni mentor not found.', 404);
  if (!alumni.is_available_for_mentorship) {
    return sendError(res, `${alumni.name} is currently not accepting new mentorship requests.`, 400);
  }

  const duplicate = db
    .prepare(
      `SELECT id FROM mentorship_requests
       WHERE student_id = ? AND alumni_id = ? AND status IN ('Pending', 'Accepted')`
    )
    .get(req.user.id, alumniId);

  if (duplicate) {
    return sendError(res, `You already have an active mentorship thread with ${alumni.name}.`, 409);
  }

  const ins = db
    .prepare(
      `INSERT INTO mentorship_requests (student_id, alumni_id, topic, message, target_company, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`
    )
    .run(req.user.id, alumniId, topic, message, targetCompany || alumni.company);

  if (alumni.user_id) {
    createNotification(alumni.user_id, {
      type: 'mentorship',
      title: `New Mentorship Request from ${req.user.name}`,
      message: `Topic: ${topic} (${targetCompany || alumni.company})`,
      linkRoute: '/alumni',
      metadata: { requestId: ins.lastInsertRowid },
    });
  }

  return sendSuccess(
    res,
    { id: ins.lastInsertRowid },
    `Mentorship request sent to ${alumni.name}.`,
    201
  );
});

/**
 * PATCH /api/alumni/mentorship/requests/:id/respond (Alumni or Admin)
 */
router.patch('/mentorship/requests/:id/respond', authenticate, (req, res) => {
  const reqId = Number(req.params.id);
  const status = req.body?.status;
  const responseText = cleanText(req.body?.response, 1000);

  if (!['Accepted', 'Rejected', 'Completed'].includes(status)) {
    return sendError(res, 'Status must be Accepted, Rejected, or Completed.', 400);
  }

  const db = getDb();
  const mr = db
    .prepare(
      `SELECT mr.*, ap.name AS alumni_name, ap.company AS alumni_company, ap.user_id AS alumni_user_id
       FROM mentorship_requests mr
       JOIN alumni_profiles ap ON ap.id = mr.alumni_id
       WHERE mr.id = ?`
    )
    .get(reqId);

  if (!mr) return sendError(res, 'Mentorship request not found.', 404);

  const isOwnerAlumni = req.user.role === 'alumni' && mr.alumni_user_id === req.user.id;
  const isStaff = ['admin', 'faculty'].includes(req.user.role);
  if (!isOwnerAlumni && !isStaff) {
    return sendError(res, 'Only the requested alumni mentor or staff can respond.', 403);
  }

  db.prepare(
    `UPDATE mentorship_requests
     SET status = ?, alumni_response = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(status, responseText || mr.alumni_response, reqId);

  createNotification(mr.student_id, {
    type: 'mentorship',
    title: `Mentorship Request ${status}: ${mr.alumni_name} (${mr.alumni_company})`,
    message: responseText || `Your mentorship request "${mr.topic}" was marked as ${status}.`,
    linkRoute: '/alumni',
    metadata: { requestId: reqId },
  });

  return sendSuccess(res, { id: reqId, status }, `Mentorship request ${status.toLowerCase()}.`);
});

/**
 * GET /api/alumni/mentorship/requests/:id/messages
 */
router.get('/mentorship/requests/:id/messages', authenticate, (req, res) => {
  const reqId = Number(req.params.id);
  const db = getDb();
  const mr = db
    .prepare(
      `SELECT mr.*, ap.user_id AS alumni_user_id FROM mentorship_requests mr
       JOIN alumni_profiles ap ON ap.id = mr.alumni_id WHERE mr.id = ?`
    )
    .get(reqId);

  if (!mr) return sendError(res, 'Mentorship thread not found.', 404);
  const canAccess =
    mr.student_id === req.user.id ||
    mr.alumni_user_id === req.user.id ||
    ['admin', 'faculty'].includes(req.user.role);
  if (!canAccess) return sendError(res, 'Access denied.', 403);

  const messages = db
    .prepare(
      `SELECT mm.*, u.name AS sender_name, u.role AS sender_role
       FROM mentorship_messages mm
       JOIN users u ON u.id = mm.sender_id
       WHERE mm.mentorship_request_id = ?
       ORDER BY mm.created_at ASC, mm.id ASC`
    )
    .all(reqId);

  return sendSuccess(res, messages);
});

/**
 * POST /api/alumni/mentorship/requests/:id/messages
 */
router.post('/mentorship/requests/:id/messages', authenticate, (req, res) => {
  const reqId = Number(req.params.id);
  const message = cleanText(req.body?.message, 1500);
  if (!message) return sendError(res, 'Message cannot be empty.', 400);

  const db = getDb();
  const mr = db
    .prepare(
      `SELECT mr.*, ap.user_id AS alumni_user_id, ap.name AS alumni_name
       FROM mentorship_requests mr
       JOIN alumni_profiles ap ON ap.id = mr.alumni_id WHERE mr.id = ?`
    )
    .get(reqId);

  if (!mr) return sendError(res, 'Mentorship thread not found.', 404);
  const canAccess =
    mr.student_id === req.user.id ||
    mr.alumni_user_id === req.user.id ||
    req.user.role === 'admin';
  if (!canAccess) return sendError(res, 'Access denied.', 403);

  const ins = db
    .prepare('INSERT INTO mentorship_messages (mentorship_request_id, sender_id, message) VALUES (?, ?, ?)')
    .run(reqId, req.user.id, message);

  const recipientId = req.user.id === mr.student_id ? mr.alumni_user_id : mr.student_id;
  if (recipientId) {
    createNotification(recipientId, {
      type: 'mentorship',
      title: `New Mentorship Message from ${req.user.name}`,
      message: message.slice(0, 120),
      linkRoute: '/alumni',
      metadata: { requestId: reqId },
    });
  }

  const created = db
    .prepare(
      `SELECT mm.*, u.name AS sender_name, u.role AS sender_role
       FROM mentorship_messages mm JOIN users u ON u.id = mm.sender_id WHERE mm.id = ?`
    )
    .get(ins.lastInsertRowid);

  return sendSuccess(res, created, 'Message sent.', 201);
});

export default router;
