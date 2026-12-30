import { useEffect, useRef } from "react";
import { useAppState } from "../hooks/useAppState";
import { ScaledCanvas } from "./ScaledCanvas";
import { HeaderLogo } from "./components/HeaderLogo";
import { RegistrationPanel } from "./components/RegistrationPanel";
import { GiftThresholdBanner } from "./components/GiftThresholdBanner";
import { ContestantsVsRow } from "./components/ContestantsVsRow";
import { RegistrationWaitingGrid } from "./components/RegistrationWaitingGrid";
import { ChampionScreen } from "./components/ChampionScreen";
import { VotePanelsRow } from "./components/VotePanelsRow";
import { TournamentProgressPanel } from "./components/TournamentProgressPanel";
import { RecentGiftsPanel } from "./components/RecentGiftsPanel";
import { PreviousKingPanel } from "./components/PreviousKingPanel";
import { GlobalLeaderboardPanel } from "./components/GlobalLeaderboardPanel";
import { EventOverlays } from "./components/EventOverlays";
import { PodiumGlow } from "./icons/PodiumGlow";
import { playEventSound } from "./sound";

export function OverlayApp() {
  const { state, lastEvent } = useAppState();
  const settingsRef = useRef(state?.settings ?? null);
  settingsRef.current = state?.settings ?? null;

  useEffect(() => {
    if (lastEvent) playEventSound(lastEvent.event.type, settingsRef.current);
  }, [lastEvent]);

  if (!state) {
    return <div className="w-screen h-screen bg-arena-black" />;
  }

  const serverOffsetMs = state.serverTimeMs - Date.now();
  const { contest } = state;
  const hasActiveMatch = contest.currentMatchId !== null && contest.phase !== "champion";
  const showWaitingGrid = contest.phase === "registration" || contest.phase === "idle" || contest.phase === "stopped";
  const showChampion = contest.phase === "champion";

  return (
    <ScaledCanvas>
      <div className="bg-ray-left" />
      <div className="bg-ray-right" />
      <div className="bg-sparkles" />
      <div className="bg-vignette" />

      <div className="relative flex flex-col h-full gap-5 pt-1 pb-3">
        <HeaderLogo tiktokStatus={state.tiktokStatus} />

        <div className="divider-gem">
          <span className="text-arena-gold text-xs drop-shadow-[0_0_6px_rgba(255,194,71,0.9)]">◆</span>
        </div>

        <RegistrationPanel contest={contest} settings={state.settings} serverOffsetMs={serverOffsetMs} />

        <GiftThresholdBanner settings={state.settings} role="elite" label="ELİT GİRİŞ" tone="purple" />

        <div className="relative flex-1 min-h-0 flex items-center justify-center">
          {showChampion ? (
            <ChampionScreen contest={contest} />
          ) : showWaitingGrid ? (
            <RegistrationWaitingGrid contest={contest} />
          ) : (
            <ContestantsVsRow contest={contest} />
          )}

          <div className="absolute top-0 right-6">
            <GlobalLeaderboardPanel entries={state.globalLeaderboard} />
          </div>
        </div>

        {hasActiveMatch && <VotePanelsRow contest={contest} serverOffsetMs={serverOffsetMs} />}

        <GiftThresholdBanner settings={state.settings} role="king" label="KRAL HAKKI" tone="gold" />

        <TournamentProgressPanel contest={contest} />

        <div className="flex gap-4 px-8">
          <RecentGiftsPanel gifts={state.recentGifts} />
          <PreviousKingPanel king={state.previousKing} />
        </div>

        <div className="flex-1 flex items-end justify-center overflow-hidden min-h-[80px]">
          <PodiumGlow />
        </div>

        <EventOverlays lastEvent={lastEvent} />
      </div>
    </ScaledCanvas>
  );
}
