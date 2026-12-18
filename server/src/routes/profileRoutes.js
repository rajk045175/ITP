import express from 'express';
import fs from 'fs';
import path from 'path';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { avatarUpload, certUpload, resumeUpload } from '../middleware/upload.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, cleanUrl, isValidEmail } from '../utils/sanitize.js';
import { getUnifiedProfile } from '../services/profileService.js';

const router = express.Router();

const LEVEL_TO_SCORE = {
  Beginner: 45,
  Intermediate: 68,
  Advanced: 84,
  Expert: 95,
};

/**
 * GET /api/profile
 * Returns the authenticated user's unified profile, academics, skills, portfolio & completion %.
 */
router.get('/', authenticate, (req, res) => {
  const data = getUnifiedProfile(req.user.id);
  return sendSuccess(res, data);
});

/**
 * GET /api/profile/student/:userId
 * Allows Faculty and Admin to inspect any student's unified profile.
 */
router.get('/student/:userId', authenticate, (req, res) => {
  const targetId = Number(req.params.userId);
  if (req.user.id !== targetId && !['faculty', 'admin'].includes(req.user.role)) {
    return sendError(res, 'Access denied.', 403);
  }
  const data = getUnifiedProfile(targetId);
  if (!data) return sendError(res, 'Student profile not found.', 404);
  return sendSuccess(res, data);
});

/**
 * PUT /api/profile/personal
 * Updates personal, contact, links, and career interest fields.
 */
router.put('/personal', authenticate, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const body = req.body || {};

  const name = cleanText(body.name, 120);
  const email = body.email ? String(body.email).trim().toLowerCase() : req.user.email;
  if (body.name !== undefined && !name) {
    return sendError(res, 'Full name cannot be empty.', 400);
  }
  if (body.email !== undefined && !isValidEmail(email)) {
    return sendError(res, 'Please enter a valid email address.', 400);
  }

  const stamp = new Date().toLocaleDateString('en-GB') + ' | ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const tx = db.transaction(() => {
    if (name || body.department || body.registerNumber || body.batch) {
      const currentUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      const nextName = name || currentUser.name;
      const nextShort = nextName.split(/\s+/)[0].toUpperCase().slice(0, 14);
      db.prepare(
        `UPDATE users
         SET name = ?, short_name = ?, email = ?, department = ?,
             register_number = ?, batch = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        nextName,
        nextShort,
        email,
        cleanText(body.department, 120) || currentUser.department,
        cleanText(body.registerNumber, 40) || currentUser.register_number,
        cleanText(body.batch, 12) || currentUser.batch,
        userId
      );
    }

    const existing = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId);
    if (!existing) {
      db.prepare('INSERT INTO student_profiles (user_id) VALUES (?)').run(userId);
    }
    const curr = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId);

    db.prepare(
      `UPDATE student_profiles
       SET phone = ?, degree = ?, degree_short = ?, campus = ?, college = ?,
           semester = ?, linkedin = ?, github = ?, about_me = ?,
           languages_known = ?, interests = ?, target_roles = ?,
           preferred_domains = ?, preferred_locations = ?, last_updated = ?,
           updated_at = datetime('now')
       WHERE user_id = ?`
    ).run(
      body.phone !== undefined ? cleanText(body.phone, 30) : curr.phone,
      body.degree !== undefined ? cleanText(body.degree, 80) : curr.degree,
      body.degreeShort !== undefined ? cleanText(body.degreeShort, 20) : curr.degree_short,
      body.campus !== undefined ? cleanText(body.campus, 80) : curr.campus,
      body.college !== undefined ? cleanText(body.college, 150) : curr.college,
      body.semester !== undefined ? cleanText(body.semester, 40) : curr.semester,
      body.linkedin !== undefined ? cleanUrl(body.linkedin) : curr.linkedin,
      body.github !== undefined ? cleanUrl(body.github) : curr.github,
      body.aboutMe !== undefined ? cleanText(body.aboutMe, 1500) : curr.about_me,
      body.languagesKnown !== undefined ? cleanText(body.languagesKnown, 200) : curr.languages_known,
      body.interests !== undefined ? cleanText(body.interests, 400) : curr.interests,
      body.targetRoles !== undefined ? cleanText(body.targetRoles, 400) : curr.target_roles,
      body.preferredDomains !== undefined ? cleanText(body.preferredDomains, 400) : curr.preferred_domains,
      body.preferredLocations !== undefined ? cleanText(body.preferredLocations, 400) : curr.preferred_locations,
      stamp,
      userId
    );
  });

  tx();
  return sendSuccess(res, getUnifiedProfile(userId), 'Profile updated successfully.');
});

/**
 * PUT /api/profile/academics
 * Updates CGPA, 10th/12th marks, backlogs, semester marks, and academic achievements.
 */
router.put('/academics', authenticate, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const body = req.body || {};

  const cgpa = body.cgpa !== undefined ? Number(body.cgpa) : undefined;
  if (cgpa !== undefined && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10)) {
    return sendError(res, 'CGPA must be a number between 0 and 10.', 400);
  }

  const arrears = body.standingArrears !== undefined ? Number(body.standingArrears) : undefined;
  if (arrears !== undefined && (Number.isNaN(arrears) || arrears < 0)) {
    return sendError(res, 'Standing arrears must be 0 or greater.', 400);
  }

  const existing = db.prepare('SELECT * FROM academic_records WHERE user_id = ?').get(userId);
  if (!existing) {
    db.prepare('INSERT INTO academic_records (user_id) VALUES (?)').run(userId);
  }
  const curr = db.prepare('SELECT * FROM academic_records WHERE user_id = ?').get(userId);

  db.prepare(
    `UPDATE academic_records
     SET cgpa = ?, tenth_percent = ?, twelfth_percent = ?, standing_arrears = ?,
         semester_marks_json = ?, academic_achievements_json = ?, updated_at = datetime('now')
     WHERE user_id = ?`
  ).run(
    cgpa !== undefined ? cgpa : curr.cgpa,
    body.tenthPercent !== undefined ? cleanText(body.tenthPercent, 20) : curr.tenth_percent,
    body.twelfthPercent !== undefined ? cleanText(body.twelfthPercent, 20) : curr.twelfth_percent,
    arrears !== undefined ? arrears : curr.standing_arrears,
    Array.isArray(body.semesterMarks) ? JSON.stringify(body.semesterMarks) : curr.semester_marks_json,
    Array.isArray(body.academicAchievements) ? JSON.stringify(body.academicAchievements) : curr.academic_achievements_json,
    userId
  );

  return sendSuccess(res, getUnifiedProfile(userId), 'Academic records updated.');
});

/**
 * PUT /api/profile/academic-details
 * Updates the authenticated student's year of study and academic session.
 */
router.put('/academic-details', authenticate, (req, res) => {
  if (req.user.role !== 'student') {
    return sendError(res, 'Only students can update their academic details.', 403);
  }

  const { yearOfStudy, academicSession } = req.body || {};
  const year = Number(yearOfStudy);
  const yearLabels = {
    1: '1st Year',
    2: '2nd Year',
    3: '3rd Year',
    4: '4th Year',
  };
  const sessions = [
    '2026-2027',
    '2027-2028',
    '2028-2029',
    '2029-2030',
    '2030-2031',
  ];

  if (!Number.isInteger(year) || !yearLabels[year]) {
    return sendError(res, 'Please select a valid year of study.', 400);
  }
  if (!sessions.includes(academicSession)) {
    return sendError(res, 'Please select a valid academic session.', 400);
  }

  const db = getDb();
  const userId = req.user.id;
  const tx = db.transaction(() => {
    db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(userId);
    db.prepare(
      `UPDATE users
       SET academic_year = ?, year_label = ?, year_confirmed = 1, updated_at = datetime('now')
       WHERE id = ?`
    ).run(year, yearLabels[year], userId);
    db.prepare(
      `UPDATE student_profiles
       SET academic_session = ?, semester = ?, updated_at = datetime('now')
       WHERE user_id = ?`
    ).run(academicSession, `Semester ${year * 2 - 1}`, userId);
  });
  tx();

  return sendSuccess(
    res,
    getUnifiedProfile(userId),
    'Academic details saved successfully.'
  );
});

/**
 * PUT /api/profile/academic-year
 * Sets or confirms the student's academic year (1-4) and updates semester & batch label.
 */
router.put('/academic-year', authenticate, (req, res) => {
  if (req.user.role !== 'student') {
    return sendError(res, 'Only students can set their academic year.', 403);
  }
  const year = Number(req.body?.academicYear ?? req.body?.yearOfStudy);
  const yearLabels = {
    1: '1st Year',
    2: '2nd Year',
    3: '3rd Year',
    4: '4th Year',
  };
  if (!Number.isInteger(year) || !yearLabels[year]) {
    return sendError(res, 'Please select First Year, Second Year, Third Year, or Fourth Year.', 400);
  }

  const db = getDb();
  const userId = req.user.id;
  const tx = db.transaction(() => {
    db.prepare('INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)').run(userId);
    db.prepare(
      `UPDATE users
       SET academic_year = ?, year_label = ?, year_confirmed = 1, updated_at = datetime('now')
       WHERE id = ?`
    ).run(year, yearLabels[year], userId);
    db.prepare(
      `UPDATE student_profiles
       SET semester = ?, updated_at = datetime('now')
       WHERE user_id = ?`
    ).run(`Semester ${year * 2 - 1}`, userId);
  });
  tx();

  return sendSuccess(res, getUnifiedProfile(userId), `Academic year updated to ${yearLabels[year]}.`);
});

/**
 * POST /api/profile/skills
 * Adds or updates a skill with category and proficiency.
 */
router.post('/skills', authenticate, (req, res) => {
  const db = getDb();
  const skillName = cleanText(req.body?.name || req.body?.skillName, 80);
  const category = ['technical', 'programming', 'soft'].includes(req.body?.category)
    ? req.body.category
    : 'technical';
  const level = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(req.body?.proficiencyLevel)
    ? req.body.proficiencyLevel
    : 'Intermediate';
  const rawScore = req.body?.proficiencyScore;
  const score =
    rawScore !== undefined && !Number.isNaN(Number(rawScore))
      ? Math.min(100, Math.max(0, Number(rawScore)))
      : LEVEL_TO_SCORE[level];

  if (!skillName) {
    return sendError(res, 'Skill name is required.', 400);
  }

  const existing = db
    .prepare('SELECT id FROM student_skills WHERE user_id = ? AND LOWER(skill_name) = LOWER(?)')
    .get(req.user.id, skillName);

  if (existing) {
    db.prepare(
      `UPDATE student_skills
       SET category = ?, proficiency_level = ?, proficiency_score = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(category, level, score, existing.id);
  } else {
    db.prepare(
      `INSERT INTO student_skills (user_id, skill_name, category, proficiency_level, proficiency_score, source)
       VALUES (?, ?, ?, ?, ?, 'manual')`
    ).run(req.user.id, skillName, category, level, score);
  }

  return sendSuccess(res, getUnifiedProfile(req.user.id), `Saved skill "${skillName}".`, 201);
});

/**
 * DELETE /api/profile/skills/:skillId
 */
router.delete('/skills/:skillId', authenticate, (req, res) => {
  const db = getDb();
  const idOrName = req.params.skillId;
  if (/^\d+$/.test(idOrName)) {
    db.prepare('DELETE FROM student_skills WHERE id = ? AND user_id = ?').run(Number(idOrName), req.user.id);
  } else {
    db.prepare('DELETE FROM student_skills WHERE LOWER(skill_name) = LOWER(?) AND user_id = ?').run(decodeURIComponent(idOrName), req.user.id);
  }
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Skill removed.');
});

/**
 * Projects CRUD
 */
router.post('/projects', authenticate, (req, res) => {
  const title = cleanText(req.body?.title, 150);
  if (!title) return sendError(res, 'Project title is required.', 400);

  const db = getDb();
  db.prepare(
    `INSERT INTO student_projects (user_id, title, tech_stack, description, repo_link, demo_link)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    req.user.id,
    title,
    cleanText(req.body?.techStack, 200),
    cleanText(req.body?.description, 1500),
    cleanUrl(req.body?.link || req.body?.repoLink),
    cleanUrl(req.body?.demoLink)
  );
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Project added.', 201);
});

router.put('/projects/:id', authenticate, (req, res) => {
  const title = cleanText(req.body?.title, 150);
  if (!title) return sendError(res, 'Project title is required.', 400);
  const db = getDb();
  const r = db
    .prepare(
      `UPDATE student_projects
       SET title = ?, tech_stack = ?, description = ?, repo_link = ?, demo_link = ?, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`
    )
    .run(
      title,
      cleanText(req.body?.techStack, 200),
      cleanText(req.body?.description, 1500),
      cleanUrl(req.body?.link || req.body?.repoLink),
      cleanUrl(req.body?.demoLink),
      Number(req.params.id),
      req.user.id
    );
  if (r.changes === 0) return sendError(res, 'Project not found.', 404);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Project updated.');
});

router.delete('/projects/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM student_projects WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Project deleted.');
});

/**
 * Internships CRUD
 */
router.post('/internships', authenticate, (req, res) => {
  const company = cleanText(req.body?.company, 120);
  const role = cleanText(req.body?.role, 120);
  if (!company || !role) return sendError(res, 'Company and role are required.', 400);

  const db = getDb();
  db.prepare(
    `INSERT INTO internship_records (user_id, company, role, duration, responsibilities, skills_gained, certificate_name)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.user.id,
    company,
    role,
    cleanText(req.body?.duration, 100),
    cleanText(req.body?.responsibilities || req.body?.description, 1500),
    cleanText(req.body?.skillsGained, 300),
    cleanText(req.body?.certificateName, 200)
  );
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Internship experience added.', 201);
});

router.put('/internships/:id', authenticate, (req, res) => {
  const company = cleanText(req.body?.company, 120);
  const role = cleanText(req.body?.role, 120);
  if (!company || !role) return sendError(res, 'Company and role are required.', 400);
  const db = getDb();
  const r = db
    .prepare(
      `UPDATE internship_records
       SET company = ?, role = ?, duration = ?, responsibilities = ?, skills_gained = ?, certificate_name = ?
       WHERE id = ? AND user_id = ?`
    )
    .run(
      company,
      role,
      cleanText(req.body?.duration, 100),
      cleanText(req.body?.responsibilities || req.body?.description, 1500),
      cleanText(req.body?.skillsGained, 300),
      cleanText(req.body?.certificateName, 200),
      Number(req.params.id),
      req.user.id
    );
  if (r.changes === 0) return sendError(res, 'Internship record not found.', 404);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Internship updated.');
});

router.delete('/internships/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM internship_records WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Internship record removed.');
});

/**
 * Certifications CRUD (supports optional file upload)
 */
router.post('/certifications', authenticate, certUpload.single('file'), (req, res) => {
  const title = cleanText(req.body?.title, 150);
  const issuer = cleanText(req.body?.issuer, 120);
  if (!title || !issuer) return sendError(res, 'Certification title and issuer are required.', 400);

  const fileName = req.file ? req.file.originalname : cleanText(req.body?.fileName, 200);
  const fileUrl = req.file ? `/uploads/certificates/${req.file.filename}` : '';

  const db = getDb();
  db.prepare(
    `INSERT INTO certifications (user_id, title, issuer, issued_date, credential_url, file_name, file_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.user.id,
    title,
    issuer,
    cleanText(req.body?.date || req.body?.issuedDate, 40),
    cleanUrl(req.body?.credentialUrl),
    fileName,
    fileUrl
  );
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Certification added.', 201);
});

router.put('/certifications/:id', authenticate, certUpload.single('file'), (req, res) => {
  const title = cleanText(req.body?.title, 150);
  const issuer = cleanText(req.body?.issuer, 120);
  if (!title || !issuer) return sendError(res, 'Certification title and issuer are required.', 400);

  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM certifications WHERE id = ? AND user_id = ?')
    .get(Number(req.params.id), req.user.id);
  if (!existing) return sendError(res, 'Certification not found.', 404);

  const fileName = req.file ? req.file.originalname : cleanText(req.body?.fileName, 200) || existing.file_name;
  const fileUrl = req.file ? `/uploads/certificates/${req.file.filename}` : existing.file_url;

  db.prepare(
    `UPDATE certifications
     SET title = ?, issuer = ?, issued_date = ?, credential_url = ?, file_name = ?, file_url = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    title,
    issuer,
    cleanText(req.body?.date || req.body?.issuedDate, 40),
    cleanUrl(req.body?.credentialUrl),
    fileName,
    fileUrl,
    Number(req.params.id),
    req.user.id
  );
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Certification updated.');
});

router.delete('/certifications/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM certifications WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Certification removed.');
});

/**
 * Achievements & Hackathons/Events CRUD
 */
router.post('/achievements', authenticate, (req, res) => {
  const title = cleanText(req.body?.title, 150);
  if (!title) return sendError(res, 'Achievement title is required.', 400);
  const db = getDb();
  db.prepare('INSERT INTO student_achievements (user_id, title, description, date) VALUES (?, ?, ?, ?)')
    .run(req.user.id, title, cleanText(req.body?.description, 800), cleanText(req.body?.date, 40));
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Achievement added.', 201);
});

router.delete('/achievements/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM student_achievements WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Achievement removed.');
});

router.post('/events', authenticate, (req, res) => {
  const title = cleanText(req.body?.title, 150);
  if (!title) return sendError(res, 'Event or hackathon title is required.', 400);
  const db = getDb();
  db.prepare(
    'INSERT INTO student_events (user_id, title, event_type, organizer, role, date, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    req.user.id,
    title,
    cleanText(req.body?.type || req.body?.eventType, 50) || 'Hackathon',
    cleanText(req.body?.organizer, 120),
    cleanText(req.body?.role, 100),
    cleanText(req.body?.date, 40),
    cleanText(req.body?.description, 800)
  );
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Event added.', 201);
});

router.delete('/events/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM student_events WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Event removed.');
});

/**
 * Avatar & Resume File Uploads & Downloads
 */
router.post('/avatar', authenticate, avatarUpload.single('avatar'), (req, res) => {
  if (!req.file) return sendError(res, 'Please select a valid image file (PNG, JPG, WEBP).', 400);
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const db = getDb();
  db.prepare("UPDATE student_profiles SET avatar_url = ?, updated_at = datetime('now') WHERE user_id = ?")
    .run(avatarUrl, req.user.id);
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Profile photo updated.');
});

router.post('/resume', authenticate, resumeUpload.single('resume'), (req, res) => {
  if (!req.file) {
    return sendError(res, 'Please select a valid resume file (.pdf, .doc, .docx).', 400);
  }
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('UPDATE resume_records SET is_primary = 0 WHERE user_id = ?').run(req.user.id);
    db.prepare(
      `INSERT INTO resume_records (user_id, file_name, original_name, file_size_bytes, mime_type, file_path, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    ).run(
      req.user.id,
      req.file.filename,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      req.file.path
    );
  });
  tx();
  return sendSuccess(res, getUnifiedProfile(req.user.id), `Resume "${req.file.originalname}" uploaded.`, 201);
});

router.get('/resume/download/:resumeId', authenticate, (req, res) => {
  const db = getDb();
  const record = db
    .prepare('SELECT * FROM resume_records WHERE id = ?')
    .get(Number(req.params.resumeId));

  if (!record) return sendError(res, 'Resume not found.', 404);
  if (record.user_id !== req.user.id && !['faculty', 'admin'].includes(req.user.role)) {
    return sendError(res, 'Access denied.', 403);
  }

  const resolvedPath = path.resolve(record.file_path);
  if (!fs.existsSync(resolvedPath)) {
    return sendError(res, 'Resume file missing on server.', 404);
  }
  return res.download(resolvedPath, record.original_name);
});

router.delete('/resume/:resumeId', authenticate, (req, res) => {
  const db = getDb();
  const record = db
    .prepare('SELECT * FROM resume_records WHERE id = ? AND user_id = ?')
    .get(Number(req.params.resumeId), req.user.id);
  if (!record) return sendError(res, 'Resume not found.', 404);

  db.prepare('DELETE FROM resume_records WHERE id = ?').run(record.id);
  try {
    if (record.file_path && fs.existsSync(record.file_path)) {
      fs.unlinkSync(record.file_path);
    }
  } catch {
    // ignore cleanup errors
  }
  return sendSuccess(res, getUnifiedProfile(req.user.id), 'Resume removed.');
});

export default router;
