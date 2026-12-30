import type { DatabaseSync } from "node:sqlite";
import { nanoid } from "nanoid";

export interface EliteEntryRow {
  id: string;
  username: string;
  nickname: string;
  profile_picture_url: string | null;
  entered_at: number;
  consumed: number;
}

export class EliteRepo {
  constructor(private db: DatabaseSync) {}

  add(username: string, nickname: string, profilePictureUrl: string | null): EliteEntryRow {
    const row: EliteEntryRow = {
      id: nanoid(),
      username,
      nickname,
      profile_picture_url: profilePictureUrl,
      entered_at: Date.now(),
      consumed: 0,
    };
    this.db
      .prepare(
        `INSERT INTO elite_entries (id, username, nickname, profile_picture_url, entered_at, consumed)
         VALUES (@id, @username, @nickname, @profile_picture_url, @entered_at, @consumed)`
      )
      .run(row as any);
    return row;
  }

  hasPendingEntry(username: string): boolean {
    const row = this.db
      .prepare("SELECT 1 FROM elite_entries WHERE username = ? AND consumed = 0 LIMIT 1")
      .get(username);
    return !!row;
  }

  listPending(): EliteEntryRow[] {
    return this.db
      .prepare("SELECT * FROM elite_entries WHERE consumed = 0 ORDER BY entered_at ASC")
      .all() as unknown as EliteEntryRow[];
  }

  listAll(limit = 100): EliteEntryRow[] {
    return this.db
      .prepare("SELECT * FROM elite_entries ORDER BY entered_at DESC LIMIT ?")
      .all(limit) as unknown as EliteEntryRow[];
  }

  markConsumed(ids: string[]): void {
    if (ids.length === 0) return;
    const placeholders = ids.map(() => "?").join(",");
    this.db.prepare(`UPDATE elite_entries SET consumed = 1 WHERE id IN (${placeholders})`).run(...ids);
  }

  removeDuplicatesKeepingLatest(username: string): void {
    this.db
      .prepare(
        `DELETE FROM elite_entries
         WHERE username = ? AND consumed = 0 AND id NOT IN (
           SELECT id FROM elite_entries WHERE username = ? AND consumed = 0 ORDER BY entered_at DESC LIMIT 1
         )`
      )
      .run(username, username);
  }
}
