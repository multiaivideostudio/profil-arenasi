import type { AppSettings, ContestState } from "@profil-arenasi/shared";
import { useCountdown } from "../../shared/useCountdown";

export function VotePanelsRow({
  contest,
  settings,
  serverOffsetMs,
}: {
  contest: ContestState;
  settings: AppSettings;
  serverOffsetMs: number;
}) {
  const match = contest.bracket.find((m) => m.id === contest.currentMatchId) ?? null;
  const remaining = useCountdown(match?.votingEndsAt ?? null, serverOffsetMs);
  const seconds = Math.ceil(remaining / 1000);
  const isVoting = match?.status === "voting";

  const leftGift = settings.giftMappings.find((m) => m.role === "vote_left");
  const rightGift = settings.giftMappings.find((m) => m.role === "vote_right");

  return (
    <div className="flex flex-col items-center gap-2 px-8">
      <div className="flex items-center justify-center gap-4 w-full">
        <div className="flex-1 metal-frame rounded-2xl px-4 py-3 flex items-center justify-center gap-3 shadow-neon-blue">
          {leftGift?.imageUrl ? (
            <img src={leftGift.imageUrl} alt="" className="w-10 h-10 object-contain drop-shadow-[0_0_6px_rgba(8,123,255,0.6)]" />
          ) : (
            <span className="text-4xl">🌹</span>
          )}
          <div className="flex flex-col items-center leading-none">
            <span className="font-display font-bold text-base text-arena-blue tracking-widest">GÜL</span>
            <span className="font-display font-black text-2xl text-arena-metal">+1</span>
            {leftGift?.coinValue != null && (
              <span className="font-body text-[10px] text-white/40 mt-0.5">{leftGift.coinValue} jeton</span>
            )}
          </div>
        </div>

        <div className="metal-frame rounded-2xl w-[170px] h-[96px] flex items-center justify-center shadow-neon-gold">
          <span className="font-display font-black text-6xl neon-text-gold tabular-nums">
            {isVoting ? Math.max(0, seconds) : "--"}
          </span>
        </div>

        <div className="flex-1 metal-frame rounded-2xl px-4 py-3 flex items-center justify-center gap-3 shadow-neon-pink">
          {rightGift?.imageUrl ? (
            <img src={rightGift.imageUrl} alt="" className="w-10 h-10 object-contain drop-shadow-[0_0_6px_rgba(255,40,184,0.6)]" />
          ) : (
            <span className="font-display font-black text-2xl px-3 py-1 rounded-lg bg-gradient-to-r from-arena-pink via-arena-purple to-arena-blue text-white shadow-neon-pink">
              GG
            </span>
          )}
          <div className="flex flex-col items-center leading-none">
            <span className="font-display font-bold text-base text-arena-pink tracking-widest">GG</span>
            <span className="font-display font-black text-2xl text-arena-metal">+1</span>
            {rightGift?.coinValue != null && (
              <span className="font-body text-[10px] text-white/40 mt-0.5">{rightGift.coinValue} jeton</span>
            )}
          </div>
        </div>
      </div>
      <div className="font-display text-sm tracking-widest text-white/40 text-center">
        GÜL: SOL PROFİLE OY &nbsp;•&nbsp; GG: SAĞ PROFİLE OY
      </div>
    </div>
  );
}
