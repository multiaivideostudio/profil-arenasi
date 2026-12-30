import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminCommand, FullAppState, ServerEvent, ServerToClientMessage } from "@profil-arenasi/shared";

export interface TimedServerEvent {
  event: ServerEvent;
  id: string;
}

export function useAppState() {
  const [state, setState] = useState<FullAppState | null>(null);
  const [lastEvent, setLastEvent] = useState<TimedServerEvent | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      const proto = window.location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => setWsConnected(true);
      ws.onclose = () => {
        setWsConnected(false);
        if (!cancelled) retryTimer = setTimeout(connect, 1500);
      };
      ws.onerror = () => ws.close();
      ws.onmessage = (raw) => {
        try {
          const msg = JSON.parse(raw.data) as ServerToClientMessage;
          if (msg.kind === "STATE") {
            setState(msg.payload);
          } else {
            setLastEvent({ event: msg.payload, id: `${Date.now()}-${Math.random()}` });
          }
        } catch (err) {
          console.error("WS mesajı çözülemedi", err);
        }
      };
    }

    connect();
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      wsRef.current?.close();
    };
  }, []);

  const send = useCallback((payload: AdminCommand) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ kind: "ADMIN_COMMAND", payload }));
    }
  }, []);

  return { state, lastEvent, send, wsConnected };
}
