import { LiveEventSource } from "./eventSource";
import type { GiftCatalogItem } from "@profil-arenasi/shared";

// --------------------------------------------------------------------------
// GERÇEK TIKTOK LIVE BAĞLANTISI - DÜRÜST UYARI
// --------------------------------------------------------------------------
// Bu dosya resmi olmayan "tiktok-live-connector" (zerodytrash/EulerStream) kütüphanesini
// kullanır. TikTok'un bunu her an kırabileceği, kütüphanenin alan adlarının
// (field) değişebileceği ve bazı yayınlarda profil fotoğrafı/kullanıcı adı
// bilgisinin boş gelebileceği BİLİNEN bir risktir. Aşağıdaki alan isimleri
// kütüphanenin v2 dokümantasyonuna göre yazıldı ancak ilk gerçek canlı yayın
// bağlantısında doğrulanmalı. Beklenmeyen bir alan bulunamazsa uygulama
// ÇÖKMEZ; eksik bilgi (örn. profil fotoğrafı null) ile devam eder ve durum
// admin panelindeki hata/log alanına yazılır.
// --------------------------------------------------------------------------

type AnyEvent = Record<string, any>;

function extractUser(event: AnyEvent): { userId: string; username: string; nickname: string; profilePictureUrl: string | null } {
  const user = event.user ?? event.sender ?? {};
  const userId = String(user.userId ?? user.id ?? user.uid ?? "unknown");
  const username = user.uniqueId ?? user.displayId ?? user.username ?? "unknown";
  const nickname = user.nickname ?? username;
  const profilePictureUrl =
    user.profilePictureUrls?.[0] ??
    user.profilePicture?.urls?.[0] ??
    user.avatarThumb?.urlListList?.[0] ??
    user.avatarThumb?.urlList?.[0] ??
    null;
  return { userId, username, nickname, profilePictureUrl };
}

function extractGift(event: AnyEvent): { giftId: number; giftName: string; coinValue: number; repeatCount: number; repeatEnd: boolean } {
  const extended = event.extendedGiftInfo ?? event.giftDetails ?? {};
  const giftId = Number(event.giftId ?? event.gift?.id ?? extended.id ?? 0);
  const giftName = extended.name ?? event.gift?.name ?? `Hediye #${giftId}`;
  const coinValue = Number(extended.diamondCount ?? event.diamondCount ?? event.gift?.diamondCount ?? 0);
  const repeatCount = Number(event.repeatCount ?? event.common?.repeatCount ?? 1);
  // giftType 1 = streak'lenebilir hediye; bu tür hediyelerde yalnızca repeatEnd=true
  // olan event finaldir. Diğer türlerde (veya alan bulunamazsa) tek event finaldir.
  const giftType = Number(event.giftType ?? event.gift?.type ?? event.gift?.giftType ?? 0);
  const rawRepeatEnd = event.repeatEnd ?? event.common?.repeatEnd;
  const repeatEnd = giftType === 1 ? rawRepeatEnd === true : rawRepeatEnd !== false;
  return { giftId, giftName, coinValue, repeatCount, repeatEnd };
}

export class TikTokEventSource extends LiveEventSource {
  private connection: any = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempt = 0;
  private manuallyDisconnected = false;
  private lastUsername: string | null = null;
  private debugLogCount = 0;

  constructor(private getApiKey: () => string | null) {
    super();
  }

  async connect(username: string): Promise<void> {
    this.manuallyDisconnected = false;
    this.lastUsername = username;
    this.emitConnectionState("connecting", {});

    const apiKey = this.getApiKey();
    if (!apiKey) {
      this.emitConnectionState("error", {
        error: "EulerStream API anahtarı tanımlı değil. Admin panelinden gerçek bir anahtar girilmeli (eulerstream.com).",
      });
      return;
    }

    try {
      // Dinamik import: paket yalnızca gerçek bağlantı denendiğinde yüklenir,
      // demo modda veya testlerde hiç dokunulmaz.
      const mod: any = await import("tiktok-live-connector");
      const { TikTokLiveConnection, WebcastEvent } = mod;

      this.connection = new TikTokLiveConnection(username, {
        apiKey,
        enableExtendedGiftInfo: true,
      });

      this.connection.on(WebcastEvent.GIFT, (event: AnyEvent) => {
        try {
          this.handleGift(event);
        } catch (err) {
          console.error("[tiktokSource] gift event işlenemedi:", err);
        }
      });

      this.connection.on(WebcastEvent.DISCONNECTED, () => {
        if (this.manuallyDisconnected) return;
        this.emitConnectionState("reconnecting", {});
        this.scheduleReconnect();
      });

      this.connection.on(WebcastEvent.ERROR, (err: unknown) => {
        this.emitConnectionState("error", { error: describeError(err) });
      });

      const state = await this.connection.connect();
      this.reconnectAttempt = 0;
      this.emitConnectionState("connected", {
        roomId: state?.roomId ? String(state.roomId) : undefined,
      });
    } catch (err) {
      this.emitConnectionState("error", { error: describeError(err) });
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    this.manuallyDisconnected = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    try {
      this.connection?.disconnect?.();
    } catch {
      // yoksay
    }
    this.connection = null;
    this.emitConnectionState("disconnected", {});
  }

  private scheduleReconnect(): void {
    if (this.manuallyDisconnected || !this.lastUsername) return;
    this.reconnectAttempt += 1;
    const delayMs = Math.min(30000, 3000 * 2 ** (this.reconnectAttempt - 1));
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      if (this.manuallyDisconnected || !this.lastUsername) return;
      this.connect(this.lastUsername).catch(() => {
        /* connect() zaten error durumunu yayınlıyor */
      });
    }, delayMs);
  }

  private handleGift(event: AnyEvent): void {
    // Geçici tanı kaydı: gerçek yayındaki ilk hediyelerin ham alan adlarını
    // doğrulamak için (bkz. fetchGiftCatalog'daki snake_case sürprizi). Bulgular
    // netleşince bu log kaldırılabilir.
    if (this.debugLogCount < 5) {
      this.debugLogCount++;
      console.log("[tiktokSource] HAM HEDİYE EVENTİ:", JSON.stringify(event).slice(0, 2000));
    }
    const gift = extractGift(event);
    if (!gift.repeatEnd) return; // streak devam ediyor, henüz finalleşmedi
    const user = extractUser(event);
    this.emitGift({
      eventId: String(event.common?.msgId ?? event.msgId ?? `${user.userId}-${gift.giftId}-${Date.now()}`),
      ...user,
      ...gift,
    });
  }

  // Admin panelinin hediye eşleme ekranı için gerçek kataloğu çeker.
  async fetchGiftCatalog(username: string): Promise<GiftCatalogItem[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) throw new Error("EulerStream API anahtarı tanımlı değil.");
    const mod: any = await import("tiktok-live-connector");
    const { TikTokLiveConnection } = mod;
    const temp = new TikTokLiveConnection(username, { apiKey });
    const gifts: AnyEvent[] = await temp.fetchAvailableGifts();
    return gifts.map((g) => ({
      giftId: Number(g.id ?? g.giftId),
      giftName: String(g.name ?? g.giftName ?? `Hediye #${g.id}`),
      // Gerçek kütüphane yanıtı snake_case (diamond_count) kullanıyor - 2026-12-30'da
      // hakansng1 hesabına karşı canlı doğrulandı. camelCase varyantları da yedek olarak tutuluyor.
      coinValue: Number(g.diamond_count ?? g.diamondCount ?? g.coinValue ?? 0),
      imageUrl: g.image?.url_list?.[0] ?? g.image?.urlList?.[0] ?? g.imageUrl ?? undefined,
    }));
  }
}

function describeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}
