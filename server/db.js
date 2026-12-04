// Opens the SQLite file (server/data.db) and makes sure every table exists.
// Used by both the API server and the seed script.
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'data.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id               TEXT PRIMARY KEY,
      user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sport            TEXT NOT NULL CHECK (sport IN ('run', 'ride')),
      title            TEXT NOT NULL,
      distance_km      REAL NOT NULL,
      duration_seconds INTEGER NOT NULL,
      activity_date    TEXT NOT NULL,
      created_at       TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kudos (
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      activity_id TEXT NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
      created_at  TEXT NOT NULL,
      PRIMARY KEY (user_id, activity_id)
    );

    CREATE INDEX IF NOT EXISTS idx_activities_feed ON activities (activity_date DESC, created_at DESC);
  `);
}

// ISO 8601 UTC timestamp without milliseconds, e.g. "2026-11-28T07:42:10Z".
function nowIso(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

module.exports = { db, createSchema, nowIso };
