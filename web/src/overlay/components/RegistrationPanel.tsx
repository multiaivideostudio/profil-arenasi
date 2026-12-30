import type { ContestState, AppSettings } from "@profil-arenasi/shared";
import { formatMmSs, useCountdown } from "../../shared/useCountdown";

export function RegistrationPanel({
  contest,
  settings,
  serverOffsetMs,
}: {
  contest: ContestState;
  settings: AppSettings;
  serverOffsetMs: number;
}) {
  const remaining = useCountdown(contest.registrationEndsAt, serverOffsetMs);
  const normalCount = contest.contestants.filter((c) => !c.isElite).length;
  const capacity = settings.normalCapacity || 10;
  const pct = Math.min(100, Math.round((normalCount / capacity) * 100));
  const isOpen = contest.phase === "registration";

  return (
    <div className="mx-8 metal-frame rounded-2xl px-6 py-4 flex flex-col gap-2 shadow-neon-blue">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="icon-badge">👥</span>
          <span className="font-display font-bold tracking-widest text-lg text-arena-metal">
            YARIŞMACI KAYDI
          </span>
        </div>
        <span className="font-display text-base tracking-widest text-white/60">
          {normalCount}/{capacity} KATILIMCI
        </span>
      </div>
      <div className="flex items-center justify-center">
        <span className="font-display font-black text-6xl neon-text-blue tabular-nums">
          {isOpen ? formatMmSs(remaining) : "--:--"}
        </span>
      </div>
      <div className="h-4 rounded-full bg-black/40 overflow-hidden border border-white/10">
        <div
          className="h-full bg-gradient-to-r from-arena-blue via-arena-purple to-arena-pink transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
