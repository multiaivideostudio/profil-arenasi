import type { ContestState } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";

function Slot({
  contestantId,
  contest,
  score,
  side,
}: {
  contestantId: string | null;
  contest: ContestState;
  score: number;
  side: "left" | "right";
}) {
  const contestant = contest.contestants.find((c) => c.id === contestantId);
  const ring = side === "left" ? "avatar-ring-blue" : "avatar-ring-pink";
  const nameColor = side === "left" ? "neon-text-blue" : "neon-text-pink";
  const slideClass = side === "left" ? "animate-slide-in-left" : "animate-slide-in-right";

  return (
    <div className={`flex flex-col items-center gap-3 w-[340px] ${slideClass}`}>
      <div className="relative w-[260px] h-[260px]">
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-4xl z-10 drop-shadow-[0_0_14px_rgba(255,194,71,0.9)]">
          👑
        </div>
        {contestant ? (
          <Avatar src={contestant.profilePictureUrl} name={contestant.nickname} size={260} className={ring} />
        ) : (
          <div className={`w-[260px] h-[260px] rounded-full ${ring} bg-black/40 flex items-center justify-center text-7xl text-white/20`}>
            ?
          </div>
        )}
      </div>
      <div className={`font-display font-bold text-2xl ${nameColor} text-center px-2 max-w-[320px] truncate`}>
        @{contestant?.username ?? "oyuncu_bekleniyor"}
      </div>
      <div className="font-display font-black text-4xl text-arena-metal tabular-nums">{score}</div>
    </div>
  );
}

export function ContestantsVsRow({ contest }: { contest: ContestState }) {
  const match = contest.bracket.find((m) => m.id === contest.currentMatchId) ?? null;

  return (
    <div className="relative flex items-center justify-between px-8 h-[640px]">
      <Slot contestantId={match?.leftContestantId ?? null} contest={contest} score={match?.leftScore ?? 0} side="left" />

      <div className="flex flex-col items-center gap-2 px-2 z-20">
        <span className="metallic-text font-display font-black text-7xl drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
          VS
        </span>
      </div>

      <Slot contestantId={match?.rightContestantId ?? null} contest={contest} score={match?.rightScore ?? 0} side="right" />
    </div>
  );
}
