import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sentinelService } from "./services";
import { demoAgents, demoExecution, demoHealth, demoIncidents, demoMetrics } from "./mock";
import type { Sourced } from "./types";
import { useFaults } from "../faults";
import { useSentinelEvents } from "./realtime";

async function withFallback<T>(live: () => Promise<T>, demo: () => T): Promise<Sourced<T>> {
  try {
    return { source: "live", data: await live() };
  } catch {
    return { source: "demo", data: demo() };
  }
}

// Poll every 3 seconds so agent progress appears quickly.
const opts = { refetchInterval: 3000, retry: false } as const;

export function useHealth() {
  const { faults } = useFaults();
  const ids = faults.map((f) => f.id);
  return useQuery({ queryKey: ["sentinel", "health", ids], queryFn: () => withFallback(sentinelService.health, () => demoHealth(ids)), ...opts });
}
export function useMetrics() {
  return useQuery({ queryKey: ["sentinel", "metrics"], queryFn: () => withFallback(sentinelService.metrics, demoMetrics), ...opts });
}
export function useIncidents() {
  const { faults } = useFaults();
  return useQuery({ queryKey: ["sentinel", "incidents", faults], queryFn: () => withFallback(sentinelService.incidents, () => demoIncidents(faults)), ...opts });
}
export function useAgents() {
  return useQuery({ queryKey: ["sentinel", "agents"], queryFn: () => withFallback(sentinelService.agents, demoAgents), ...opts });
}
export function useRecoveries() {
  const { faults } = useFaults();
  return useQuery({
    queryKey: ["sentinel", "recoveries", faults],
    queryFn: () => withFallback(sentinelService.recoveries, () => demoIncidents(faults).map(demoExecution)),
    ...opts,
  });
}

/**
 * Subscribes to the backend WebSocket and immediately invalidates all
 * Sentinel queries when any agent event arrives — so the console updates
 * in real time without waiting for the next poll.
 */
export function useSentinelLiveUpdates() {
  const qc = useQueryClient();

  // Events that mean "something changed — refetch everything"
  const liveEvents = new Set([
    "incident_detected",
    "log_analysis_complete",
    "root_cause_identified",
    "impact_assessed",
    "recommendation_ready",
    "recovery_action_executed",
    "verification_complete",
    "learning_recorded",
  ]);

  useSentinelEvents((event) => {
    if (liveEvents.has(event.type)) {
      void qc.invalidateQueries({ queryKey: ["sentinel"] });
    }
  });
}
