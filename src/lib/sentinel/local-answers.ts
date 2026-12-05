import { scenarios, type ScenarioId } from "../scenarios";

const NOTE = "The Sentinel backend is not connected, so this answer comes from the local demo state only. No agents were run and no recovery was performed.";

const ask: Record<string, ScenarioId[]> = {
  product: ["product-api", "database", "image-cdn", "inventory-sync"],
  payment: ["payment-gateway", "order-service"],
  slow: ["high-latency", "database"],
};

export function localAnswer(question: string, active: ScenarioId[]): string {
  const q = question.toLowerCase();
  const list = (ids: ScenarioId[]) =>
    scenarios.filter((s) => ids.includes(s.id) && active.includes(s.id)).map((s) => `• ${s.name} on ${s.service}: ${s.effect}`);

  let body: string;
  if (q.includes("agent")) body = "No agents are active. The backend orchestrator selects agents per incident.";
  else if (q.includes("recovery") || q.includes("history")) body = "No recovery executions are recorded locally. Recovery history comes from the backend.";
  else if (q.includes("root cause")) {
    const l = list(active);
    body = l.length ? `Root-cause analysis needs the backend. Locally injected faults that are likely related:\n${l.join("\n")}` : "There is no open incident to investigate.";
  } else {
    const key = q.includes("product") ? "product" : q.includes("pay") ? "payment" : q.includes("slow") || q.includes("latency") ? "slow" : null;
    const l = key ? list(ask[key] ?? []) : list(active);
    if (l.length) body = `Active demo faults:\n${l.join("\n")}`;
    else body = key ? "No injected demo fault matches this symptom. The storefront appears healthy locally." : "No demo faults are injected. All storefront services appear healthy locally.";
  }
  return `${body}\n\n${NOTE}`;
}
