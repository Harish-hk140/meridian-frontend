export type DataSource = "live" | "demo";
export type HealthState = "healthy" | "degraded" | "down" | "unknown";
export type AgentStatus = "Idle" | "Active" | "Completed" | "Failed";
export type IncidentStatus = "detected" | "investigating" | "recovering" | "verifying" | "resolved" | "escalated";

export interface ServiceHealth {
  name: string;
  status: HealthState;
  latencyMs: number | null;
  uptimePct: number | null;
}

export interface MetricPoint {
  time: string;
  responseMs: number;
  errorRate: number;
  cpu: number;
  memory: number;
  incidents: number;
}

export interface HealthSummary {
  status: HealthState;
  apiAvailabilityPct: number;
  avgResponseMs: number;
  errorRatePct: number;
  cpuPct: number;
  memoryPct: number;
  activeIncidents: number;
  services: ServiceHealth[];
}

export interface Incident {
  id: string;
  title: string;
  service: string;
  severity: "low" | "medium" | "high" | "critical";
  status: IncidentStatus;
  detectedAt: string;
  resolvedAt?: string;
  rootCause?: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: AgentStatus;
  currentTask: string | null;
  durationMs: number | null;
  lastActivity: string | null;
}

export type TimelineStepId =
  | "detected" | "evidence" | "investigation" | "agents" | "recommendation"
  | "approval" | "action" | "verification" | "outcome";

export interface TimelineStep {
  id: TimelineStepId;
  label: string;
  state: "pending" | "running" | "done" | "failed" | "skipped";
  at?: string;
  detail?: string;
}

export interface RecoveryExecution {
  id: string;
  incidentId: string;
  selectedAgents: string[];
  evidence: string[];
  rootCause: string | null;
  recommendation: string | null;
  action: string | null;
  verification: { success: boolean; message: string } | null;
  steps: TimelineStep[];
  startedAt: string;
}

export interface ChatReply {
  message: string;
  incidentId?: string;
}

export interface Sourced<T> {
  source: DataSource;
  data: T;
}
