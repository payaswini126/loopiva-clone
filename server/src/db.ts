import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncT } from 'node:sqlite';

// Loaded via require so bundlers keep the `node:` prefix of this builtin.
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');

let db: DatabaseSyncT | null = null;

/** Node's built-in SQLite in /tmp (writable on Vercel). Each visitor (one learner) gets a seeded profile on first use. */
export function getDb(): DatabaseSyncT {
  if (db) return db;
  db = new DatabaseSync(process.env.SQLITE_FILE || '/tmp/hooklet.db');
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS learners (ws TEXT PRIMARY KEY, name TEXT NOT NULL, level TEXT, goal TEXT, minutes INTEGER, reminder TEXT, onboarded INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS progress (ws TEXT NOT NULL, lesson_id TEXT NOT NULL, step INTEGER NOT NULL, done_on TEXT NOT NULL, PRIMARY KEY (ws, lesson_id, step));
    CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, ws TEXT NOT NULL, name TEXT NOT NULL, pattern_slug TEXT, rows INTEGER NOT NULL DEFAULT 0,
      stitches INTEGER NOT NULL DEFAULT 0, target_rows INTEGER, notes TEXT NOT NULL DEFAULT '', color TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, finished_at TEXT);
    CREATE INDEX IF NOT EXISTS projects_ws ON projects(ws);
    CREATE TABLE IF NOT EXISTS saved (ws TEXT NOT NULL, pattern_slug TEXT NOT NULL, PRIMARY KEY (ws, pattern_slug));
    CREATE TABLE IF NOT EXISTS fix_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ws TEXT NOT NULL, fix_id TEXT NOT NULL, query TEXT, at TEXT NOT NULL);
  `);
  return db;
}
