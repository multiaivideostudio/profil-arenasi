import type { GlobalLeaderboardEntry } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";

const MEDAL = ["🥇", "🥈", "🥉"];
const MEDAL_TEXT = ["neon-text-gold", "text-arena-silver", "text-arena-bronze"];
const MEDAL_RING = ["avatar-ring-gold", "", ""];

export function GlobalLeaderboardPanel({ entries }: { entries: GlobalLeaderboardEntry[] }) {
  return (
    <div className="w-[270px] metal-frame rounded-2xl flex flex-col shadow-neon-blue overflow-hidden">
      <div className="px-3 py-2.5 border-b border-white/10 flex items-center justify-center gap-1.5">
        <span className="icon-badge">🏆</span>
        <span className="font-display font-bold tracking-widest text-xs neon-text-blue">GLOBAL SIRALAMA</span>
      </div>
      <div className="flex flex-col gap-1 px-2.5 py-2">
        {entries.length === 0 && <div className="text-white/30 text-xs text-center mt-4 font-body">Henüz veri yok</div>}
        {entries.slice(0, 10).map((entry, i) => (
          <div key={entry.username} className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg animate-rank-in ${i < 3 ? "bg-white/5" : ""}`}>
            <span className="w-5 text-center font-display text-xs text-white/50 flex-shrink-0">
              {i < 3 ? MEDAL[i] : i + 1}
            </span>
            <Avatar
              src={entry.profilePictureUrl}
              name={entry.nickname}
              size={26}
              className={`flex-shrink-0 ${i < 3 ? MEDAL_RING[i] : ""}`}
            />
            <span className="flex-1 truncate text-xs font-body min-w-0">{entry.nickname}</span>
            <span className={`font-display text-xs font-bold tabular-nums flex-shrink-0 ${i < 3 ? MEDAL_TEXT[i] : "text-white/70"}`}>
              {entry.totalScore}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
