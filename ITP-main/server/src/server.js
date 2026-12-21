import cron from 'node-cron';
import { env } from './config/env.js';
import { initDb, getDb, closeDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import {
  generateWeeklyDigestForUser,
  sendUpcomingInterviewReminders,
} from './services/notificationService.js';

async function startServer() {
  await initDb();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[ITP API] Integrated Training Platform running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  // Scheduled job: Check upcoming interview reminders every hour
  cron.schedule('0 * * * *', () => {
    try {
      const sent = sendUpcomingInterviewReminders();
      if (sent > 0) console.log(`[Cron] Dispatched ${sent} interview reminder(s).`);
    } catch (err) {
      console.error('[Cron] Reminder check failed:', err);
    }
  });

  // Scheduled job: Generate Weekly Digest every Sunday at 8:00 AM
  cron.schedule('0 8 * * 0', () => {
    try {
      const db = getDb();
      const students = db
        .prepare("SELECT id FROM users WHERE role = 'student' AND is_active = 1")
        .all();
      for (const s of students) {
        generateWeeklyDigestForUser(s.id);
      }
      console.log(`[Cron] Generated weekly digests for ${students.length} student(s).`);
    } catch (err) {
      console.error('[Cron] Weekly digest job failed:', err);
    }
  });

  function shutdown() {
    console.log('[ITP API] Shutting down gracefully...');
    server.close(() => {
      closeDb();
      process.exit(0);
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[ITP API] Startup failed:', err);
  process.exit(1);
});
