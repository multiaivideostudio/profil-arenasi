import type { DatabaseSync } from "node:sqlite";
import type { GlobalLeaderboardEntry } from "@profil-arenasi/shared";

export class LeaderboardRepo {
  constructor(private db: DatabaseSync) {}

  addScore(username: string, nickname: string, profilePictureUrl: string | null, amount: number): void {
    this.db
      .prepare(
        `INSERT INTO global_leaderboard (username, nickname, profile_picture_url, total_score, updated_at)
         VALUES (@username, @nickname, @profilePictureUrl, @amount, @now)
         ON CONFLICT(username) DO UPDATE SET
           nickname = excluded.nickname,
           profile_picture_url = excluded.profile_picture_url,
           total_score = total_score + @amount,
           updated_at = @now`
      )
      .run({ username, nickname, profilePictureUrl, amount, now: Date.now() });
  }

  getTop(limit = 50): GlobalLeaderboardEntry[] {
    const rows = this.db
      .prepare(
        `SELECT username, nickname, profile_picture_url as profilePictureUrl, total_score as totalScore
         FROM global_leaderboard
         ORDER BY total_score DESC, updated_at ASC
         LIMIT ?`
      )
      .all(limit) as unknown as GlobalLeaderboardEntry[];
    return rows;
  }

  reset(): void {
    this.db.prepare("DELETE FROM global_leaderboard").run();
  }
}
