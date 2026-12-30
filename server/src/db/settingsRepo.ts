import type { AppSettings, GiftRole } from "@profil-arenasi/shared";
import type { KvStore } from "./kvStore";

const SETTINGS_KEY = "app_settings";

const DEFAULT_ROLES: GiftRole[] = ["register", "vote_left", "vote_right", "elite", "king"];

// Hediye eşlemeleri kasıtlı olarak BOŞ başlar: hangi gerçek TikTok hediyesinin
// hangi role (kayıt/oy/elit/kral) karşılık geldiğini admin paneli, uygulamanın
// çektiği gerçek hediye kataloğundan seçerek belirler. Koda sabit isim/coin
// değeri gömülmez (bkz. proje talimatı madde 5).
export function defaultSettings(): AppSettings {
  return {
    registrationDurationSec: 20 * 60,
    voteDurationSec: 15,
    normalCapacity: 10,
    eliteCapacity: 0, // 0 = sınırsız
    tieRule: "sudden_death_gift",
    duplicateEliteBehavior: "allow_multiple",
    giftMappings: DEFAULT_ROLES.map((role) => ({
      role,
      giftId: null,
      giftName: null,
      coinValue: null,
      imageUrl: null,
      pointsPerUnit: 1,
    })),
    soundEnabled: true,
    soundVolume: 80,
    demoMode: true, // ilk açılışta güvenli varsayılan: demo mod
  };
}

export class SettingsRepo {
  constructor(private kv: KvStore) {}

  load(): AppSettings {
    const saved = this.kv.get<Partial<AppSettings>>(SETTINGS_KEY);
    if (!saved) return defaultSettings();
    // Eksik alanları varsayılanla doldur (şema zamanla genişleyebilir).
    return { ...defaultSettings(), ...saved };
  }

  save(settings: AppSettings): void {
    this.kv.set(SETTINGS_KEY, settings);
  }
}
