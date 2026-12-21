import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { parseJsonSafe } from '../utils/sanitize.js';
import {
  generateWeeklyDigestForUser,
  sendUpcomingInterviewReminders,
} from '../services/notificationService.js';

const router = express.Router();

/**
 * GET /api/notifications
 */
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const { type, unreadOnly } = req.query;

  let query = 'SELECT * FROM notifications WHERE user_id = ?';
  const params = [req.user.id];

  if (type && type !== 'All') {
    query += ' AND type = ?';
    params.push(type);
  }
  if (unreadOnly === 'true') {
    query += ' AND is_read = 0';
  }
  query += ' ORDER BY created_at DESC, id DESC LIMIT 100';

  const items = db
    .prepare(query)
    .all(...params)
    .map((n) => ({
      ...n,
      unread: n.is_read === 0,
      metadata: parseJsonSafe(n.metadata_json, {}),
    }));

  const unreadCount =
    db
      .prepare('SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND is_read = 0')
      .get(req.user.id)?.c || 0;

  return sendSuccess(res, { items, unreadCount });
});

/**
 * PATCH /api/notifications/read-all
 */
router.patch('/read-all', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  return sendSuccess(res, { unreadCount: 0 }, 'All notifications marked as read.');
});

/**
 * PATCH /api/notifications/:id/read
 */
router.patch('/:id/read', authenticate, (req, res) => {
  const db = getDb();
  const r = db
    .prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?')
    .run(Number(req.params.id), req.user.id);
  if (r.changes === 0) return sendError(res, 'Notification not found.', 404);
  return sendSuccess(res, null, 'Notification marked as read.');
});

/**
 * DELETE /api/notifications/:id
 */
router.delete('/:id', authenticate, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?').run(
    Number(req.params.id),
    req.user.id
  );
  return sendSuccess(res, null, 'Notification removed.');
});

/**
 * GET /api/notifications/preferences
 */
router.get('/preferences', authenticate, (req, res) => {
  const db = getDb();
  let pref = db
    .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
    .get(req.user.id);
  if (!pref) {
    db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(req.user.id);
    pref = db
      .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
      .get(req.user.id);
  }
  return sendSuccess(res, pref);
});

/**
 * PUT /api/notifications/preferences
 */
router.put('/preferences', authenticate, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  const existing = db
    .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
    .get(req.user.id);
  if (!existing) {
    db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(req.user.id);
  }
  const curr = db
    .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
    .get(req.user.id);

  const flag = (val, fallback) => (val === undefined ? fallback : val ? 1 : 0);
  const allowedDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const digestDay = allowedDays.includes(b.digest_day || b.digestDay)
    ? b.digest_day || b.digestDay
    : curr.digest_day;

  db.prepare(
    `UPDATE notification_preferences
     SET placement_drives = ?, deadlines = ?, interviews = ?, mentorship = ?,
         learning_activities = ?, skill_reminders = ?, assignments = ?,
         weekly_digest = ?, email_digest = ?, digest_day = ?, updated_at = datetime('now')
     WHERE user_id = ?`
  ).run(
    flag(b.placement_drives ?? b.placementDrives, curr.placement_drives),
    flag(b.deadlines, curr.deadlines),
    flag(b.interviews, curr.interviews),
    flag(b.mentorship, curr.mentorship),
    flag(b.learning_activities ?? b.learningActivities, curr.learning_activities),
    flag(b.skill_reminders ?? b.skillReminders, curr.skill_reminders),
    flag(b.assignments, curr.assignments),
    flag(b.weekly_digest ?? b.weeklyDigest, curr.weekly_digest),
    flag(b.email_digest ?? b.emailDigest, curr.email_digest),
    digestDay,
    req.user.id
  );

  const updated = db
    .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
    .get(req.user.id);
  return sendSuccess(res, updated, 'Notification preferences saved.');
});

/**
 * GET /api/notifications/digests
 */
router.get('/digests', authenticate, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT * FROM weekly_digests WHERE user_id = ? ORDER BY generated_at DESC, id DESC LIMIT 12'
    )
    .all(req.user.id)
    .map((r) => ({
      ...r,
      summary: parseJsonSafe(r.summary_json, {}),
    }));
  return sendSuccess(res, rows);
});

/**
 * POST /api/notifications/digests/generate
 */
router.post('/digests/generate', authenticate, (req, res) => {
  const digest = generateWeeklyDigestForUser(req.user.id);
  return sendSuccess(res, digest, 'Weekly digest generated.', 201);
});

/**
 * POST /api/notifications/reminders/run (Faculty / Admin)
 */
router.post('/reminders/run', authenticate, requireRole('faculty', 'admin'), (_req, res) => {
  const count = sendUpcomingInterviewReminders();
  return sendSuccess(res, { remindersSent: count }, `Dispatched ${count} interview reminder(s).`);
});

export default router;
