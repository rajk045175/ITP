import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb, getDb, closeDb } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

/**
 * Applies any pending SQL migrations in alphabetical order inside transactions.
 */
export async function runMigrations() {
  await initDb();
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const appliedRows = db.prepare('SELECT filename FROM schema_migrations').all();
  const applied = new Set(appliedRows.map((r) => r.filename));

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const insertMigration = db.prepare(
    'INSERT INTO schema_migrations (filename) VALUES (?)'
  );

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    db.pragma('foreign_keys = OFF');
    try {
      const tx = db.transaction(() => {
        db.exec(sql);
        insertMigration.run(file);
      });
      tx();
    } finally {
      db.pragma('foreign_keys = ON');
    }
    console.log(`[DB] Applied migration: ${file}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runMigrations()
    .then(() => {
      console.log('[DB] Migrations complete.');
      closeDb();
    })
    .catch((err) => {
      console.error('[DB] Migration failed:', err);
      process.exit(1);
    });
}
