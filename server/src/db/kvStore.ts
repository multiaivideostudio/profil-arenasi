import type { DatabaseSync } from "node:sqlite";

export class KvStore {
  constructor(private db: DatabaseSync) {}

  get<T>(key: string): T | null {
    const row = this.db.prepare("SELECT value FROM kv_store WHERE key = ?").get(key) as
      | { value: string }
      | undefined;
    if (!row) return null;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return null;
    }
  }

  set(key: string, value: unknown): void {
    const json = JSON.stringify(value);
    this.db
      .prepare(
        `INSERT INTO kv_store (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run(key, json);
  }
}
