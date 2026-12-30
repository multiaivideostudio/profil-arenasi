import type { ContestState } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";

export function RegistrationWaitingGrid({ contest }: { contest: ContestState }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 h-[640px] px-10">
      <div className="font-display text-2xl font-bold neon-text-purple tracking-widest">
        {contest.phase === "registration" ? "KAYIT AÇIK" : "YAYIN BEKLENİYOR"}
      </div>
      <div className="flex flex-wrap justify-center gap-5 max-w-[880px]">
        {contest.contestants.map((c) => (
          <div key={c.id} className="flex flex-col items-center gap-1 animate-pop-in">
            <Avatar
              src={c.profilePictureUrl}
              name={c.nickname}
              size={96}
             
              className={c.isElite ? "avatar-ring-gold" : "avatar-ring-blue"}
            />
            <span className="text-sm text-white/60 font-body max-w-[100px] truncate">{c.nickname}</span>
          </div>
        ))}
        {contest.contestants.length === 0 && (
          <div className="text-white/40 font-body text-lg text-center max-w-[600px]">
            "Hayran Kulübüne Katıl" hediyesini göndererek yarışmaya katılabilirsin!
          </div>
        )}
      </div>
    </div>
  );
}
