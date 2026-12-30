import type { KvStore } from "../db/kvStore";

// EulerStream API anahtarı gibi hassas değerler düz metin olarak saklanmaz.
// Electron paketlenmiş uygulamada Windows DPAPI (safeStorage) ile şifrelenir.
// Düz `node`/`tsx` ile geliştirme modunda (Electron bağlamı yokken) safeStorage
// kullanılamaz; bu durumda açıkça işaretlenmiş, geri döndürülebilir bir
// kodlama kullanılır ve bu bir güvenlik sınırı DEĞİLDİR (yalnızca yerel geliştirme içindir).
interface SafeStorageLike {
  isEncryptionAvailable(): boolean;
  encryptString(plain: string): Buffer;
  decryptString(buf: Buffer): string;
}

function tryLoadElectronSafeStorage(): SafeStorageLike | null {
  if (!process.versions.electron) return null;
  try {
    // electron paketi yalnızca Electron process'i içinde çözülebilir.
    const electron = require("electron") as { safeStorage?: SafeStorageLike };
    if (electron.safeStorage && electron.safeStorage.isEncryptionAvailable()) {
      return electron.safeStorage;
    }
  } catch {
    // Electron mevcut değil veya safeStorage desteklenmiyor.
  }
  return null;
}

const DEV_FALLBACK_PREFIX = "devplain:"; // açıkça işaretli, şifrelenmemiş

export class SecretStore {
  private safeStorage: SafeStorageLike | null;

  constructor(private kv: KvStore) {
    this.safeStorage = tryLoadElectronSafeStorage();
  }

  set(key: string, value: string): void {
    if (this.safeStorage) {
      const encrypted = this.safeStorage.encryptString(value).toString("base64");
      this.kv.set(`secret:${key}`, { enc: true, data: encrypted });
    } else {
      this.kv.set(`secret:${key}`, { enc: false, data: DEV_FALLBACK_PREFIX + value });
      console.warn(
        `[secretStore] "${key}" şifrelenmeden kaydedildi (Electron safeStorage yok - geliştirme modu).`
      );
    }
  }

  get(key: string): string | null {
    const row = this.kv.get<{ enc: boolean; data: string }>(`secret:${key}`);
    if (!row) return null;
    if (row.enc) {
      if (!this.safeStorage) {
        console.error(
          `[secretStore] "${key}" şifreli ama bu ortamda (Electron dışı) çözülemiyor.`
        );
        return null;
      }
      try {
        return this.safeStorage.decryptString(Buffer.from(row.data, "base64"));
      } catch {
        return null;
      }
    }
    return row.data.startsWith(DEV_FALLBACK_PREFIX) ? row.data.slice(DEV_FALLBACK_PREFIX.length) : row.data;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }
}
