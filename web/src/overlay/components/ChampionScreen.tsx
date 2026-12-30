import type { ContestState } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";
import { LaurelWreath } from "../icons/LaurelWreath";

export function ChampionScreen({ contest }: { contest: ContestState }) {
  const champion = contest.contestants.find((c) => c.id === contest.championId);

  return (
    <div className="flex flex-col items-center justify-center gap-3 h-[640px]">
      <div className="font-display text-4xl tracking-[0.5em] neon-text-gold">ŞAMPİYON</div>
      {champion && (
        <>
          <div className="relative flex items-center justify-center">
            <LaurelWreath size={360} className="absolute" />
            <div className="text-6xl absolute -top-10 drop-shadow-[0_0_20px_rgba(255,194,71,0.9)]">👑</div>
            <Avatar src={champion.profilePictureUrl} name={champion.nickname} size={220} className="avatar-ring-gold" />
          </div>
          <div className="font-display text-5xl font-black neon-text-gold mt-2">{champion.nickname}</div>
          <div className="text-white/50 font-body text-xl">@{champion.username}</div>
        </>
      )}
    </div>
  );
}
