import type { DatabaseSync } from "node:sqlite";

// TikTok event'leri (özellikle hediye streak'leri) ağ sorunlarında veya
// kütüphane yeniden bağlanmalarında tekrar gelebilir. Her event'in benzersiz
// kimliği burada işaretlenir; aynı kimlik ikinci kez görülürse puan TEKRAR eklenmez.
export class DedupeRepo {
  constructor(private db: DatabaseSync) {}

  tryMarkProcessed(eventId: string): boolean {
    try {
      this.db
        .prepare("INSERT INTO processed_gift_events (event_id, processed_at) VALUES (?, ?)")
        .run(eventId, Date.now());
      return true; // ilk kez görüldü, işlenebilir
    } catch {
      return false; // zaten işlenmiş (UNIQUE/PRIMARY KEY çakışması)
    }
  }
}
