import { sentinelApi } from "./client";
import type { Agent, ChatReply, HealthSummary, Incident, MetricPoint, RecoveryExecution } from "./types";
import type { ScenarioId } from "../scenarios";

// Thin wrappers around the FastAPI backend. Endpoints are the integration contract.
export const sentinelService = {
  health: () => sentinelApi.get<HealthSummary>("/api/health/summary").then((r) => r.data),
  metrics: () => sentinelApi.get<MetricPoint[]>("/api/metrics/history").then((r) => r.data),
  incidents: () => sentinelApi.get<Incident[]>("/api/incidents").then((r) => r.data),
  agents: () => sentinelApi.get<Agent[]>("/api/agents").then((r) => r.data),
  recoveries: () => sentinelApi.get<RecoveryExecution[]>("/api/recoveries").then((r) => r.data),
  execution: (incidentId: string) => sentinelApi.get<RecoveryExecution>(`/api/incidents/${incidentId}/execution`).then((r) => r.data),
  chat: (message: string, activeFaults: string[] = []) =>
    sentinelApi.post<ChatReply>("/api/chat", { message, activeFaults }).then((r) => r.data),
  injectScenario: (id: ScenarioId) => sentinelApi.post(`/api/demo/scenarios/${id}/inject`).then((r) => r.data as unknown),
  resetScenario: (id: ScenarioId) => sentinelApi.post(`/api/demo/scenarios/${id}/reset`).then((r) => r.data as unknown),
};
