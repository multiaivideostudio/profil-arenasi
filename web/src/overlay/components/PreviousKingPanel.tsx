import type { PreviousKingState } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";
import { LaurelWreath } from "../icons/LaurelWreath";

export function PreviousKingPanel({ king }: { king: PreviousKingState }) {
  return (
    <div className="flex-1 metal-frame rounded-2xl px-4 py-3 flex flex-col items-center gap-1 shadow-neon-gold min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="icon-badge">👑</span>
        <span className="font-display font-bold tracking-widest text-[11px] text-arena-gold">
          ÖNCEKİ OYUNUN KRALI
        </span>
      </div>
      {king.username ? (
        <>
          <div className="relative flex items-center justify-center mt-1">
            <LaurelWreath size={120} className="absolute" />
            <Avatar
              src={king.profilePictureUrl}
              name={king.nickname ?? king.username}
              size={64}
             
              className="avatar-ring-gold"
            />
          </div>
          <div className="font-display font-bold text-sm text-center truncate max-w-[160px] mt-1">
            @{king.username}
          </div>
        </>
      ) : (
        <div className="text-white/30 text-xs font-body py-6">Henüz kimse yok</div>
      )}
    </div>
  );
}
