import { useAppState } from "../hooks/useAppState";
import { ConnectionPanel } from "./sections/ConnectionPanel";
import { SettingsPanel } from "./sections/SettingsPanel";
import { GiftMappingPanel } from "./sections/GiftMappingPanel";
import { ContestControlPanel } from "./sections/ContestControlPanel";
import { LeaderboardAndKingPanel } from "./sections/LeaderboardAndKingPanel";
import { DemoPanel } from "./sections/DemoPanel";

export function AdminApp() {
  const { state, send, wsConnected } = useAppState();

  if (!state) {
    return <div className="p-10 text-white/50 font-body">Sunucuya bağlanılıyor...</div>;
  }

  return (
    <div className="min-h-screen p-6 flex flex-col gap-5 max-w-5xl mx-auto">
      <header className="flex items-center justify-between">
        <h1 className="font-display font-black text-2xl tracking-widest neon-text-purple">
          PROFİL ARENASI — YÖNETİM PANELİ
        </h1>
        <span className={`text-xs font-body ${wsConnected ? "text-green-400" : "text-arena-danger"}`}>
          {wsConnected ? "● bağlı" : "○ bağlantı kesildi"}
        </span>
      </header>

      <ConnectionPanel status={state.tiktokStatus} settings={state.settings} send={send} />
      {state.settings.demoMode && <DemoPanel send={send} />}
      <ContestControlPanel contest={state.contest} send={send} />
      <SettingsPanel settings={state.settings} send={send} />
      <GiftMappingPanel settings={state.settings} demoMode={state.settings.demoMode} send={send} />
      <LeaderboardAndKingPanel leaderboard={state.globalLeaderboard} king={state.previousKing} send={send} />

      <footer className="text-center text-white/20 text-xs py-4">
        Yayın ekranı: <code>/overlay</code> — OBS Browser Source olarak eklenir, bu panelden hiçbir kontrol
        overlay'de görünmez.
      </footer>
    </div>
  );
}
