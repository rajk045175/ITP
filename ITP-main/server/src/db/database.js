import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

let SQL = null;
let rawDb = null;
let wrapper = null;
let txDepth = 0;

function persistToDisk() {
  if (!rawDb || txDepth > 0) return;
  const dbDir = path.dirname(env.dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const binary = rawDb.export();
  const buf = Buffer.from(binary);
  const tempPath = `${env.dbPath}.tmp`;
  fs.writeFileSync(tempPath, buf);
  try {
    fs.renameSync(tempPath, env.dbPath);
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES')) {
      fs.writeFileSync(env.dbPath, buf);
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      } catch {
        // ignore cleanup failure
      }
    } else {
      throw err;
    }
  }
}

function normalizeParams(args) {
  if (args.length === 0) return [];
  if (args.length === 1 && Array.isArray(args[0])) return args[0];
  return args.map((v) => (v === undefined ? null : v));
}

function buildWrapper() {
  return {
    pragma(pragmaStr) {
      rawDb.run(`PRAGMA ${pragmaStr};`);
    },

    exec(sql) {
      rawDb.exec(sql);
      persistToDisk();
    },

    prepare(sql) {
      return {
        get(...args) {
          const stmt = rawDb.prepare(sql);
          try {
            stmt.bind(normalizeParams(args));
            if (stmt.step()) {
              return stmt.getAsObject();
            }
            return undefined;
          } finally {
            stmt.free();
          }
        },

        all(...args) {
          const stmt = rawDb.prepare(sql);
          const rows = [];
          try {
            stmt.bind(normalizeParams(args));
            while (stmt.step()) {
              rows.push(stmt.getAsObject());
            }
            return rows;
          } finally {
            stmt.free();
          }
        },

        run(...args) {
          const stmt = rawDb.prepare(sql);
          try {
            stmt.bind(normalizeParams(args));
            stmt.step();
          } finally {
            stmt.free();
          }
          const changes = rawDb.getRowsModified();
          const idRes = rawDb.exec('SELECT last_insert_rowid() AS id');
          const lastInsertRowid = idRes?.[0]?.values?.[0]?.[0] ?? 0;
          persistToDisk();
          return { changes, lastInsertRowid };
        },
      };
    },

    transaction(fn) {
      return (...args) => {
        const isOuter = txDepth === 0;
        if (isOuter) {
          rawDb.run('BEGIN TRANSACTION;');
        }
        txDepth += 1;
        try {
          const result = fn(...args);
          txDepth -= 1;
          if (isOuter) {
            rawDb.run('COMMIT;');
            persistToDisk();
          }
          return result;
        } catch (err) {
          txDepth -= 1;
          if (isOuter) {
            try {
              rawDb.run('ROLLBACK;');
            } catch {
              // ignore rollback failure
            }
          }
          throw err;
        }
      };
    },

    backup(backupDir = path.join(path.dirname(env.dbPath), 'backups')) {
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const dest = path.join(backupDir, `neopat-backup-${stamp}.db`);
      fs.writeFileSync(dest, Buffer.from(rawDb.export()));
      return dest;
    },
  };
}

/**
 * Initializes the sql.js database asynchronously and loads existing DB file if present.
 */
export async function initDb() {
  if (wrapper) return wrapper;
  SQL = await initSqlJs();

  const dbDir = path.dirname(env.dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(env.dbPath)) {
    const fileBuffer = fs.readFileSync(env.dbPath);
    rawDb = new SQL.Database(fileBuffer);
  } else {
    rawDb = new SQL.Database();
  }

  rawDb.run('PRAGMA foreign_keys = ON;');
  wrapper = buildWrapper();
  return wrapper;
}

export function getDb() {
  if (!wrapper) {
    throw new Error('Database not initialized. Call await initDb() first.');
  }
  return wrapper;
}

export function closeDb() {
  if (rawDb) {
    persistToDisk();
    rawDb.close();
    rawDb = null;
    wrapper = null;
  }
}
