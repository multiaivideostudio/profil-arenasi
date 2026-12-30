import { useEffect, useState } from "react";
import type { ServerEvent } from "@profil-arenasi/shared";
import { Avatar } from "../../shared/Avatar";
import type { TimedServerEvent } from "../../hooks/useAppState";

interface Toast {
  id: string;
  text: string;
  kind: "join" | "vote";
}

export function EventOverlays({ lastEvent }: { lastEvent: TimedServerEvent | null }) {
  const [eliteEvent, setEliteEvent] = useState<Extract<ServerEvent, { type: "ELITE_ENTRY" }> | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    if (!lastEvent) return;
    const e = lastEvent.event;

    if (e.type === "ELITE_ENTRY") {
      setEliteEvent(e);
      const timer = setTimeout(() => setEliteEvent(null), 10_000);
      return () => clearTimeout(timer);
    }

    if (e.type === "REGISTRATION_JOINED") {
      pushToast(`${e.contestant.nickname} yarışmaya katıldı!`, "join");
    }

    if (e.type === "GIFT_VOTE") {
      pushToast(`${e.username} • ${e.giftName} • +${e.amount}`, "vote");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastEvent]);

  function pushToast(text: string, kind: Toast["kind"]) {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
  }

  return (
    <>
      <div className="absolute bottom-[200px] left-0 right-0 flex flex-col items-center gap-2 z-30 pointer-events-none px-8">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-float-up px-4 py-1.5 rounded-full glass-panel text-xs font-body ${
              t.kind === "vote" ? "neon-text-blue" : "neon-text-purple"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>

      {eliteEvent && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-[20px]">
          <div className="flex flex-col items-center gap-4 animate-pop-in">
            <div className="font-display text-sm tracking-[0.5em] neon-text-gold">ELİT GİRİŞ</div>
            <Avatar
              src={eliteEvent.contestant.profilePictureUrl}
              name={eliteEvent.contestant.nickname}
              size={220}
             
              className="avatar-ring-gold"
            />
            <div className="font-display text-4xl font-black neon-text-gold drop-shadow-[0_0_24px_rgba(255,194,71,0.9)] text-center px-8">
              {eliteEvent.contestant.nickname}
            </div>
            <div className="text-white/50 font-body">@{eliteEvent.contestant.username}</div>
          </div>
        </div>
      )}
    </>
  );
}
