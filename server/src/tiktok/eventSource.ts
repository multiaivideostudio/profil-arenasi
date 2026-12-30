import { EventEmitter } from "node:events";
import type { TikTokConnectionState } from "@profil-arenasi/shared";

export interface NormalizedGiftEvent {
  eventId: string; // dedupe anahtarı (gerçek bağlantıda msgId, demo'da nanoid)
  userId: string;
  username: string;
  nickname: string;
  profilePictureUrl: string | null;
  giftId: number;
  giftName: string;
  coinValue: number; // hediyenin 1 adedinin gerçek jeton maliyeti
  repeatCount: number; // streak'in kesinleşmiş (final) tekrar sayısı
}

export interface ConnectionStateInfo {
  roomId?: string;
  error?: string;
  viewerCount?: number;
}

export interface LiveEventSourceEvents {
  gift: (event: NormalizedGiftEvent) => void;
  connectionState: (state: TikTokConnectionState, info: ConnectionStateInfo) => void;
}

// Gerçek TikTok bağlantısı ile demo mod simülatörü ortak bu arayüzü uygular.
// Motor (contestEngine) hangisine bağlı olduğunu bilmeden aynı şekilde tüketir.
export abstract class LiveEventSource extends EventEmitter {
  abstract connect(username: string): Promise<void>;
  abstract disconnect(): void;

  protected emitGift(event: NormalizedGiftEvent): void {
    this.emit("gift", event);
  }

  protected emitConnectionState(state: TikTokConnectionState, info: ConnectionStateInfo = {}): void {
    this.emit("connectionState", state, info);
  }
}
