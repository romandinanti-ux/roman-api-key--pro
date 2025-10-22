// server-side SQLite init
import Database from "better-sqlite3";
import dotenv from "dotenv";
dotenv.config();

const dbPath = process.env.DATABASE_PATH || "./database.sqlite";
const db = new Database(dbPath);

// admins
db.prepare(`
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`).run();

// api_keys
db.prepare(`
CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_by INTEGER,
  key TEXT UNIQUE NOT NULL,
  active INTEGER DEFAULT 1,
  label TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(created_by) REFERENCES admins(id)
);
`).run();

export default db;
