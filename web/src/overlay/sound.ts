import type { AppSettings, ServerEvent } from "@profil-arenasi/shared";

// Ses dosyaları assets/sounds altında beklenir (bkz. server index.ts statik servis).
// Dosya henüz eklenmediyse (geliştirme aşaması) sessizce yutulur, overlay çökmez.
const SOUND_FILES: Partial<Record<ServerEvent["type"], string>> = {
  REGISTRATION_JOINED: "/sounds/join.wav",
  ELITE_ENTRY: "/sounds/elite.wav",
  KING_CHANGED: "/sounds/king.wav",
  GIFT_VOTE: "/sounds/gift.wav",
  MATCH_STARTED: "/sounds/match-start.wav",
  MATCH_WINNER: "/sounds/winner.wav",
  CHAMPION_CROWNED: "/sounds/champion.wav",
};

export function playEventSound(eventType: ServerEvent["type"], settings: AppSettings | null) {
  if (!settings?.soundEnabled) return;
  const src = SOUND_FILES[eventType];
  if (!src) return;
  try {
    const audio = new Audio(src);
    audio.volume = Math.max(0, Math.min(1, settings.soundVolume / 100));
    audio.play().catch(() => {
      /* ses dosyası henüz eklenmemiş olabilir - sessizce geç */
    });
  } catch {
    // yoksay
  }
}
