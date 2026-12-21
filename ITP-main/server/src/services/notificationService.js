import { getDb } from '../db/database.js';
import { parseJsonSafe } from '../utils/sanitize.js';

const TYPE_TO_PREF = {
  placement_drive: 'placement_drives',
  deadline: 'deadlines',
  interview: 'interviews',
  mock_interview: 'interviews',
  mentorship: 'mentorship',
  learning_activity: 'learning_activities',
  skill_reminder: 'skill_reminders',
  assignment: 'assignments',
  weekly_digest: 'weekly_digest',
};

/**
 * Inserts a notification respecting user preferences.
 */
export function createNotification(
  userId,
  { type = 'system', title, message = '', linkRoute = '/dashboard', metadata = {} }
) {
  if (!userId || !title) return null;
  const db = getDb();

  const prefCol = TYPE_TO_PREF[type];
  if (prefCol) {
    const pref = db
      .prepare('SELECT * FROM notification_preferences WHERE user_id = ?')
      .get(userId);
    if (pref && pref[prefCol] === 0) {
      return null;
    }
  }

  const res = db
    .prepare(
      `INSERT INTO notifications (user_id, type, title, message, link_route, metadata_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(userId, type, title, message, linkRoute, JSON.stringify(metadata || {}));

  return db.prepare('SELECT * FROM notifications WHERE id = ?').get(res.lastInsertRowid);
}

/**
 * Broadcasts a notification to all active users matching a role (and optional min academicYear).
 */
export function broadcastToRole(role, payload, minAcademicYear = null) {
  const db = getDb();
  let query = 'SELECT id FROM users WHERE role = ? AND is_active = 1';
  const params = [role];
  if (minAcademicYear !== null) {
    query += ' AND academic_year >= ?';
    params.push(minAcademicYear);
  }
  const users = db.prepare(query).all(...params);
  const created = [];
  for (const u of users) {
    const item = createNotification(u.id, payload);
    if (item) created.push(item);
  }
  return created;
}

/**
 * Computes and stores a real Weekly Digest from the user's database records.
 */
export function generateWeeklyDigestForUser(userId) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return null;

  const profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId);
  const academics = db.prepare('SELECT * FROM academic_records WHERE user_id = ?').get(userId);
  const skillsCount = db
    .prepare('SELECT COUNT(*) AS c FROM student_skills WHERE user_id = ?')
    .get(userId)?.c || 0;
  const projectsCount = db
    .prepare('SELECT COUNT(*) AS c FROM student_projects WHERE user_id = ?')
    .get(userId)?.c || 0;
  const certsCount = db
    .prepare('SELECT COUNT(*) AS c FROM certifications WHERE user_id = ?')
    .get(userId)?.c || 0;
  const internCount = db
    .prepare('SELECT COUNT(*) AS c FROM internship_records WHERE user_id = ?')
    .get(userId)?.c || 0;
  const resumeCount = db
    .prepare('SELECT COUNT(*) AS c FROM resume_records WHERE user_id = ?')
    .get(userId)?.c || 0;

  const checks = [
    Boolean(user.name && user.email && profile?.phone),
    Boolean(profile?.about_me),
    Boolean(academics?.cgpa > 0),
    skillsCount >= 3,
    projectsCount >= 1,
    internCount >= 1,
    certsCount >= 1,
    resumeCount >= 1,
    Boolean(profile?.target_roles),
  ];
  const profileCompletion = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const upcomingInterviews = db
    .prepare(
      `SELECT COUNT(*) AS c FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       WHERE ib.student_id = ? AND ib.status IN ('Booked', 'Confirmed') AND s.interview_date >= date('now')`
    )
    .get(userId)?.c || 0;

  const completedInterviews = db
    .prepare(
      `SELECT COUNT(*) AS c FROM interview_bookings
       WHERE student_id = ? AND status = 'Completed'`
    )
    .get(userId)?.c || 0;

  const activeMentorships = db
    .prepare(
      `SELECT COUNT(*) AS c FROM mentorship_requests
       WHERE student_id = ? AND status IN ('Pending', 'Accepted')`
    )
    .get(userId)?.c || 0;

  const applicationsCount = db
    .prepare('SELECT COUNT(*) AS c FROM placement_applications WHERE user_id = ?')
    .get(userId)?.c || 0;

  const latestAssessment = db
    .prepare(
      `SELECT sa.match_percentage, jr.title AS role_title
       FROM skill_assessments sa
       JOIN job_roles jr ON jr.id = sa.job_role_id
       WHERE sa.user_id = ?
       ORDER BY sa.evaluated_at DESC, sa.id DESC
       LIMIT 1`
    )
    .get(userId);

  const highlights = [];
  if (applicationsCount > 0) {
    highlights.push(`Tracked ${applicationsCount} placement/internship application(s)`);
  }
  if (upcomingInterviews > 0) {
    highlights.push(`${upcomingInterviews} upcoming interview/mock slot(s) scheduled`);
  }
  if (completedInterviews > 0) {
    highlights.push(`Completed ${completedInterviews} interview session(s) with recorded feedback`);
  }
  if (activeMentorships > 0) {
    highlights.push(`Connected with ${activeMentorships} alumni mentor(s)`);
  }
  if (latestAssessment) {
    highlights.push(
      `Latest Skill Gap check: ${Math.round(latestAssessment.match_percentage)}% match for ${latestAssessment.role_title}`
    );
  }
  if (highlights.length === 0) {
    highlights.push(`Profile is ${profileCompletion}% complete with ${skillsCount} verified skills`);
  }

  const actionItems = [];
  if (profileCompletion < 100) {
    actionItems.push(`Complete your Unified Student Profile (${profileCompletion}% ready)`);
  }
  if (resumeCount === 0) {
    actionItems.push('Upload your latest PDF resume in Unified Profile');
  }
  if (!latestAssessment) {
    actionItems.push('Run a Skill Gap Analysis for your target placement role');
  } else if (latestAssessment.match_percentage < 80) {
    actionItems.push(
      `Close missing skills for ${latestAssessment.role_title} (currently ${Math.round(latestAssessment.match_percentage)}%)`
    );
  }
  if (upcomingInterviews === 0) {
    actionItems.push('Book an upcoming mock interview slot in Interview Tracker');
  }
  if (activeMentorships === 0) {
    actionItems.push('Connect with a senior alumnus in Senior & Alumni Connect');
  }

  const now = new Date();
  const weekEnd = now.toISOString().slice(0, 10);
  const startDate = new Date(now.getTime() - 7 * 86400000);
  const weekStart = startDate.toISOString().slice(0, 10);

  const summary = {
    headline:
      upcomingInterviews > 0 || applicationsCount > 0
        ? 'Active placement preparation week — keep up the momentum!'
        : 'Build your placement readiness step by step this week.',
    profileCompletion,
    skillsCount,
    projectsCount,
    upcomingInterviews,
    completedInterviews,
    activeMentorships,
    applicationsCount,
    topSkillMatchRole: latestAssessment?.role_title || 'Not evaluated yet',
    topSkillMatchPct: latestAssessment ? Math.round(latestAssessment.match_percentage) : 0,
    highlights,
    actionItems,
  };

  const res = db
    .prepare(
      `INSERT INTO weekly_digests (user_id, week_start, week_end, summary_json)
       VALUES (?, ?, ?, ?)`
    )
    .run(userId, weekStart, weekEnd, JSON.stringify(summary));

  createNotification(userId, {
    type: 'weekly_digest',
    title: `Your Weekly Readiness Digest (${weekStart} to ${weekEnd})`,
    message: summary.headline,
    linkRoute: '/notifications',
    metadata: { digestId: res.lastInsertRowid },
  });

  const row = db.prepare('SELECT * FROM weekly_digests WHERE id = ?').get(res.lastInsertRowid);
  return {
    ...row,
    summary: parseJsonSafe(row.summary_json, summary),
  };
}

/**
 * Generates interview reminder notifications for confirmed bookings happening soon.
 */
export function sendUpcomingInterviewReminders() {
  const db = getDb();
  const dueBookings = db
    .prepare(
      `SELECT ib.id, ib.student_id, s.title, s.interview_date, s.start_time, c.name AS company_name
       FROM interview_bookings ib
       JOIN interview_schedules s ON s.id = ib.schedule_id
       JOIN companies c ON c.id = s.company_id
       WHERE ib.reminder_sent = 0
         AND ib.status IN ('Booked', 'Confirmed')
         AND s.interview_date >= date('now')
         AND s.interview_date <= date('now', '+2 days')`
    )
    .all();

  const markSent = db.prepare('UPDATE interview_bookings SET reminder_sent = 1 WHERE id = ?');
  let count = 0;
  for (const b of dueBookings) {
    createNotification(b.student_id, {
      type: 'interview',
      title: `Reminder: ${b.company_name} — ${b.title}`,
      message: `Scheduled for ${b.interview_date} at ${b.start_time}. Review your notes and resume beforehand.`,
      linkRoute: '/interviews',
      metadata: { bookingId: b.id },
    });
    markSent.run(b.id);
    count += 1;
  }
  return count;
}
