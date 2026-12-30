import type { RecentGiftEntry } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";

const ROLE_LABEL: Record<string, string> = {
  vote_left: "SOL'u destekledi",
  vote_right: "SAĞ'ı destekledi",
  register: "yarışmaya katıldı",
  elite: "elit giriş yaptı",
  king: "kral hakkı kazandı",
};

export function RecentGiftsPanel({ gifts }: { gifts: RecentGiftEntry[] }) {
  return (
    <div className="flex-[1.3] metal-frame rounded-2xl px-4 py-3 flex flex-col gap-2 min-w-0">
      <div className="flex items-center gap-2">
        <span className="icon-badge">🎁</span>
        <span className="font-display font-bold tracking-widest text-xs text-arena-metal">SON HEDİYELER</span>
      </div>
      <div className="flex flex-col gap-1.5 overflow-hidden">
        {gifts.length === 0 && <div className="text-white/30 text-xs font-body">Henüz hediye yok</div>}
        {gifts.slice(0, 6).map((g) => (
          <div key={g.id} className="flex items-center gap-2 animate-rank-in min-w-0">
            <Avatar src={g.profilePictureUrl} name={g.nickname} size={28} className="flex-shrink-0" />
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="text-xs font-body truncate">
                <span className="text-white/90">{g.nickname}</span>{" "}
                <span className="text-white/40">x{g.amount}</span>
              </span>
              {g.role && (
                <span className="text-[10px] text-arena-blue/80 font-body truncate">{ROLE_LABEL[g.role] ?? g.giftName}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
