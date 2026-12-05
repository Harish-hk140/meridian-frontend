import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ShieldCheck, Zap } from "lucide-react";
import { MonitorPanel } from "@/components/sentinel/monitor-panel";
import { AgentActivity } from "@/components/sentinel/agent-activity";
import { LiveIncidentBoard } from "@/components/sentinel/live-incident-board";
import { useSentinelEvents, type SocketState } from "@/lib/sentinel/realtime";
import { useSentinelLiveUpdates } from "@/lib/sentinel/hooks";
import { SENTINEL_API_URL, sentinelApi } from "@/lib/sentinel/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sentinel")({
  head: () => ({
    meta: [
      { title: "Sentinel console — Autonomous operations" },
      { name: "description", content: "Monitor application health, agents and recovery timelines with Sentinel." },
      { property: "og:title", content: "Sentinel console — Autonomous operations" },
      { property: "og:description", content: "Monitor application health, agents and recovery timelines with Sentinel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SentinelPage,
});

function SentinelPage() {
  const ws = useSentinelEvents();
  useSentinelLiveUpdates();
  const qc = useQueryClient();
  const [resolving, setResolving] = useState(false);

  async function forceResolveAll() {
    setResolving(true);
    try {
      const r = await sentinelApi.post<{ fixed: number }>("/api/demo/force-resolve");
      toast.success(`✅ ${r.data.fixed} incident(s) resolved`, {
        description: "All incidents marked resolved. Sentinel pipeline complete.",
        duration: 6000,
      });
      void qc.invalidateQueries({ queryKey: ["sentinel"] });
    } catch {
      toast.error("Could not force-resolve — is the backend running?");
    } finally {
      setResolving(false);
    }
  }

  return (
    <div className="bg-sentinel text-sentinel-foreground min-h-screen">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-lg bg-sentinel-panel">
              <ShieldCheck className="size-6 text-sentinel-accent" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold">Sentinel console</h1>
              <p className="text-sm text-sentinel-muted">
                Autonomous operations for the Meridian storefront
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 rounded-md border border-sentinel-border px-2.5 py-1.5">
              <span className={cn(
                "size-2 rounded-full",
                ws === "open"       ? "bg-success animate-pulse" :
                ws === "connecting" ? "bg-warning animate-pulse" :
                "bg-destructive"
              )} />
              {ws === "open" ? "Live" : ws === "connecting" ? "Connecting…" : "Disconnected"}
              {ws === "open" && (
                <span className="ml-1 text-success font-medium">● LIVE</span>
              )}
            </span>
            <Link
              to="/demo-controls"
              className="rounded-md bg-sentinel-accent px-3 py-1.5 font-medium text-sentinel"
            >
              Demo controls
            </Link>
            <button
              onClick={() => void forceResolveAll()}
              disabled={resolving}
              className="flex items-center gap-1.5 rounded-md bg-success px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
            >
              <Zap className="size-3.5" />
              {resolving ? "Resolving…" : "Force Resolve All"}
            </button>
          </div>
        </div>

        {/* ── Two-column layout ───────────────────────────────────────────── */}
        <div className="grid gap-6 lg:grid-cols-3">

          {/* Left: Live incident board (takes 2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            <SectionCard title="Live Incident Monitor" live>
              <LiveIncidentBoard />
            </SectionCard>
          </div>

          {/* Right: Agent activity (1/3 width) */}
          <div className="space-y-6">
            <SectionCard title="Agent Activity">
              <AgentActivity compact />
            </SectionCard>
          </div>
        </div>

        {/* ── Full-width health panel ─────────────────────────────────────── */}
        <SectionCard title="Application Health & Metrics">
          <MonitorPanel />
        </SectionCard>

      </div>
    </div>
  );
}

function SectionCard({
  title,
  live,
  children,
}: {
  title: string;
  live?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-sentinel-border bg-sentinel-panel/50 p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-sentinel-muted">
          {title}
        </h2>
        {live && (
          <span className="flex items-center gap-1.5 rounded-full bg-success/10 border border-success/30 px-2.5 py-0.5 text-[10px] font-bold text-success uppercase">
            <span className="size-1.5 rounded-full bg-success animate-pulse" />
            Live
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
