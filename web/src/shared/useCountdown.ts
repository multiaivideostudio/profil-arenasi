import { useEffect, useState } from "react";

// endsAt sunucu saatine göre mutlak bir zaman damgasıdır. Yerel saat kayması
// olmaması için state.serverTimeMs ile hesaplanan ofseti kullanırız.
export function useCountdown(endsAt: number | null, serverNowOffsetMs: number): number {
  const [remainingMs, setRemainingMs] = useState(0);

  useEffect(() => {
    if (!endsAt) {
      setRemainingMs(0);
      return;
    }
    const tick = () => {
      const now = Date.now() + serverNowOffsetMs;
      setRemainingMs(Math.max(0, endsAt - now));
    };
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [endsAt, serverNowOffsetMs]);

  return remainingMs;
}

export function formatMmSs(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
