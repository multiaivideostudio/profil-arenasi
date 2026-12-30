import type { ContestState } from "@profil-arenasi/shared";

type SlotState = "champion" | "eliminated" | "active" | "waiting";

function slotStateFor(contest: ContestState, contestantId: string): SlotState {
  if (contest.championId === contestantId) return "champion";
  const c = contest.contestants.find((x) => x.id === contestantId);
  if (c?.eliminated) return "eliminated";
  const match = contest.bracket.find((m) => m.id === contest.currentMatchId);
  if (match && (match.leftContestantId === contestantId || match.rightContestantId === contestantId)) return "active";
  return "waiting";
}

const RING: Record<SlotState, string> = {
  champion: "border-arena-gold shadow-neon-gold bg-arena-gold/15",
  eliminated: "border-arena-danger bg-arena-danger/15",
  active: "border-arena-blue shadow-neon-blue bg-arena-blue/15",
  waiting: "border-arena-purple shadow-neon-purple bg-arena-purple/10",
};

export function TournamentProgressPanel({ contest }: { contest: ContestState }) {
  return (
    <div className="mx-8 metal-frame rounded-2xl px-5 py-4 flex flex-col gap-3">
      <div className="flex items-center gap-2 justify-center">
        <span className="icon-badge">🏆</span>
        <span className="font-display font-bold tracking-widest text-lg text-arena-metal">TURNUVA SÜRECİ</span>
      </div>
      <div className="flex items-center justify-center flex-wrap gap-x-1 gap-y-3">
        {contest.contestants.map((c, i) => {
          const state = slotStateFor(contest, c.id);
          return (
            <div key={c.id} className="flex items-center">
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className={`relative w-14 h-14 rounded-full border-2 flex items-center justify-center ${RING[state]}`}
                >
                  {state === "champion" ? (
                    <span className="text-2xl">👑</span>
                  ) : state === "eliminated" ? (
                    <span className="text-arena-danger font-black text-2xl">✕</span>
                  ) : (
                    <span className="text-white/80 text-base font-display font-bold">{i + 1}</span>
                  )}
                </div>
              </div>
              {i < contest.contestants.length - 1 && <span className="text-white/35 mx-0.5 font-bold text-xl">›</span>}
            </div>
          );
        })}
        {contest.contestants.length === 0 && (
          <span className="text-white/30 text-base font-body">Henüz yarışmacı yok</span>
        )}
      </div>
    </div>
  );
}
