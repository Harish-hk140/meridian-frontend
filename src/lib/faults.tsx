import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ScenarioId } from "./scenarios";
import { sentinelService } from "./sentinel/services";

// Local demo simulation only: faults live in this browser and affect only this demo storefront.
export interface InjectedFault {
  id: ScenarioId;
  injectedAt: string;
}

interface FaultsValue {
  faults: InjectedFault[];
  isActive: (id: ScenarioId) => boolean;
  inject: (id: ScenarioId) => void;
  reset: (id: ScenarioId) => void;
  resetAll: () => void;
}

const KEY = "sentinel-demo-faults";
const Ctx = createContext<FaultsValue | null>(null);

// Read by non-React code (simulated services).
let current: InjectedFault[] = [];
export const faultActive = (id: ScenarioId) => current.some((f) => f.id === id);
export const simulateLatency = () =>
  new Promise<void>((r) => setTimeout(r, faultActive("high-latency") ? 3000 : 250));

export function FaultsProvider({ children }: { children: ReactNode }) {
  const [faults, setFaults] = useState<InjectedFault[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Clear any stale faults from previous sessions so the dashboard
    // does not show phantom incidents on load.
    localStorage.removeItem(KEY);
    setReady(true);
  }, []);

  useEffect(() => {
    current = faults;
    if (ready) localStorage.setItem(KEY, JSON.stringify(faults));
  }, [faults, ready]);

  const inject = useCallback((id: ScenarioId) => {
    setFaults((f) => (f.some((x) => x.id === id) ? f : [...f, { id, injectedAt: new Date().toISOString() }]));
    // Notify the backend so the Orchestrator pipeline starts automatically.
    // Fire-and-forget — UI does not depend on the response.
    sentinelService.injectScenario(id).catch(() => {/* backend may not be running */});
  }, []);
  const reset = useCallback((id: ScenarioId) => {
    setFaults((f) => f.filter((x) => x.id !== id));
    sentinelService.resetScenario(id).catch(() => {/* ignore */});
  }, []);
  const resetAll = useCallback(() => setFaults([]), []);

  const value = useMemo(
    () => ({ faults, isActive: (id: ScenarioId) => faults.some((f) => f.id === id), inject, reset, resetAll }),
    [faults, inject, reset, resetAll],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFaults() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFaults must be used inside FaultsProvider");
  return v;
}
