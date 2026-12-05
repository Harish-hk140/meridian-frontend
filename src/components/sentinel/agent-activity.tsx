import { useAgents } from "@/lib/sentinel/hooks";
import type { AgentStatus } from "@/lib/sentinel/types";
import { formatDate } from "@/lib/format";
import { SourceBadge } from "./source-badge";
import { cn } from "@/lib/utils";

const tone: Record<AgentStatus, string> = {
  Idle: "bg-sentinel-border text-sentinel-muted",
  Active: "bg-sentinel-accent/20 text-sentinel-accent",
  Completed: "bg-success/20 text-success",
  Failed: "bg-destructive/20 text-destructive",
};

export function AgentActivity({ compact = false }: { compact?: boolean }) {
  const agents = useAgents();
  if (agents.isPending) return <p className="text-sm text-sentinel-muted">Loading agents…</p>;
  const list = agents.data?.data ?? [];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Agent activity</p>
        <SourceBadge source={agents.data?.source} />
      </div>
      {agents.data?.source === "demo" && (
        <p className="text-xs text-sentinel-muted">Agents are selected by the Sentinel backend per incident. Until it connects, every agent shows as Idle.</p>
      )}
      <div className={cn("grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3")}>
        {list.map((a) => (
          <div key={a.id} className="rounded-md border border-sentinel-border bg-sentinel-panel p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium">{a.name}</p>
              <span className={cn("flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold", tone[a.status])}>
                {a.status === "Active" && <span className="size-1.5 animate-pulse rounded-full bg-sentinel-accent" />}
                {a.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-sentinel-muted">{a.description}</p>
            <dl className="mt-2 grid grid-cols-3 gap-1 text-[11px]">
              <div><dt className="text-sentinel-muted">Task</dt><dd className="truncate">{a.currentTask ?? "—"}</dd></div>
              <div><dt className="text-sentinel-muted">Duration</dt><dd>{a.durationMs != null ? `${(a.durationMs / 1000).toFixed(1)} s` : "—"}</dd></div>
              <div><dt className="text-sentinel-muted">Last activity</dt><dd className="truncate">{a.lastActivity ? formatDate(a.lastActivity) : "—"}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
