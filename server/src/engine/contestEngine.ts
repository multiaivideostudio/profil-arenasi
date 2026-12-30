import { nanoid } from "nanoid";
import type {
  AdminCommand,
  AppSettings,
  Contestant,
  ContestState,
  FullAppState,
  GiftMapping,
  GlobalLeaderboardEntry,
  Match,
  PreviousKingState,
  RecentGiftEntry,
  ServerEvent,
  TikTokConnectionState,
  TikTokConnectionStatus,
} from "@profil-arenasi/shared";
import type { KvStore } from "../db/kvStore";
import type { SettingsRepo } from "../db/settingsRepo";
import type { LeaderboardRepo } from "../db/leaderboardRepo";
import type { EliteRepo } from "../db/eliteRepo";
import type { DedupeRepo } from "../db/dedupeRepo";
import type { WsHub } from "../ws/hub";
import { LiveEventSource, type NormalizedGiftEvent, type ConnectionStateInfo } from "../tiktok/eventSource";
import { DemoEventSource, DEMO_GIFT_ROLE_MAP } from "../tiktok/demoSource";

const PREVIOUS_KING_KV_KEY = "previous_king";
const TIKTOK_USERNAME_KV_KEY = "tiktok_username";

const EMPTY_KING: PreviousKingState = {
  username: null,
  nickname: null,
  profilePictureUrl: null,
  source: null,
  setAt: null,
};

type RealSourceFactory = () => LiveEventSource;

export class ContestEngine {
  private settings: AppSettings;
  private contest: ContestState = this.blankContest();
  private previousKing: PreviousKingState;
  private tiktokStatus: TikTokConnectionStatus = {
    state: "disconnected",
    username: null,
    roomId: null,
    isDemoMode: true,
    lastError: null,
    lastConnectedAt: null,
    viewerCount: null,
  };

  private activeSource: LiveEventSource | null = null;
  private recentGifts: RecentGiftEntry[] = [];
  private ladderOrder: Contestant[] = [];
  private challengerPointer = 2;
  private suddenDeathTried = new Set<string>();

  private registrationTimer: NodeJS.Timeout | null = null;
  private phaseTimer: NodeJS.Timeout | null = null;
  private voteTimer: NodeJS.Timeout | null = null;
  private emptyRegistrationRetryTimer: NodeJS.Timeout | null = null;

  constructor(
    private kv: KvStore,
    private settingsRepo: SettingsRepo,
    private leaderboardRepo: LeaderboardRepo,
    private eliteRepo: EliteRepo,
    private dedupeRepo: DedupeRepo,
    private hub: WsHub,
    private makeRealSource: RealSourceFactory
  ) {
    this.settings = settingsRepo.load();
    this.previousKing = this.kv.get<PreviousKingState>(PREVIOUS_KING_KV_KEY) ?? EMPTY_KING;
    this.tiktokStatus.isDemoMode = this.settings.demoMode;
  }

  // ---------------------------------------------------------------------
  // Başlangıç
  // ---------------------------------------------------------------------

  async bootstrap(): Promise<void> {
    // Önceki çalışmadan kalan bekleyen elit kayıtlarını state'e yansıt (sadece görüntü amaçlı).
    this.contest.eliteQueue = this.pendingEliteAsContestants();
    if (this.settings.demoMode) {
      await this.connectSource("demo-mode");
    }
    this.broadcastState();
  }

  getFullState(): FullAppState {
    return {
      contest: this.contest,
      globalLeaderboard: this.leaderboardRepo.getTop(50),
      recentGifts: this.recentGifts,
      previousKing: this.previousKing,
      settings: this.settings,
      tiktokStatus: this.tiktokStatus,
      serverTimeMs: Date.now(),
    };
  }

  // ---------------------------------------------------------------------
  // Admin komutları
  // ---------------------------------------------------------------------

  async handleAdminCommand(cmd: AdminCommand): Promise<void> {
    switch (cmd.kind) {
      case "START_CONTEST":
        if (this.contest.phase === "registration") {
          this.finalizeRegistration();
        } else if (["idle", "stopped", "champion"].includes(this.contest.phase)) {
          this.openRegistration();
        }
        break;

      case "STOP_CONTEST":
        this.clearAllTimers();
        this.contest.phase = "stopped";
        this.broadcastState();
        break;

      case "RESTART_CONTEST":
        this.clearAllTimers();
        this.contest = this.blankContest();
        this.contest.eliteQueue = this.pendingEliteAsContestants();
        this.emitEvent({ type: "CONTEST_RESET" });
        this.openRegistration();
        break;

      case "ADD_MANUAL_CONTESTANT":
        this.tryRegisterContestant(
          { userId: `manual-${nanoid(6)}`, username: cmd.username, nickname: cmd.nickname ?? cmd.username, profilePictureUrl: null },
          false
        );
        break;

      case "REMOVE_CONTESTANT":
        if (this.contest.phase === "registration") {
          this.contest.contestants = this.contest.contestants.filter((c) => c.id !== cmd.contestantId);
          this.broadcastState();
        }
        break;

      case "RESET_GLOBAL_LEADERBOARD":
        this.leaderboardRepo.reset();
        this.broadcastState();
        break;

      case "SET_PREVIOUS_KING_MANUAL":
        this.setPreviousKing(
          { username: cmd.username, nickname: cmd.nickname ?? cmd.username, profilePictureUrl: null },
          "manual"
        );
        break;

      case "UPDATE_SETTINGS":
        this.settings = { ...this.settings, ...cmd.settings };
        this.settingsRepo.save(this.settings);
        this.tiktokStatus.isDemoMode = this.settings.demoMode;
        this.broadcastState();
        break;

      case "SET_TIKTOK_USERNAME":
        this.kv.set(TIKTOK_USERNAME_KV_KEY, cmd.username);
        break;

      case "CONNECT_TIKTOK": {
        const username = this.kv.get<string>(TIKTOK_USERNAME_KV_KEY);
        await this.connectSource(this.settings.demoMode ? "demo-mode" : username ?? "");
        break;
      }

      case "DISCONNECT_TIKTOK":
        this.activeSource?.disconnect();
        this.activeSource = null;
        break;

      case "SET_DEMO_MODE": {
        this.settings.demoMode = cmd.enabled;
        this.settingsRepo.save(this.settings);
        this.tiktokStatus.isDemoMode = cmd.enabled;
        this.activeSource?.disconnect();
        this.activeSource = null;
        if (cmd.enabled) {
          await this.connectSource("demo-mode");
        } else {
          this.tiktokStatus.state = "disconnected";
          this.broadcastState();
        }
        break;
      }

      case "DEMO_TRIGGER":
        if (this.activeSource instanceof DemoEventSource) {
          if (cmd.action === "finish_contest_instantly") {
            this.debugFinishInstantly();
          } else {
            this.activeSource.trigger(cmd.action);
          }
        }
        break;
    }
  }

  // ---------------------------------------------------------------------
  // Bağlantı yönetimi (demo veya gerçek TikTok kaynağı)
  // ---------------------------------------------------------------------

  private async connectSource(username: string): Promise<void> {
    this.activeSource?.disconnect();
    const source = this.settings.demoMode ? new DemoEventSource() : this.makeRealSource();
    this.activeSource = source;

    source.on("gift", (event) => this.onGift(event));
    source.on("connectionState", (state: TikTokConnectionState, info: ConnectionStateInfo) => {
      this.tiktokStatus = {
        ...this.tiktokStatus,
        state,
        username,
        roomId: info.roomId ?? this.tiktokStatus.roomId,
        lastError: info.error ?? (state === "connected" ? null : this.tiktokStatus.lastError),
        lastConnectedAt: state === "connected" ? Date.now() : this.tiktokStatus.lastConnectedAt,
        viewerCount: info.viewerCount ?? this.tiktokStatus.viewerCount,
      };
      this.broadcastState();

      if (state === "connected" && this.contest.phase === "idle") {
        this.openRegistration();
      }
    });

    await source.connect(username);
  }

  // ---------------------------------------------------------------------
  // Hediye işleme (tek giriş noktası - demo ve gerçek kaynak ortak kullanır)
  // ---------------------------------------------------------------------

  private onGift(event: NormalizedGiftEvent): void {
    if (!this.dedupeRepo.tryMarkProcessed(event.eventId)) return; // zaten işlenmiş

    const totalCoins = event.coinValue * Math.max(1, event.repeatCount);
    // Global sıralama: HER hediye (rol eşlemesi olsun olmasın) gerçek jeton
    // değeriyle sayılır - bu, yarışmadan tamamen bağımsız genel cömertlik sıralamasıdır.
    if (totalCoins > 0) {
      this.leaderboardRepo.addScore(event.username, event.nickname, event.profilePictureUrl, totalCoins);
    }

    const mapping = this.settings.demoMode
      ? this.resolveDemoMapping(event)
      : this.settings.giftMappings.find((m) => m.giftId !== null && m.giftId === event.giftId);

    this.recentGifts.unshift({
      id: event.eventId,
      username: event.username,
      nickname: event.nickname,
      profilePictureUrl: event.profilePictureUrl,
      giftName: event.giftName,
      amount: Math.max(1, event.repeatCount),
      role: mapping?.role ?? null,
      receivedAt: Date.now(),
    });
    if (this.recentGifts.length > 6) this.recentGifts.length = 6;

    if (!mapping) {
      this.broadcastState();
      return;
    }

    switch (mapping.role) {
      case "register":
        this.tryRegisterContestant(event, false);
        break;
      case "elite":
        this.handleEliteEntry(event);
        break;
      case "king":
        this.setPreviousKing(event, "gift");
        break;
      case "vote_left":
        this.handleVote("left", event, mapping.pointsPerUnit);
        break;
      case "vote_right":
        this.handleVote("right", event, mapping.pointsPerUnit);
        break;
    }

    this.broadcastState();
  }

  private resolveDemoMapping(event: NormalizedGiftEvent): GiftMapping | undefined {
    const role = DEMO_GIFT_ROLE_MAP[event.giftId];
    if (!role) return undefined;
    return {
      role,
      giftId: event.giftId,
      giftName: event.giftName,
      coinValue: event.coinValue,
      imageUrl: null,
      pointsPerUnit: 1,
    };
  }

  // ---------------------------------------------------------------------
  // Kayıt (registration) akışı
  // ---------------------------------------------------------------------

  private openRegistration(): void {
    this.clearAllTimers();
    const consumedElites = this.consumePendingElites();
    this.contest = {
      phase: "registration",
      registrationEndsAt: Date.now() + this.settings.registrationDurationSec * 1000,
      contestants: consumedElites,
      eliteQueue: [],
      bracket: [],
      currentMatchId: null,
      round: 0,
      totalRounds: 0,
      championId: null,
    };
    this.ladderOrder = [];
    this.challengerPointer = 2;
    this.suddenDeathTried.clear();

    this.registrationTimer = setTimeout(() => this.finalizeRegistration(), this.settings.registrationDurationSec * 1000);
    this.broadcastState();
  }

  private consumePendingElites(): Contestant[] {
    const pending = this.eliteRepo.listPending();
    const capacity = this.settings.eliteCapacity > 0 ? this.settings.eliteCapacity : Infinity;
    const toConsume = pending.slice(0, capacity);
    this.eliteRepo.markConsumed(toConsume.map((e) => e.id));
    return toConsume.map((e) => this.rowToContestant(e.username, e.nickname, e.profile_picture_url, true, e.entered_at));
  }

  private pendingEliteAsContestants(): Contestant[] {
    return this.eliteRepo
      .listPending()
      .map((e) => this.rowToContestant(e.username, e.nickname, e.profile_picture_url, true, e.entered_at));
  }

  private rowToContestant(
    username: string,
    nickname: string,
    profilePictureUrl: string | null,
    isElite: boolean,
    joinedAt: number
  ): Contestant {
    return {
      id: nanoid(),
      tiktokUserId: username,
      username,
      nickname,
      profilePictureUrl,
      isElite,
      joinedAt,
      eliminated: false,
      eliminatedRound: null,
    };
  }

  private tryRegisterContestant(
    source: { userId: string; username: string; nickname: string; profilePictureUrl: string | null },
    isElite: boolean
  ): void {
    if (this.contest.phase !== "registration") return;
    const already = this.contest.contestants.some((c) => c.username === source.username);
    if (already) return;

    const normalCount = this.contest.contestants.filter((c) => !c.isElite).length;
    if (!isElite && normalCount >= this.settings.normalCapacity) return;

    const contestant = this.rowToContestant(
      source.username,
      source.nickname,
      source.profilePictureUrl,
      isElite,
      Date.now()
    );
    this.contest.contestants.push(contestant);
    this.emitEvent({ type: "REGISTRATION_JOINED", contestant });

    const newNormalCount = this.contest.contestants.filter((c) => !c.isElite).length;
    if (!isElite && newNormalCount >= this.settings.normalCapacity) {
      this.finalizeRegistration();
    } else {
      this.broadcastState();
    }
  }

  private handleEliteEntry(event: NormalizedGiftEvent): void {
    if (this.contest.phase === "registration") {
      const alreadyIn = this.contest.contestants.some((c) => c.username === event.username);
      if (alreadyIn) return;
      const eliteCount = this.contest.contestants.filter((c) => c.isElite).length;
      if (this.settings.eliteCapacity > 0 && eliteCount >= this.settings.eliteCapacity) return;
      this.tryRegisterContestant(event, true);
      const contestant = this.contest.contestants.find((c) => c.username === event.username);
      if (contestant) this.emitEvent({ type: "ELITE_ENTRY", contestant });
      return;
    }

    // Yarışma devam ediyor veya henüz başlamadı: bir sonraki kayıt döngüsüne kadar kuyrukta tut.
    const hasPending = this.eliteRepo.hasPendingEntry(event.username);
    if (hasPending) {
      if (this.settings.duplicateEliteBehavior === "ignore_duplicate") return;
      if (this.settings.duplicateEliteBehavior === "replace_previous") {
        this.eliteRepo.removeDuplicatesKeepingLatest(event.username);
      }
      // "allow_multiple" -> yeni kayıt eklenir, geçmişte birden fazla satır kalabilir.
    }
    const row = this.eliteRepo.add(event.username, event.nickname, event.profilePictureUrl);
    const contestant = this.rowToContestant(row.username, row.nickname, row.profile_picture_url, true, row.entered_at);
    this.contest.eliteQueue = this.pendingEliteAsContestants();
    this.emitEvent({ type: "ELITE_ENTRY", contestant });
  }

  private finalizeRegistration(): void {
    if (this.registrationTimer) clearTimeout(this.registrationTimer);
    this.registrationTimer = null;

    const N = this.contest.contestants.length;
    if (N === 0) {
      this.contest.phase = "idle";
      this.broadcastState();
      this.emptyRegistrationRetryTimer = setTimeout(() => this.openRegistration(), 30_000);
      return;
    }

    this.ladderOrder = [...this.contest.contestants];
    this.contest.totalRounds = Math.max(1, N - 1);

    if (N === 1) {
      this.crownChampion(this.ladderOrder[0].id);
      return;
    }

    this.contest.phase = "ready_to_start";
    this.challengerPointer = 2;
    this.createMatch(this.ladderOrder[0].id, this.ladderOrder[1].id);
  }

  // ---------------------------------------------------------------------
  // Maç (bire bir eleme) akışı
  // ---------------------------------------------------------------------

  private createMatch(leftId: string, rightId: string): void {
    const match: Match = {
      id: nanoid(),
      round: this.contest.round + 1,
      matchIndexInRound: 0,
      leftContestantId: leftId,
      rightContestantId: rightId,
      leftScore: 0,
      rightScore: 0,
      status: "pending",
      winnerContestantId: null,
      votingEndsAt: null,
      wasTie: false,
    };
    this.contest.round = match.round;
    this.contest.bracket.push(match);
    this.contest.currentMatchId = match.id;
    this.contest.phase = "match_intro";
    this.emitEvent({ type: "MATCH_STARTED", matchId: match.id });
    this.broadcastState();

    this.phaseTimer = setTimeout(() => this.startVoting(match.id), 3000);
  }

  private findMatch(matchId: string): Match | undefined {
    return this.contest.bracket.find((m) => m.id === matchId);
  }

  private startVoting(matchId: string): void {
    const match = this.findMatch(matchId);
    if (!match) return;
    match.status = "voting";
    match.votingEndsAt = Date.now() + this.settings.voteDurationSec * 1000;
    this.contest.phase = "voting";
    this.broadcastState();
    this.voteTimer = setTimeout(() => this.finishVoting(matchId), this.settings.voteDurationSec * 1000);
  }

  private handleVote(side: "left" | "right", event: NormalizedGiftEvent, pointsPerUnit: number): void {
    if (this.contest.phase !== "voting" || !this.contest.currentMatchId) return;
    const match = this.findMatch(this.contest.currentMatchId);
    if (!match || match.status !== "voting") return;

    const amount = pointsPerUnit * Math.max(1, event.repeatCount);
    if (side === "left") match.leftScore += amount;
    else match.rightScore += amount;

    this.emitEvent({
      type: "GIFT_VOTE",
      matchId: match.id,
      side,
      username: event.username,
      giftName: event.giftName,
      amount,
    });

    // Sürpriz eşitlik (sudden death) uzatması sırasında ilk oy anında maçı bitirir.
    if (this.suddenDeathTried.has(match.id) && match.leftScore !== match.rightScore) {
      if (this.voteTimer) clearTimeout(this.voteTimer);
      this.finishVoting(match.id);
    }
  }

  private finishVoting(matchId: string): void {
    const match = this.findMatch(matchId);
    if (!match) return;

    if (match.leftScore !== match.rightScore) {
      const winnerSide: "left" | "right" = match.leftScore > match.rightScore ? "left" : "right";
      this.concludeMatch(match, winnerSide, false);
      return;
    }

    switch (this.settings.tieRule) {
      case "left_wins":
        this.concludeMatch(match, "left", true);
        return;
      case "right_wins":
        this.concludeMatch(match, "right", true);
        return;
      case "random":
        this.concludeMatch(match, Math.random() < 0.5 ? "left" : "right", true);
        return;
      case "sudden_death_gift":
      default:
        if (this.suddenDeathTried.has(match.id)) {
          // Uzatmada da kimse oy kullanmadı: adil rastgele kararla bitir.
          this.concludeMatch(match, Math.random() < 0.5 ? "left" : "right", true);
          return;
        }
        this.suddenDeathTried.add(match.id);
        match.votingEndsAt = Date.now() + 10_000;
        this.broadcastState();
        this.voteTimer = setTimeout(() => this.finishVoting(matchId), 10_000);
    }
  }

  private concludeMatch(match: Match, winnerSide: "left" | "right", wasTie: boolean): void {
    const winnerId = winnerSide === "left" ? match.leftContestantId! : match.rightContestantId!;
    const loserId = winnerSide === "left" ? match.rightContestantId! : match.leftContestantId!;

    match.status = "finished";
    match.winnerContestantId = winnerId;
    match.wasTie = wasTie;

    const loser = this.contest.contestants.find((c) => c.id === loserId);
    if (loser) {
      loser.eliminated = true;
      loser.eliminatedRound = match.round;
    }

    this.contest.phase = "match_result";
    this.emitEvent({ type: "MATCH_WINNER", matchId: match.id, winnerContestantId: winnerId, wasTie });
    this.broadcastState();

    this.phaseTimer = setTimeout(() => this.proceedLadder(winnerId), 4000);
  }

  private proceedLadder(winnerId: string): void {
    if (this.challengerPointer >= this.ladderOrder.length) {
      this.crownChampion(winnerId);
      return;
    }
    const nextChallenger = this.ladderOrder[this.challengerPointer];
    this.challengerPointer += 1;
    this.createMatch(winnerId, nextChallenger.id);
  }

  private crownChampion(championId: string): void {
    this.contest.championId = championId;
    this.contest.phase = "champion";
    this.contest.currentMatchId = null;

    const champion = this.contest.contestants.find((c) => c.id === championId);
    this.emitEvent({ type: "CHAMPION_CROWNED", contestantId: championId });
    if (champion) {
      this.setPreviousKing(
        { username: champion.username, nickname: champion.nickname, profilePictureUrl: champion.profilePictureUrl },
        "champion"
      );
    }
    this.broadcastState();

    this.phaseTimer = setTimeout(() => {
      this.contest.phase = "idle";
      this.broadcastState();
      this.openRegistration();
    }, 20_000);
  }

  // Yalnızca demo modda, admin "Yarışmayı anında bitir" test butonuna bastığında kullanılır.
  private debugFinishInstantly(): void {
    if (this.contest.contestants.length === 0) return;
    this.clearAllTimers();
    const randomChampion = this.contest.contestants[Math.floor(Math.random() * this.contest.contestants.length)];
    this.crownChampion(randomChampion.id);
  }

  // ---------------------------------------------------------------------
  // Önceki Oyunun Kralı
  // ---------------------------------------------------------------------

  private setPreviousKing(
    source: { username: string; nickname: string; profilePictureUrl: string | null },
    kind: PreviousKingState["source"]
  ): void {
    this.previousKing = {
      username: source.username,
      nickname: source.nickname,
      profilePictureUrl: source.profilePictureUrl,
      source: kind,
      setAt: Date.now(),
    };
    this.kv.set(PREVIOUS_KING_KV_KEY, this.previousKing);
    this.emitEvent({ type: "KING_CHANGED", king: this.previousKing });
  }

  // ---------------------------------------------------------------------
  // Yardımcılar
  // ---------------------------------------------------------------------

  private blankContest(): ContestState {
    return {
      phase: "idle",
      registrationEndsAt: null,
      contestants: [],
      eliteQueue: [],
      bracket: [],
      currentMatchId: null,
      round: 0,
      totalRounds: 0,
      championId: null,
    };
  }

  private clearAllTimers(): void {
    if (this.registrationTimer) clearTimeout(this.registrationTimer);
    if (this.phaseTimer) clearTimeout(this.phaseTimer);
    if (this.voteTimer) clearTimeout(this.voteTimer);
    if (this.emptyRegistrationRetryTimer) clearTimeout(this.emptyRegistrationRetryTimer);
    this.registrationTimer = null;
    this.phaseTimer = null;
    this.voteTimer = null;
    this.emptyRegistrationRetryTimer = null;
  }

  private emitEvent(event: ServerEvent): void {
    this.hub.broadcast({ kind: "EVENT", payload: event });
  }

  private broadcastState(): void {
    this.hub.broadcast({ kind: "STATE", payload: this.getFullState() });
  }
}
