import { nanoid } from "nanoid";
import { LiveEventSource } from "./eventSource";
import type { DemoTriggerAction, GiftRole } from "@profil-arenasi/shared";

// Demo modun kendi SABİT hediye-rol eşlemesi: gerçek settings.giftMappings'ten
// tamamen bağımsızdır, admin hiçbir şey ayarlamadan demo her zaman çalışsın diye.
export const DEMO_GIFT_ROLE_MAP: Record<number, GiftRole> = {
  1001: "register",
  2001: "vote_left",
  2002: "vote_right",
  3001: "elite",
  4001: "king",
};

interface DemoPersona {
  userId: string;
  username: string;
  nickname: string;
  profilePictureUrl: string;
}

const PERSONA_NAMES = [
  "arena.fan01",
  "neon_kral",
  "mor_isik",
  "sahne_1",
  "yildiz_avcisi",
  "elektrik_mavi",
  "gece.kartali",
  "altin_tac",
  "sampiyon_x",
  "arena_canavari",
  "ritim_ustasi",
  "parlak_yildiz",
  "vs_sevdalisi",
  "jeton_kralicesi",
  "izleyici42",
];

// Demo moddaki profil fotoğrafları yalnızca GÖRSEL YER TUTUCUDUR (pravatar.cc).
// Gerçek TikTok verisi değildir, bu dosyanın ürettiği hiçbir event gerçek yayın
// durumunu etkilemez.
function buildPersonaPool(): DemoPersona[] {
  return PERSONA_NAMES.map((name, i) => ({
    userId: `demo-${i}`,
    username: name,
    nickname: name.replace(/[._]/g, " "),
    profilePictureUrl: `https://i.pravatar.cc/150?u=${name}`,
  }));
}

export class DemoEventSource extends LiveEventSource {
  private personas = buildPersonaPool();
  private personaCursor = 0;
  private viewerInterval: NodeJS.Timeout | null = null;
  private connected = false;

  async connect(_username: string): Promise<void> {
    this.emitConnectionState("connecting", {});
    await new Promise((r) => setTimeout(r, 400));
    this.connected = true;
    this.emitConnectionState("connected", { roomId: "demo-room", viewerCount: 128 });
    this.viewerInterval = setInterval(() => {
      if (!this.connected) return;
      const viewerCount = 90 + Math.floor(Math.random() * 120);
      this.emitConnectionState("connected", { roomId: "demo-room", viewerCount });
    }, 8000);
  }

  disconnect(): void {
    this.connected = false;
    if (this.viewerInterval) clearInterval(this.viewerInterval);
    this.viewerInterval = null;
    this.emitConnectionState("disconnected", {});
  }

  private nextPersona(): DemoPersona {
    const p = this.personas[this.personaCursor % this.personas.length];
    this.personaCursor += 1;
    return p;
  }

  private randomPersona(): DemoPersona {
    return this.personas[Math.floor(Math.random() * this.personas.length)];
  }

  // Admin panelindeki "Demo Tetikleyiciler" butonlarının her biri bu metodu çağırır.
  trigger(action: DemoTriggerAction): void {
    if (!this.connected) return;
    switch (action) {
      case "join":
        this.sendGift(this.nextPersona(), 1001, "Hayran Kulübüne Katıl (DEMO)", 1, 1);
        break;
      case "gift_vote_left":
        this.sendGift(this.randomPersona(), 2001, "Gül (DEMO)", 1, 1 + Math.floor(Math.random() * 5));
        break;
      case "gift_vote_right":
        this.sendGift(this.randomPersona(), 2002, "GG (DEMO)", 1, 1 + Math.floor(Math.random() * 5));
        break;
      case "elite_entry":
        this.sendGift(this.randomPersona(), 3001, "Elit Giriş (DEMO)", 100, 1);
        break;
      case "king_gift":
        this.sendGift(this.randomPersona(), 4001, "Önceki Oyunun Hilesi (DEMO)", 200, 1);
        break;
      case "finish_contest_instantly":
        // Bu aksiyon engine tarafında özel olarak yakalanır (bkz contestEngine), burada no-op.
        break;
    }
  }

  private sendGift(
    persona: DemoPersona,
    giftId: number,
    giftName: string,
    coinValue: number,
    repeatCount: number
  ): void {
    this.emitGift({
      eventId: nanoid(),
      userId: persona.userId,
      username: persona.username,
      nickname: persona.nickname,
      profilePictureUrl: persona.profilePictureUrl,
      giftId,
      giftName,
      coinValue,
      repeatCount,
    });
  }
}
