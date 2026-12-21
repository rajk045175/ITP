import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { authenticate, signToken } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, isValidEmail } from '../utils/sanitize.js';
import { getUnifiedProfile } from '../services/profileService.js';
import { createNotification } from '../services/notificationService.js';
import { getUserAccessContext, getEffectiveFeaturesForUser } from '../services/rbacService.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

const YEAR_LABELS = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
};

/**
 * POST /api/auth/login
 */
router.post('/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return sendError(res, 'Email and password are required.', 400);
  }

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email);
  if (!user || !user.is_active) {
    return sendError(res, 'Invalid email or password.', 401);
  }

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) {
    return sendError(res, 'Invalid email or password.', 401);
  }

  const token = signToken(user);
  const unified = getUnifiedProfile(user.id);
  const accessCtx = getUserAccessContext(user.id, user.role);
  const featureAccess = getEffectiveFeaturesForUser(user.role, user.academic_year);

  logAudit({
    actor: user,
    action: 'USER_LOGIN',
    targetType: 'user',
    targetId: user.id,
    targetLabel: user.email,
    req,
  });

  return sendSuccess(
    res,
    {
      token,
      user: {
        id: user.id,
        name: user.name,
        shortName: user.short_name,
        email: user.email,
        role: user.role,
        academicYear: user.academic_year,
        yearLabel: user.year_label,
        yearConfirmed: user.role !== 'student' || Boolean(user.year_confirmed ?? 1),
        registerNumber: user.register_number,
        department: user.department,
        batch: user.batch,
        permissions: accessCtx.permissions,
        assignedRoles: accessCtx.assignedRoles,
        temporaryPermissions: accessCtx.temporaryPermissions,
      },
      featureAccess,
      ...unified,
    },
    'Signed in successfully.'
  );
});

/**
 * POST /api/auth/register
 * Registers a new student or alumni account with hashed password and initial profile rows.
 */
router.post('/register', (req, res) => {
  const name = cleanText(req.body?.name, 120);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const requestedRole = String(req.body?.role || 'student').toLowerCase();
  const role = ['student', 'alumni'].includes(requestedRole) ? requestedRole : 'student';
  const rawYear = req.body?.academicYear;
  const parsedYear = Number(rawYear);
  const hasExplicitYear =
    rawYear !== undefined &&
    rawYear !== null &&
    String(rawYear).trim() !== '' &&
    Number.isInteger(parsedYear) &&
    parsedYear >= 1 &&
    parsedYear <= 4;
  const academicYear = hasExplicitYear ? parsedYear : 1;
  const yearConfirmed = role !== 'student' || hasExplicitYear ? 1 : 0;
  const department = cleanText(req.body?.department, 120) || 'Computer Science & Engineering (CSE)';
  const registerNumber = cleanText(req.body?.registerNumber, 40) || `REG${Date.now().toString().slice(-6)}`;
  const batch = cleanText(req.body?.batch, 10) || String(2030 - academicYear);
  const phone = cleanText(req.body?.phone, 30);

  if (!name || !isValidEmail(email) || password.length < 6) {
    return sendError(
      res,
      'Valid full name, email address, and password (at least 6 characters) are required.',
      400
    );
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
  if (existing) {
    return sendError(res, 'An account with this email already exists.', 409);
  }

  const shortName = name.split(/\s+/)[0].toUpperCase().slice(0, 14);
  const yearLabel =
    role === 'alumni'
      ? `Alumni ${batch}`
      : hasExplicitYear
      ? YEAR_LABELS[academicYear]
      : 'Year Pending';
  const passwordHash = bcrypt.hashSync(password, 10);

  const tx = db.transaction(() => {
    const uRes = db
      .prepare(
        `INSERT INTO users (
          name, short_name, email, password_hash, role, academic_year,
          year_label, year_confirmed, register_number, department, batch, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        name,
        shortName,
        email,
        passwordHash,
        role,
        academicYear,
        yearLabel,
        yearConfirmed,
        registerNumber,
        department,
        batch
      );

    const userId = uRes.lastInsertRowid;

    db.prepare(
      `INSERT INTO student_profiles (user_id, phone, semester, about_me, last_updated)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      userId,
      phone,
      `Semester ${academicYear * 2 - 1}`,
      role === 'alumni'
        ? 'SRIT Alumnus mentoring students on placements and industry readiness.'
        : 'SRIT student building technical skills and preparing for placements.',
      new Date().toLocaleDateString('en-GB')
    );

    db.prepare('INSERT INTO academic_records (user_id, cgpa) VALUES (?, 0.0)').run(userId);
    db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(userId);

    if (role === 'alumni') {
      const company = cleanText(req.body?.company, 120) || 'Tech Partner';
      const jobTitle = cleanText(req.body?.jobTitle, 120) || 'Software Engineer';
      const graduationYear = Number(req.body?.graduationYear) || Number(batch) || 2024;
      const skills = Array.isArray(req.body?.skills)
        ? req.body.skills
        : String(req.body?.skills || 'Java, Python, SQL')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

      db.prepare(
        `INSERT INTO alumni_profiles (
          user_id, name, email, department, graduation_year, company, job_title,
          location, skills_json, bio, placement_experience, success_story
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        userId,
        name,
        email,
        department,
        graduationYear,
        company,
        jobTitle,
        cleanText(req.body?.location, 100) || 'Chennai, India',
        JSON.stringify(skills),
        cleanText(req.body?.bio, 600) || `${jobTitle} at ${company}.`,
        cleanText(req.body?.placementExperience, 1000),
        cleanText(req.body?.successStory, 1000)
      );
    }

    return userId;
  });

  const userId = tx();
  createNotification(userId, {
    type: 'system',
    title: 'Welcome to ITP — Integrated Training Platform!',
    message:
      role === 'alumni'
        ? 'Your alumni mentor profile is live on ITP. Students can now connect with you.'
        : 'Complete your Unified Profile and run a Skill Gap Analysis on ITP to get personalized recommendations.',
    linkRoute: role === 'alumni' ? '/alumni' : '/profile',
  });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = signToken(user);
  const unified = getUnifiedProfile(userId);
  const accessCtx = getUserAccessContext(user.id, user.role);
  const featureAccess = getEffectiveFeaturesForUser(user.role, user.academic_year);

  return sendSuccess(
    res,
    {
      token,
      user: {
        id: user.id,
        name: user.name,
        shortName: user.short_name,
        email: user.email,
        role: user.role,
        academicYear: user.academic_year,
        yearLabel: user.year_label,
        yearConfirmed: user.role !== 'student' || Boolean(user.year_confirmed ?? 1),
        registerNumber: user.register_number,
        department: user.department,
        batch: user.batch,
        permissions: accessCtx.permissions,
        assignedRoles: accessCtx.assignedRoles,
        temporaryPermissions: accessCtx.temporaryPermissions,
      },
      featureAccess,
      ...unified,
    },
    'Account registered successfully.',
    201
  );
});

/**
 * GET /api/auth/me
 */
router.get('/me', authenticate, (req, res) => {
  const unified = getUnifiedProfile(req.user.id);
  const featureAccess = getEffectiveFeaturesForUser(req.user.role, req.user.academic_year);
  return sendSuccess(res, {
    user: {
      id: req.user.id,
      name: req.user.name,
      shortName: req.user.short_name,
      email: req.user.email,
      role: req.user.role,
      academicYear: req.user.academic_year,
      yearLabel: req.user.year_label,
      yearConfirmed: req.user.role !== 'student' || Boolean(req.user.year_confirmed ?? 1),
      registerNumber: req.user.register_number,
      department: req.user.department,
      batch: req.user.batch,
      permissions: req.user.permissions || [],
      assignedRoles: req.user.assignedRoles || [],
      temporaryPermissions: req.user.temporaryPermissions || [],
    },
    featureAccess,
    ...unified,
  });
});

/**
 * GET /api/auth/demo-accounts
 * Lists non-sensitive demo metadata for the Auto Demo switcher.
 */
router.get('/demo-accounts', (_req, res) => {
  return sendSuccess(res, [
    { email: 'superadmin@itp.edu', label: 'Super Admin', role: 'super_admin', academicYear: 4 },
    { email: 'console@itp.edu', label: 'Console Manager', role: 'console_manager', academicYear: 4 },
    { email: 'admin@srit.edu', label: 'Admin', role: 'admin', academicYear: 4 },
    { email: 'faculty@srit.edu', label: 'Faculty', role: 'faculty', academicYear: 4 },
    { email: 'firstyear@srit.edu', label: '1st Year', role: 'student', academicYear: 1 },
    { email: 'secondyear@srit.edu', label: '2nd Year', role: 'student', academicYear: 2 },
    { email: 'demo.student@srit.edu', label: '3rd Year', role: 'student', academicYear: 3 },
    { email: 'fourthyear@srit.edu', label: '4th Year', role: 'student', academicYear: 4 },
    { email: 'arjun.zoho@alumni.srit.edu', label: 'Alumni', role: 'alumni', academicYear: 4 },
  ]);
});

export default router;
