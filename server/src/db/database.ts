import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// better-sqlite3 yerine Node'un yerleşik node:sqlite modülü kullanılıyor:
// Node 24'te bayraksız çalışıyor ve native derleme (node-gyp/MSBuild) gerektirmiyor.
// Electron paketleme aşamasında (bkz. görev #10) Electron'un gömülü Node sürümünün
// bunu desteklediği doğrulanmalı; desteklemiyorsa o aşamada better-sqlite3'e
// (electron-rebuild ile) dönülebilir.
export function openDatabase(dbPath: string): DatabaseSync {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS global_leaderboard (
      username TEXT PRIMARY KEY,
      nickname TEXT NOT NULL,
      profile_picture_url TEXT,
      total_score INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS elite_entries (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      nickname TEXT NOT NULL,
      profile_picture_url TEXT,
      entered_at INTEGER NOT NULL,
      consumed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS processed_gift_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contest_runs (
      id TEXT PRIMARY KEY,
      started_at INTEGER NOT NULL,
      ended_at INTEGER,
      champion_username TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON global_leaderboard (total_score DESC);
    CREATE INDEX IF NOT EXISTS idx_elite_consumed ON elite_entries (consumed);
  `);

  // Eski event dedupe kayıtları zamanla birikir; 24 saatten eskileri periyodik temizle.
  db.exec(`
    DELETE FROM processed_gift_events
    WHERE processed_at < (strftime('%s','now') * 1000 - 86400000);
  `);

  return db;
}
