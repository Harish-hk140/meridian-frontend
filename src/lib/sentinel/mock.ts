// DEMO DATA: sample values shown only when the Sentinel backend is unreachable.
import type { Agent, HealthSummary, Incident, MetricPoint, RecoveryExecution } from "./types";
import { scenarios, type ScenarioId } from "../scenarios";

export const agentRoster: Omit<Agent, "status" | "currentTask" | "durationMs" | "lastActivity">[] = [
  { id: "monitoring", name: "Monitoring Agent", description: "Watches metrics, logs and health checks across services." },
  { id: "detection", name: "Detection Agent", description: "Flags anomalies and opens incidents." },
  { id: "log-analysis", name: "Log Analysis Agent", description: "Searches logs and traces for error evidence." },
  { id: "root-cause", name: "Root Cause Agent", description: "Correlates evidence to identify the underlying cause." },
  { id: "impact", name: "Impact Analysis Agent", description: "Estimates affected users, services and revenue." },
  { id: "solution", name: "Solution Recommendation Agent", description: "Proposes recovery actions ranked by risk." },
  { id: "recovery", name: "Recovery Agent", description: "Executes authorised recovery actions." },
  { id: "verification", name: "Verification Agent", description: "Confirms the service is healthy after recovery." },
  { id: "learning", name: "Learning Agent", description: "Records outcomes to improve future responses." },
  { id: "orchestrator", name: "Orchestrator Agent", description: "Selects which agents handle each incident." },
];

export const demoAgents = (): Agent[] =>
  agentRoster.map((a) => ({ ...a, status: "Idle", currentTask: null, durationMs: null, lastActivity: null }));

export const demoMetrics = (): MetricPoint[] =>
  Array.from({ length: 12 }, (_, i) => ({
    time: `${String(i * 2).padStart(2, "0")}:00`,
    responseMs: [182, 176, 190, 210, 205, 240, 228, 196, 188, 214, 230, 201][i] ?? 200,
    errorRate: [0.4, 0.3, 0.5, 0.9, 0.6, 1.4, 1.1, 0.5, 0.4, 0.7, 0.9, 0.5][i] ?? 0.5,
    cpu: [38, 35, 41, 52, 49, 63, 58, 44, 40, 47, 55, 46][i] ?? 45,
    memory: [56, 55, 58, 61, 60, 68, 66, 59, 57, 60, 63, 60][i] ?? 60,
    incidents: [0, 0, 1, 1, 0, 2, 1, 0, 0, 1, 1, 0][i] ?? 0,
  }));

const serviceNames = ["api-gateway", "catalog-service", "cart-service", "order-service", "payment-gateway", "auth-service", "inventory-service", "media-cdn", "notification-service", "primary-database"];

export const demoHealth = (injected: ScenarioId[]): HealthSummary => {
  const affected = new Set(scenarios.filter((s) => injected.includes(s.id)).map((s) => s.service));
  const services = serviceNames.map((name) => ({
    name,
    status: affected.has(name) ? ("down" as const) : ("healthy" as const),
    latencyMs: affected.has(name) ? null : 120 + name.length * 4,
    uptimePct: affected.has(name) ? null : 99.9,
  }));
  return {
    status: injected.length ? "degraded" : "healthy",
    apiAvailabilityPct: injected.length ? 99.9 - injected.length * 4 : 99.9,
    avgResponseMs: injected.includes("high-latency") ? 3200 : 201,
    errorRatePct: injected.length ? 0.5 + injected.length * 3 : 0.5,
    cpuPct: 46,
    memoryPct: 60,
    activeIncidents: injected.length,
    services,
  };
};

export const demoIncidents = (injected: { id: ScenarioId; injectedAt: string }[]): Incident[] =>
  injected.flatMap((f) => {
    const s = scenarios.find((x) => x.id === f.id);
    return s
      ? [{ id: `local-${s.id}`, title: s.name, service: s.service, severity: "high" as const, status: "detected" as const, detectedAt: f.injectedAt }]
      : [];
  });

// Without the backend, only the locally observable steps are filled; nothing is marked resolved.
export const demoExecution = (incident: Incident): RecoveryExecution => ({
  id: `exec-${incident.id}`,
  incidentId: incident.id,
  selectedAgents: [],
  evidence: [`Demo fault injected on ${incident.service} at ${new Date(incident.detectedAt).toLocaleTimeString()}`],
  rootCause: null,
  recommendation: null,
  action: null,
  verification: null,
  startedAt: incident.detectedAt,
  steps: [
    { id: "detected", label: "Incident detected", state: "done", at: incident.detectedAt, detail: "Detected locally by the demo storefront." },
    { id: "evidence", label: "Evidence collected", state: "done", detail: "Injected scenario recorded as evidence." },
    { id: "investigation", label: "Root cause investigation", state: "pending", detail: "Awaiting Sentinel backend." },
    { id: "agents", label: "Relevant agents selected", state: "pending" },
    { id: "recommendation", label: "Recovery recommendation generated", state: "pending" },
    { id: "approval", label: "Approval if required", state: "pending" },
    { id: "action", label: "Recovery action executed", state: "pending" },
    { id: "verification", label: "Service health verified", state: "pending" },
    { id: "outcome", label: "Incident resolved or escalated", state: "pending" },
  ],
});
