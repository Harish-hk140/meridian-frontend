import { useEffect, useState } from "react";
import { sentinelWsUrl } from "./client";

export type SocketState = "connecting" | "open" | "closed";
export interface SentinelEvent {
  type: string;
  payload: unknown;
}

// WebSocket-ready: subscribes to backend events when the backend is running.
export function useSentinelEvents(onEvent?: (e: SentinelEvent) => void) {
  const [state, setState] = useState<SocketState>("connecting");
  useEffect(() => {
    let ws: WebSocket | null = null;
    let cancelled = false;
    try {
      ws = new WebSocket(sentinelWsUrl());
      ws.onopen = () => !cancelled && setState("open");
      ws.onclose = () => !cancelled && setState("closed");
      ws.onerror = () => !cancelled && setState("closed");
      ws.onmessage = (m) => {
        try {
          onEvent?.(JSON.parse(String(m.data)) as SentinelEvent);
        } catch {
          /* ignore malformed */
        }
      };
    } catch {
      setState("closed");
    }
    return () => {
      cancelled = true;
      ws?.close();
    };
  }, [onEvent]);
  return state;
}
