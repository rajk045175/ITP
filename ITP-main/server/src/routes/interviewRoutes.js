import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole, requireFeature } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, cleanUrl } from '../utils/sanitize.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();
router.use(authenticate, requireFeature('mock_interviews'));

function isTimeOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

/**
 * GET /api/interviews/companies
 */
router.get('/companies', authenticate, (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM companies ORDER BY name ASC').all();
  return sendSuccess(res, rows);
});

/**
 * POST /api/interviews/companies (Faculty / Admin)
 */
router.post('/companies', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const name = cleanText(req.body?.name, 120);
  if (!name) return sendError(res, 'Company name is required.', 400);

  const db = getDb();
  const existing = db.prepare('SELECT id FROM companies WHERE LOWER(name) = LOWER(?)').get(name);
  if (existing) return sendError(res, 'Company already exists.', 409);

  const initials =
    cleanText(req.body?.logoInitials, 4) ||
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

  const r = db
    .prepare(
      `INSERT INTO companies (name, logo_initials, logo_color, industry, website, location, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      initials,
      cleanText(req.body?.logoColor, 20) || '#1d4ed8',
      cleanText(req.body?.industry, 100) || 'Technology',
      cleanUrl(req.body?.website),
      cleanText(req.body?.location, 120),
      cleanText(req.body?.description, 600),
      req.user.id
    );

  const created = db.prepare('SELECT * FROM companies WHERE id = ?').get(r.lastInsertRowid);
  return sendSuccess(res, created, `Company "${name}" added.`, 201);
});

/**
 * GET /api/interviews/schedules
 */
router.get('/schedules', authenticate, (req, res) => {
  const db = getDb();
  const { type, status, companyId, search } = req.query;

  let query = `
    SELECT s.*, c.name AS company_name, c.logo_initials, c.logo_color, c.industry, c.location AS company_location,
           (SELECT id FROM interview_bookings ib WHERE ib.schedule_id = s.id AND ib.student_id = ? AND ib.status != 'Cancelled' LIMIT 1) AS my_booking_id,
           (SELECT status FROM interview_bookings ib WHERE ib.schedule_id = s.id AND ib.student_id = ? AND ib.status != 'Cancelled' LIMIT 1) AS my_booking_status
    FROM interview_schedules s
    JOIN companies c ON c.id = s.company_id
    WHERE 1=1
  `;
  const params = [req.user.id, req.user.id];

  if (type && type !== 'All') {
    query += ' AND s.interview_type = ?';
    params.push(type);
  }
  if (status && status !== 'All') {
    query += ' AND s.status = ?';
    params.push(status);
  }
  if (companyId && companyId !== 'All') {
    query += ' AND s.company_id = ?';
    params.push(Number(companyId));
  }
  if (search) {
    query += ' AND (LOWER(s.title) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(s.interviewer_name) LIKE ?)';
    const like = `%${String(search).trim().toLowerCase()}%`;
    params.push(like, like, like);
  }

  query += ' ORDER BY s.interview_date ASC, s.start_time ASC';
  const rows = db.prepare(query).all(...params);
  return sendSuccess(res, rows);
});

/**
 * POST /api/interviews/schedules (Faculty / Admin)
 */
router.post('/schedules', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const b = req.body || {};
  const companyId = Number(b.companyId);
  const title = cleanText(b.title, 160);
  const interviewType = b.interviewType || 'Mock Interview';
  const interviewerName = cleanText(b.interviewerName, 120);
  const interviewDate = cleanText(b.interviewDate, 20);
  const startTime = cleanText(b.startTime, 10);
  const endTime = cleanText(b.endTime, 10);
  const maxSlots = Number(b.maxSlots) || 5;

  if (!companyId || !title || !interviewerName || !interviewDate || !startTime || !endTime) {
    return sendError(res, 'Company, title, interviewer, date, start time, and end time are required.', 400);
  }
  if (startTime >= endTime) {
    return sendError(res, 'End time must be later than start time.', 400);
  }
  if (maxSlots < 1 || maxSlots > 100) {
    return sendError(res, 'Available slots must be between 1 and 100.', 400);
  }

  const db = getDb();
  const company = db.prepare('SELECT * FROM companies WHERE id = ?').get(companyId);
  if (!company) return sendError(res, 'Selected company not found.', 404);

  const r = db
    .prepare(
      `INSERT INTO interview_schedules (
        company_id, title, interview_type, interviewer_name, interviewer_role,
        interview_date, start_time, end_time, mode, meeting_link_or_room,
        max_slots, booked_slots, target_year, instructions, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'Open', ?)`
    )
    .run(
      companyId,
      title,
      interviewType,
      interviewerName,
      cleanText(b.interviewerRole, 120) || 'Panelist',
      interviewDate,
      startTime,
      endTime,
      ['Online', 'In-Person'].includes(b.mode) ? b.mode : 'Online',
      cleanText(b.meetingLinkOrRoom, 300),
      maxSlots,
      Number(b.targetYear) || 0,
      cleanText(b.instructions, 600),
      req.user.id
    );

  const created = db
    .prepare(
      `SELECT s.*, c.name AS company_name, c.logo_initials, c.logo_color
       FROM interview_schedules s JOIN companies c ON c.id = s.company_id WHERE s.id = ?`
    )
    .get(r.lastInsertRowid);

  return sendSuccess(res, created, 'Interview schedule created.', 201);
});

/**
 * PUT /api/interviews/schedules/:id (Faculty / Admin)
 */
router.put('/schedules/:id', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const curr = db.prepare('SELECT * FROM interview_schedules WHERE id = ?').get(id);
  if (!curr) return sendError(res, 'Schedule not found.', 404);

  const b = req.body || {};
  const nextMax = b.maxSlots !== undefined ? Number(b.maxSlots) : curr.max_slots;
  if (nextMax < curr.booked_slots) {
    return sendError(res, `Max slots cannot be lower than currently booked slots (${curr.booked_slots}).`, 400);
  }

  db.prepare(
    `UPDATE interview_schedules
     SET title = ?, interview_type = ?, interviewer_name = ?, interviewer_role = ?,
         interview_date = ?, start_time = ?, end_time = ?, mode = ?, meeting_link_or_room = ?,
         max_slots = ?, instructions = ?, status = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    cleanText(b.title, 160) || curr.title,
    b.interviewType || curr.interview_type,
    cleanText(b.interviewerName, 120) || curr.interviewer_name,
    b.interviewerRole !== undefined ? cleanText(b.interviewerRole, 120) : curr.interviewer_role,
    cleanText(b.interviewDate, 20) || curr.interview_date,
    cleanText(b.startTime, 10) || curr.start_time,
    cleanText(b.endTime, 10) || curr.end_time,
    b.mode || curr.mode,
    b.meetingLinkOrRoom !== undefined ? cleanText(b.meetingLinkOrRoom, 300) : curr.meeting_link_or_room,
    nextMax,
    b.instructions !== undefined ? cleanText(b.instructions, 600) : curr.instructions,
    b.status || curr.status,
    id
  );

  return sendSuccess(res, db.prepare('SELECT * FROM interview_schedules WHERE id = ?').get(id), 'Schedule updated.');
});

/**
 * DELETE /api/interviews/schedules/:id (Faculty / Admin)
 */
router.delete('/schedules/:id', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const db = getDb();
  const r = db.prepare('DELETE FROM interview_schedules WHERE id = ?').run(Number(req.params.id));
  if (r.changes === 0) return sendError(res, 'Schedule not found.', 404);
  return sendSuccess(res, null, 'Interview schedule deleted.');
});

/**
 * POST /api/interviews/bookings (Student books a slot)
 * Enforces: open status, capacity, duplicate booking prevention, and time conflict validation.
 */
router.post('/bookings', authenticate, requireRole('student'), (req, res) => {
  const scheduleId = Number(req.body?.scheduleId);
  const studentNotes = cleanText(req.body?.studentNotes, 500);
  if (!scheduleId) return sendError(res, 'Schedule ID is required.', 400);

  const db = getDb();
  const schedule = db
    .prepare(
      `SELECT s.*, c.name AS company_name FROM interview_schedules s
       JOIN companies c ON c.id = s.company_id WHERE s.id = ?`
    )
    .get(scheduleId);

  if (!schedule) return sendError(res, 'Interview schedule not found.', 404);
  if (schedule.status !== 'Open') {
    return sendError(res, `This interview schedule is currently ${schedule.status}.`, 400);
  }
  if (schedule.booked_slots >= schedule.max_slots) {
    return sendError(res, 'All slots for this interview session are full.', 409);
  }

  const existingSame = db
    .prepare(
      `SELECT id, status FROM interview_bookings
       WHERE schedule_id = ? AND student_id = ?`
    )
    .get(scheduleId, req.user.id);

  if (existingSame && existingSame.status !== 'Cancelled') {
    return sendError(res, 'You have already booked this interview slot.', 409);
  }

  // Check overlapping schedule time on the same date
  const activeSameDay = db
    .prepare(
      `SELECT s.title, s.start_time, s.end_time
       FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       WHERE ib.student_id = ? AND ib.status IN ('Booked', 'Confirmed')
         AND s.interview_date = ? AND s.id != ?`
    )
    .all(req.user.id, schedule.interview_date, scheduleId);

  const conflict = activeSameDay.find((b) =>
    isTimeOverlap(schedule.start_time, schedule.end_time, b.start_time, b.end_time)
  );
  if (conflict) {
    return sendError(
      res,
      `Scheduling conflict with "${conflict.title}" (${conflict.start_time} - ${conflict.end_time}) on ${schedule.interview_date}.`,
      409
    );
  }

  let bookingId;
  const tx = db.transaction(() => {
    if (existingSame && existingSame.status === 'Cancelled') {
      db.prepare(
        `UPDATE interview_bookings
         SET status = 'Booked', student_notes = ?, booked_at = datetime('now'), updated_at = datetime('now')
         WHERE id = ?`
      ).run(studentNotes, existingSame.id);
      bookingId = existingSame.id;
    } else {
      const ins = db
        .prepare(
          `INSERT INTO interview_bookings (schedule_id, student_id, status, student_notes)
           VALUES (?, ?, 'Booked', ?)`
        )
        .run(scheduleId, req.user.id, studentNotes);
      bookingId = ins.lastInsertRowid;
    }

    db.prepare(
      `UPDATE interview_schedules
       SET booked_slots = booked_slots + 1,
           status = CASE WHEN booked_slots + 1 >= max_slots THEN 'Closed' ELSE status END,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(scheduleId);
  });
  tx();

  createNotification(req.user.id, {
    type: schedule.interview_type === 'Mock Interview' ? 'mock_interview' : 'interview',
    title: `Interview Booked: ${schedule.company_name} — ${schedule.title}`,
    message: `Slot reserved for ${schedule.interview_date} (${schedule.start_time} - ${schedule.end_time}).`,
    linkRoute: '/interviews',
    metadata: { bookingId, scheduleId },
  });

  if (schedule.created_by) {
    createNotification(schedule.created_by, {
      type: 'interview',
      title: `New Booking: ${req.user.name} booked ${schedule.title}`,
      message: `${req.user.name} (${req.user.register_number}) booked a slot on ${schedule.interview_date}.`,
      linkRoute: '/interviews',
      metadata: { bookingId, scheduleId },
    });
  }

  return sendSuccess(res, { bookingId }, 'Interview slot booked successfully.', 201);
});

/**
 * GET /api/interviews/my-bookings (Student's bookings + feedback)
 */
router.get('/my-bookings', authenticate, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ib.*, s.title, s.interview_type, s.interviewer_name, s.interviewer_role,
              s.interview_date, s.start_time, s.end_time, s.mode, s.meeting_link_or_room,
              s.instructions, c.name AS company_name, c.logo_initials, c.logo_color, c.industry,
              f.id AS feedback_id, f.technical_score, f.communication_score,
              f.problem_solving_score, f.overall_rating, f.strengths, f.improvements,
              f.comments AS feedback_comments, f.recommendation, f.created_at AS feedback_at
       FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       JOIN companies c ON c.id = s.company_id
       LEFT JOIN interview_feedback f ON f.booking_id = ib.id
       WHERE ib.student_id = ?
       ORDER BY s.interview_date DESC, s.start_time DESC`
    )
    .all(req.user.id);

  return sendSuccess(res, rows);
});

/**
 * GET /api/interviews/bookings (Faculty / Admin view of all bookings)
 */
router.get('/bookings', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const db = getDb();
  const { scheduleId, status } = req.query;
  let query = `
    SELECT ib.*, u.name AS student_name, u.email AS student_email, u.register_number, u.department, u.year_label,
           s.title, s.interview_type, s.interview_date, s.start_time, s.end_time, s.mode,
           c.name AS company_name, c.logo_initials, c.logo_color,
           f.id AS feedback_id, f.technical_score, f.communication_score,
           f.problem_solving_score, f.overall_rating, f.strengths, f.improvements,
           f.comments AS feedback_comments, f.recommendation
    FROM interview_bookings ib
    JOIN users u ON u.id = ib.student_id
    JOIN interview_schedules s ON s.id = ib.schedule_id
    JOIN companies c ON c.id = s.company_id
    LEFT JOIN interview_feedback f ON f.booking_id = ib.id
    WHERE 1=1
  `;
  const params = [];
  if (scheduleId && scheduleId !== 'All') {
    query += ' AND ib.schedule_id = ?';
    params.push(Number(scheduleId));
  }
  if (status && status !== 'All') {
    query += ' AND ib.status = ?';
    params.push(status);
  }
  query += ' ORDER BY s.interview_date DESC, ib.booked_at DESC';
  return sendSuccess(res, db.prepare(query).all(...params));
});

/**
 * PATCH /api/interviews/bookings/:id/status
 */
router.patch('/bookings/:id/status', authenticate, (req, res) => {
  const bookingId = Number(req.params.id);
  const nextStatus = req.body?.status;
  const allowed = ['Booked', 'Confirmed', 'Completed', 'Cancelled', 'No Show'];
  if (!allowed.includes(nextStatus)) {
    return sendError(res, 'Invalid booking status.', 400);
  }

  const db = getDb();
  const booking = db
    .prepare(
      `SELECT ib.*, s.title, s.interview_date, s.start_time, c.name AS company_name
       FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       JOIN companies c ON c.id = s.company_id
       WHERE ib.id = ?`
    )
    .get(bookingId);

  if (!booking) return sendError(res, 'Booking not found.', 404);

  const isStaff = ['faculty', 'admin'].includes(req.user.role);
  if (!isStaff && (booking.student_id !== req.user.id || nextStatus !== 'Cancelled')) {
    return sendError(res, 'Students can only cancel their own bookings.', 403);
  }

  const tx = db.transaction(() => {
    const wasActive = booking.status !== 'Cancelled';
    const becomingCancelled = nextStatus === 'Cancelled';

    db.prepare("UPDATE interview_bookings SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(nextStatus, bookingId);

    if (wasActive && becomingCancelled) {
      db.prepare(
        `UPDATE interview_schedules
         SET booked_slots = MAX(0, booked_slots - 1),
             status = CASE WHEN status = 'Closed' THEN 'Open' ELSE status END,
             updated_at = datetime('now')
         WHERE id = ?`
      ).run(booking.schedule_id);
    }
  });
  tx();

  if (isStaff) {
    createNotification(booking.student_id, {
      type: 'interview',
      title: `Interview Status Updated: ${booking.company_name}`,
      message: `Your booking for "${booking.title}" (${booking.interview_date}) is now ${nextStatus}.`,
      linkRoute: '/interviews',
    });
  }

  return sendSuccess(res, { id: bookingId, status: nextStatus }, `Booking marked as ${nextStatus}.`);
});

/**
 * POST /api/interviews/bookings/:id/feedback (Faculty / Admin)
 */
router.post('/bookings/:id/feedback', authenticate, requireRole('faculty', 'admin'), (req, res) => {
  const bookingId = Number(req.params.id);
  const b = req.body || {};
  const tech = Math.min(10, Math.max(0, Number(b.technicalScore) || 0));
  const comm = Math.min(10, Math.max(0, Number(b.communicationScore) || 0));
  const ps = Math.min(10, Math.max(0, Number(b.problemSolvingScore) || 0));
  const overall = Number(((tech + comm + ps) / 3).toFixed(1));
  const recommendation = ['Strong Hire', 'Ready', 'Needs Practice', 'Follow-up Required'].includes(
    b.recommendation
  )
    ? b.recommendation
    : 'Needs Practice';

  const db = getDb();
  const booking = db
    .prepare(
      `SELECT ib.*, s.title, c.name AS company_name
       FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       JOIN companies c ON c.id = s.company_id
       WHERE ib.id = ?`
    )
    .get(bookingId);

  if (!booking) return sendError(res, 'Booking not found.', 404);

  const tx = db.transaction(() => {
    const existing = db.prepare('SELECT id FROM interview_feedback WHERE booking_id = ?').get(bookingId);
    if (existing) {
      db.prepare(
        `UPDATE interview_feedback
         SET reviewer_id = ?, technical_score = ?, communication_score = ?, problem_solving_score = ?,
             overall_rating = ?, strengths = ?, improvements = ?, comments = ?, recommendation = ?,
             updated_at = datetime('now')
         WHERE booking_id = ?`
      ).run(
        req.user.id,
        tech,
        comm,
        ps,
        overall,
        cleanText(b.strengths, 1000),
        cleanText(b.improvements, 1000),
        cleanText(b.comments, 1500),
        recommendation,
        bookingId
      );
    } else {
      db.prepare(
        `INSERT INTO interview_feedback (
          booking_id, reviewer_id, technical_score, communication_score, problem_solving_score,
          overall_rating, strengths, improvements, comments, recommendation
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        bookingId,
        req.user.id,
        tech,
        comm,
        ps,
        overall,
        cleanText(b.strengths, 1000),
        cleanText(b.improvements, 1000),
        cleanText(b.comments, 1500),
        recommendation
      );
    }
    db.prepare("UPDATE interview_bookings SET status = 'Completed', updated_at = datetime('now') WHERE id = ?").run(
      bookingId
    );
  });
  tx();

  createNotification(booking.student_id, {
    type: 'interview',
    title: `Interview Feedback Published: ${booking.company_name}`,
    message: `Overall Rating: ${overall}/10 (${recommendation}) for "${booking.title}".`,
    linkRoute: '/interviews',
  });

  return sendSuccess(res, { bookingId, overallRating: overall, recommendation }, 'Interview feedback saved.', 201);
});

export default router;
