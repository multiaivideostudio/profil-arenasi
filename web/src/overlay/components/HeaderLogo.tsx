import { ChainCorner } from "../icons/ChainCorner";
import type { TikTokConnectionStatus } from "@profil-arenasi/shared";

export function HeaderLogo({ tiktokStatus }: { tiktokStatus: TikTokConnectionStatus }) {
  const isLive = tiktokStatus.state === "connected";

  return (
    <div className="relative h-[230px] flex flex-col items-center justify-start pt-4">
      <ChainCorner side="left" className="absolute left-2 top-0" />
      <ChainCorner side="right" className="absolute right-2 top-0" />

      <div className="absolute right-6 top-6 flex items-center gap-2 bg-arena-danger/90 rounded-full px-4 py-1.5 shadow-[0_0_16px_rgba(255,45,77,0.7)]">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
        </span>
        <span className="font-display font-bold text-base tracking-widest text-white">
          {isLive ? "CANLI" : "BAĞLANTI YOK"}
        </span>
      </div>

      <div
        className="absolute left-1/2 top-6 -translate-x-1/2 w-[420px] h-[180px] rounded-full opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 50% 50% at 50% 30%, rgba(255,194,71,0.35), rgba(160,32,240,0.18) 55%, transparent 75%)",
        }}
      />

      <div className="relative text-6xl drop-shadow-[0_0_22px_rgba(255,194,71,0.85)] -mb-2">👑</div>

      <h1 className="relative metallic-text font-display font-black text-6xl tracking-wider text-center px-6 leading-none">
        PROFİL
        <br />
        ARENASI
      </h1>
    </div>
  );
}
