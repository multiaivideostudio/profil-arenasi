// PROFİL ARENASI - sunucu ve istemci (overlay/admin) arasında paylaşılan tip sözleşmesi.
// Bu dosya tek doğruluk kaynağıdır: state şekli değişirse önce burası güncellenir.

export type TieRule = "sudden_death_gift" | "random" | "left_wins" | "right_wins";

export type DuplicateEliteBehavior = "allow_multiple" | "ignore_duplicate" | "replace_previous";

export interface GiftCatalogItem {
  giftId: number;
  giftName: string;
  coinValue: number;
  imageUrl?: string;
}

export type GiftRole = "register" | "vote_left" | "vote_right" | "elite" | "king";

export interface GiftMapping {
  role: GiftRole;
  giftId: number | null;
  giftName: string | null;
  coinValue: number | null; // TikTok kataloğundaki gerçek jeton (coin) maliyeti - bilgi amaçlı
  imageUrl: string | null; // TikTok kataloğundaki gerçek hediye görseli - overlay'de gösterilir
  pointsPerUnit: number; // bu hediyenin 1 adedi kaç oy/puan verir - admin tarafından ayarlanır (vote_left/vote_right için anlamlı)
}

export interface AppSettings {
  registrationDurationSec: number; // varsayılan 1200 (20 dk)
  voteDurationSec: number; // varsayılan 15
  normalCapacity: number; // varsayılan 10
  eliteCapacity: number; // null = sınırsız
  tieRule: TieRule;
  duplicateEliteBehavior: DuplicateEliteBehavior;
  giftMappings: GiftMapping[];
  soundEnabled: boolean;
  soundVolume: number; // 0-100
  demoMode: boolean;
}

export interface Contestant {
  id: string;
  tiktokUserId: string;
  username: string;
  nickname: string;
  profilePictureUrl: string | null;
  isElite: boolean;
  joinedAt: number;
  eliminated: boolean;
  eliminatedRound: number | null;
}

export type MatchStatus = "pending" | "voting" | "finished";

export interface Match {
  id: string;
  round: number;
  matchIndexInRound: number;
  leftContestantId: string | null;
  rightContestantId: string | null;
  leftScore: number;
  rightScore: number;
  status: MatchStatus;
  winnerContestantId: string | null;
  votingEndsAt: number | null;
  wasTie: boolean;
}

export type ContestPhase =
  | "idle"
  | "registration"
  | "ready_to_start"
  | "match_intro"
  | "voting"
  | "match_result"
  | "champion"
  | "stopped";

export interface PreviousKingState {
  username: string | null;
  nickname: string | null;
  profilePictureUrl: string | null;
  source: "gift" | "champion" | "manual" | null;
  setAt: number | null;
}

export interface GlobalLeaderboardEntry {
  username: string;
  nickname: string;
  profilePictureUrl: string | null;
  totalScore: number;
}

export type TikTokConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error";

export interface TikTokConnectionStatus {
  state: TikTokConnectionState;
  username: string | null;
  roomId: string | null;
  isDemoMode: boolean;
  lastError: string | null;
  lastConnectedAt: number | null;
  viewerCount: number | null;
}

export interface ContestState {
  phase: ContestPhase;
  registrationEndsAt: number | null;
  contestants: Contestant[];
  eliteQueue: Contestant[];
  bracket: Match[];
  currentMatchId: string | null;
  round: number;
  totalRounds: number;
  championId: string | null;
}

export interface RecentGiftEntry {
  id: string;
  username: string;
  nickname: string;
  profilePictureUrl: string | null;
  giftName: string;
  amount: number;
  role: GiftRole | null;
  receivedAt: number;
}

export interface FullAppState {
  contest: ContestState;
  globalLeaderboard: GlobalLeaderboardEntry[];
  recentGifts: RecentGiftEntry[];
  previousKing: PreviousKingState;
  settings: AppSettings;
  tiktokStatus: TikTokConnectionStatus;
  serverTimeMs: number;
}

// ---- Gerçek zamanlı olay bildirimleri (animasyon tetikleri) ----
// Bunlar state snapshot'ının ÜZERİNE binen, overlay'in tek-seferlik animasyon
// oynatması için gönderilen olaylardır. State'in kendisi WS_STATE ile gider.

export type ServerEvent =
  | { type: "REGISTRATION_JOINED"; contestant: Contestant }
  | { type: "ELITE_ENTRY"; contestant: Contestant }
  | { type: "KING_CHANGED"; king: PreviousKingState }
  | { type: "GIFT_VOTE"; matchId: string; side: "left" | "right"; username: string; giftName: string; amount: number }
  | { type: "MATCH_STARTED"; matchId: string }
  | { type: "MATCH_WINNER"; matchId: string; winnerContestantId: string; wasTie: boolean }
  | { type: "CHAMPION_CROWNED"; contestantId: string }
  | { type: "CONTEST_RESET" };

// ---- WebSocket zarfı ----

export type ServerToClientMessage =
  | { kind: "STATE"; payload: FullAppState }
  | { kind: "EVENT"; payload: ServerEvent };

export type AdminCommand =
  | { kind: "START_CONTEST" }
  | { kind: "STOP_CONTEST" }
  | { kind: "RESTART_CONTEST" }
  | { kind: "ADD_MANUAL_CONTESTANT"; username: string; nickname?: string }
  | { kind: "REMOVE_CONTESTANT"; contestantId: string }
  | { kind: "RESET_GLOBAL_LEADERBOARD" }
  | { kind: "SET_PREVIOUS_KING_MANUAL"; username: string; nickname?: string }
  | { kind: "UPDATE_SETTINGS"; settings: Partial<AppSettings> }
  | { kind: "SET_TIKTOK_USERNAME"; username: string }
  | { kind: "CONNECT_TIKTOK" }
  | { kind: "DISCONNECT_TIKTOK" }
  | { kind: "SET_DEMO_MODE"; enabled: boolean }
  | { kind: "DEMO_TRIGGER"; action: DemoTriggerAction };

export type DemoTriggerAction =
  | "join"
  | "gift_vote_left"
  | "gift_vote_right"
  | "elite_entry"
  | "king_gift"
  | "finish_contest_instantly";

export interface ClientToServerMessage {
  kind: "ADMIN_COMMAND";
  payload: AdminCommand;
}
