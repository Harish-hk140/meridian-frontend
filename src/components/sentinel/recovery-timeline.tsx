import { Check, Circle, Loader2, X } from "lucide-react";
import { useRecoveries } from "@/lib/sentinel/hooks";
import type { RecoveryExecution, TimelineStep } from "@/lib/sentinel/types";
import { SourceBadge } from "./source-badge";
import { cn } from "@/lib/utils";

export function RecoveryTimelines() {
  const rec = useRecoveries();
  if (rec.isPending) return <p className="text-sm text-sentinel-muted">Loading recovery history…</p>;
  const list = rec.data?.data ?? [];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Autonomous recovery timeline</p>
        <SourceBadge source={rec.data?.source} />
      </div>
      {list.length === 0 ? (
        <p className="rounded-md border border-sentinel-border bg-sentinel-panel p-4 text-sm text-sentinel-muted">No incidents are being processed. Inject a scenario from the Demo Control Panel to see one appear.</p>
      ) : (
        list.map((e) => <Timeline key={e.id} exec={e} />)
      )}
    </div>
  );
}

function StepIcon({ state }: { state: TimelineStep["state"] }) {
  const base = "grid size-6 shrink-0 place-items-center rounded-full border";
  if (state === "done") return <span className={cn(base, "border-success bg-success/20 text-success")}><Check className="size-3.5" /></span>;
  if (state === "running") return <span className={cn(base, "border-sentinel-accent text-sentinel-accent")}><Loader2 className="size-3.5 animate-spin" /></span>;
  if (state === "failed") return <span className={cn(base, "border-destructive bg-destructive/20 text-destructive")}><X className="size-3.5" /></span>;
  return <span className={cn(base, "border-sentinel-border text-sentinel-muted")}><Circle className="size-2" /></span>;
}

function Timeline({ exec }: { exec: RecoveryExecution }) {
  const verified = exec.verification?.success === true;
  return (
    <div className="rounded-md border border-sentinel-border bg-sentinel-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Incident {exec.incidentId}</p>
        <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase", verified ? "bg-success/20 text-success" : "bg-warning/20 text-warning")}>
          {verified ? "Resolved (verified)" : exec.verification ? "Escalated" : "Open"}
        </span>
      </div>
      <ol className="mt-4 space-y-0">
        {exec.steps.map((s, i) => (
          <li key={s.id} className="animate-fade-up relative flex gap-3 pb-4" style={{ animationDelay: `${i * 60}ms` }}>
            {i < exec.steps.length - 1 && <span className="absolute left-3 top-6 h-full w-px bg-sentinel-border" />}
            <StepIcon state={s.state} />
            <div className="min-w-0">
              <p className={cn("text-sm", s.state === "pending" && "text-sentinel-muted")}>{s.label}</p>
              {s.detail && <p className="text-xs text-sentinel-muted">{s.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
      <dl className="grid gap-2 border-t border-sentinel-border pt-3 text-xs sm:grid-cols-2">
        <Field k="Selected agents" v={exec.selectedAgents.length ? exec.selectedAgents.join(", ") : null} />
        <Field k="Evidence" v={exec.evidence.length ? exec.evidence.join("; ") : null} />
        <Field k="Root cause" v={exec.rootCause} />
        <Field k="Recommended solution" v={exec.recommendation} />
        <Field k="Recovery action" v={exec.action} />
        <Field k="Verification result" v={exec.verification?.message ?? null} />
      </dl>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string | null }) {
  return (
    <div>
      <dt className="text-sentinel-muted">{k}</dt>
      <dd>{v ?? "Awaiting Sentinel backend"}</dd>
    </div>
  );
}
