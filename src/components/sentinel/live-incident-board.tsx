/**
 * LiveIncidentBoard – real-time visual dashboard.
 *
 * Key behaviours:
 * - Service cards show red/pulsing when down, then animate to green when resolved
 * - When pipeline hits 100%, the service card flips to "✓ FIXED" with green glow
 * - Faults are auto-cleared in localStorage when backend marks incident resolved
 * - "Error Fixed" banner slides in and stays visible for 8 seconds
 * - Live event log shows every agent step in real time
 */
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Activity, CheckCircle2, Cpu, Database, Globe,
  Lock, Mail, Package, Server, ShieldCheck,
  Truck, Wifi, XCircle, Zap, PartyPopper,
} from "lucide-react";
import { useHealth, useIncidents, useRecoveries } from "@/lib/sentinel/hooks";
import { useSentinelEvents } from "@/lib/sentinel/realtime";
import { useFaults } from "@/lib/faults";
import type { RecoveryExecution, TimelineStep } from "@/lib/sentinel/types";
import type { ScenarioId } from "@/lib/scenarios";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/format";

// ── Service → icon map ────────────────────────────────────────────────────────
const SERVICE_ICONS: Record<string, React.ElementType> = {
  "api-gateway":          Globe,
  "catalog-service":      Package,
  "cart-service":         Truck,
  "order-service":        CheckCircle2,
  "payment-gateway":      Zap,
  "auth-service":         Lock,
  "inventory-service":    Database,
  "media-cdn":            Wifi,
  "notification-service": Mail,
  "primary-database":     Server,
};

// ── Service → fault ID map (to auto-clear faults on resolution) ────────────────
const SERVICE_TO_FAULT: Record<string, ScenarioId> = {
  "catalog-service":    "product-api",
  "payment-gateway":    "payment-gateway",
  "api-gateway":        "high-latency",
  "primary-database":   "database",
  "order-service":      "order-service",
  "cart-service":       "cart-api",
  "auth-service":       "auth",
  "inventory-service":  "inventory-sync",
  "media-cdn":          "image-cdn",
  "notification-service": "notification",
};

const AGENT_COLORS: Record<string, string> = {
  "log-analysis": "bg-blue-500",
  "root-cause":   "bg-purple-500",
  "impact":       "bg-orange-500",
  "solution":     "bg-cyan-500",
  "recovery":     "bg-yellow-500",
  "verification": "bg-green-500",
  "learning":     "bg-pink-500",
};

interface LiveEvent {
  id: string;
  type: string;
  message: string;
  at: string;
  service?: string | undefined;
}

interface FixedBanner {
  id: string;
  service: string;
  message: string;
}

export function LiveIncidentBoard() {
  const health     = useHealth();
  const incidents  = useIncidents();
  const recoveries = useRecoveries();
  const { reset: clearFault } = useFaults();

  const [liveEvents,     setLiveEvents]     = useState<LiveEvent[]>([]);
  const [activeAgents,   setActiveAgents]   = useState<Record<string, string>>({});
  const [fixedServices,  setFixedServices]  = useState<Set<string>>(new Set());
  const [fixedBanners,   setFixedBanners]   = useState<FixedBanner[]>([]);
  const eventLogRef = useRef<HTMLDivElement>(null);

  // Called whenever a service is confirmed resolved
  const onServiceFixed = useCallback((service: string, incidentTitle?: string) => {
    // 1. Turn service card green
    setFixedServices(prev => new Set([...prev, service]));

    // 2. Auto-clear the localStorage fault so the storefront works again
    const faultId = SERVICE_TO_FAULT[service];
    if (faultId) clearFault(faultId);

    // 3. Show fixed banner
    const banner: FixedBanner = {
      id: `${Date.now()}-${service}`,
      service,
      message: incidentTitle
        ? `${incidentTitle} resolved — service restored`
        : `${service} error fixed — service restored`,
    };
    setFixedBanners(prev => [banner, ...prev].slice(0, 5));

    // 4. Remove banner after 8 seconds
    setTimeout(() => {
      setFixedBanners(prev => prev.filter(b => b.id !== banner.id));
    }, 8000);

    // 5. Remove green glow after 15 seconds (service stays green via health poll)
    setTimeout(() => {
      setFixedServices(prev => { const n = new Set(prev); n.delete(service); return n; });
    }, 15000);
  }, [clearFault]);

  // WebSocket event handler
  useSentinelEvents((event) => {
    const p = (event.payload ?? {}) as Record<string, string>;
    let message = "";

    if (event.type === "incident_detected") {
      message = `🚨 Incident detected on ${p["service"] ?? ""}`;

    } else if (event.type === "agent_step") {
      const agentId = p["agentId"] ?? "";
      const status  = p["status"]  ?? "";
      const detail  = p["detail"]  ?? "";
      if (status === "running") {
        setActiveAgents(prev => ({ ...prev, [agentId]: detail }));
        message = `🤖 ${agentId.replace(/-/g, " ")} running`;
      } else if (status === "completed") {
        setActiveAgents(prev => { const n = { ...prev }; delete n[agentId]; return n; });
        message = `✅ ${agentId.replace(/-/g, " ")} completed`;
      } else if (status === "failed") {
        setActiveAgents(prev => { const n = { ...prev }; delete n[agentId]; return n; });
        message = `❌ ${agentId.replace(/-/g, " ")} failed`;
      }

    } else if (event.type === "log_analysis_complete") {
      message = `📋 Log analysis: ${p["evidenceCount"] ?? "?"} evidence items`;
    } else if (event.type === "root_cause_identified") {
      message = `🔍 Root cause confirmed (${p["confidence"] ?? "??"} confidence)`;
    } else if (event.type === "recovery_action_executed") {
      message = `🔧 Recovery executed on ${p["service"] ?? ""}`;
    } else if (event.type === "verification_complete") {
      message = `🏥 Verification ${p["success"] === "true" ? "✅ passed" : "❌ failed"}`;

    } else if (event.type === "incident_resolved") {
      const svc = p["service"] ?? "";
      message = `🎉 ${svc || "Service"} RESOLVED — error fixed!`;
      // Handle "all" service (force-resolve button)
      if (svc === "all") {
        // Resolve all currently down services
        const h = health.data?.data;
        h?.services.filter(s => s.status === "down" || s.status === "degraded")
          .forEach(s => onServiceFixed(s.name, p["message"]));
      } else if (svc) {
        onServiceFixed(svc, p["message"]);
      }

    } else if (event.type === "incident_escalated") {
      message = `⚠️ ${p["service"] ?? ""} escalated — manual intervention needed`;
    }

    if (message) {
      setLiveEvents(prev => [{
        id: `${Date.now()}-${Math.random()}`,
        type: event.type,
        message,
        at: new Date().toISOString(),
        service: p["service"],
      }, ...prev].slice(0, 50));
    }
  });

  // Also watch recovery list — when all steps are done, trigger fix
  const recoveryList = recoveries.data?.data ?? [];
  useEffect(() => {
    recoveryList.forEach(exec => {
      if (!exec.steps.length) return;
      const allDone = exec.steps.every(s => s.state === "done");
      const hasFailure = exec.steps.some(s => s.state === "failed");
      if (allDone && !hasFailure) {
        // Find the incident's service from incidents list
        const incidentList = incidents.data?.data ?? [];
        const incident = incidentList.find(i => i.id === exec.incidentId);
        if (incident && !fixedServices.has(incident.service)) {
          onServiceFixed(incident.service, incident.title);
        }
      }
    });
  }, [recoveryList, incidents.data?.data, fixedServices, onServiceFixed]);

  const h = health.data?.data;
  const incidentList = incidents.data?.data ?? [];
  const activeIncidentCount = incidentList.filter(
    i => !["resolved","escalated"].includes(i.status)
  ).length;

  return (
    <div className="space-y-5">

      {/* ── Fixed banners ───────────────────────────────────────────────────── */}
      {fixedBanners.map(banner => (
        <div
          key={banner.id}
          className="flex items-center gap-3 rounded-xl border border-success/40 bg-success/10 px-4 py-3 animate-fade-up"
        >
          <PartyPopper className="size-5 text-success shrink-0" />
          <div>
            <p className="text-sm font-semibold text-success">✅ Error Fixed!</p>
            <p className="text-xs text-success/80">{banner.message}</p>
          </div>
          <button
            onClick={() => setFixedBanners(prev => prev.filter(b => b.id !== banner.id))}
            className="ml-auto text-success/60 hover:text-success text-lg leading-none"
          >×</button>
        </div>
      ))}

      {/* ── Status bar ──────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className={cn(
          "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-500",
          activeIncidentCount > 0
            ? "bg-destructive/20 text-destructive border border-destructive/30"
            : "bg-success/20 text-success border border-success/30"
        )}>
          <span className={cn(
            "size-2.5 rounded-full",
            activeIncidentCount > 0 ? "bg-destructive animate-pulse" : "bg-success"
          )} />
          {activeIncidentCount > 0
            ? `${activeIncidentCount} Active Incident${activeIncidentCount > 1 ? "s" : ""} — Agents Fixing…`
            : "✅ All Systems Operational"}
        </div>
        {Object.keys(activeAgents).length > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-sentinel-accent/30 bg-sentinel-accent/10 px-4 py-2 text-sm font-semibold text-sentinel-accent">
            <Cpu className="size-4 animate-spin" />
            {Object.keys(activeAgents).length} Agent{Object.keys(activeAgents).length > 1 ? "s" : ""} Running
          </div>
        )}
      </div>

      {/* ── Live service status grid ────────────────────────────────────────── */}
      <div>
        <p className="mb-3 text-xs font-semibold text-sentinel-muted uppercase tracking-wide">
          Live Service Status
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {(h?.services ?? []).map(svc => {
            const Icon = SERVICE_ICONS[svc.name] ?? Activity;
            const isFixed   = fixedServices.has(svc.name);
            const isDown    = !isFixed && (svc.status === "down" || svc.status === "degraded");
            const isHealthy = !isDown;
            return (
              <div
                key={svc.name}
                className={cn(
                  "relative overflow-hidden rounded-xl border p-3 transition-all duration-700",
                  isFixed  ? "border-success bg-success/10 shadow-lg shadow-success/20 scale-[1.03]" :
                  isDown   ? "border-destructive/60 bg-destructive/10" :
                             "border-sentinel-border bg-sentinel-panel"
                )}
              >
                {/* Pulsing red bg when down */}
                {isDown && (
                  <div className="absolute inset-0 bg-destructive/5 animate-pulse" />
                )}
                {/* Green shine when just fixed */}
                {isFixed && (
                  <div className="absolute inset-0 bg-gradient-to-br from-success/20 to-transparent animate-pulse" />
                )}

                <div className="relative flex items-center justify-between">
                  <Icon className={cn(
                    "size-4 transition-colors duration-500",
                    isFixed ? "text-success" : isDown ? "text-destructive" : "text-sentinel-accent"
                  )} />
                  <span className={cn(
                    "size-2.5 rounded-full transition-all duration-500",
                    isFixed ? "bg-success shadow-sm shadow-success" :
                    isDown  ? "bg-destructive animate-ping" :
                              "bg-success"
                  )} />
                </div>

                <p className="relative mt-2 text-xs font-semibold leading-tight truncate">
                  {svc.name}
                </p>
                <p className={cn(
                  "relative mt-1 text-[10px] font-bold uppercase transition-colors duration-500",
                  isFixed ? "text-success" : isDown ? "text-destructive" : "text-sentinel-muted"
                )}>
                  {isFixed ? "✓ FIXED" : isDown ? "⚠ DOWN" : `${svc.latencyMs ?? 0}ms`}
                </p>

                {/* Fixing progress indicator */}
                {isDown && Object.keys(activeAgents).length > 0 && (
                  <div className="relative mt-2 h-1 rounded-full bg-destructive/20 overflow-hidden">
                    <div className="h-full bg-sentinel-accent rounded-full animate-[progress_2s_ease-in-out_infinite]"
                         style={{ width: "60%" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Recovery pipelines ──────────────────────────────────────────────── */}
      {recoveryList.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-semibold text-sentinel-muted uppercase tracking-wide">
            Recovery Pipeline
          </p>
          <div className="space-y-3">
            {recoveryList.slice(0, 4).map(exec => {
              const incident = incidentList.find(i => i.id === exec.incidentId);
              const isFixed = fixedServices.has(incident?.service ?? "");
              return (
                <IncidentPipelineCard
                  key={exec.id}
                  exec={exec}
                  title={incident?.title}
                  service={incident?.service}
                  activeAgents={activeAgents}
                  isFixed={isFixed}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* ── Active agents ───────────────────────────────────────────────────── */}
      {Object.keys(activeAgents).length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-sentinel-muted uppercase tracking-wide">
            Agents Working Now
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeAgents).map(([agentId]) => (
              <div key={agentId}
                className="flex items-center gap-2 rounded-full border border-sentinel-accent/40 bg-sentinel-accent/10 px-3 py-1.5"
              >
                <span className={cn("size-2 rounded-full animate-pulse",
                  AGENT_COLORS[agentId] ?? "bg-sentinel-accent")} />
                <span className="text-xs font-medium text-sentinel-accent">
                  {agentId.replace(/-/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Live event log ──────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-sentinel-muted uppercase tracking-wide">
            Live Event Log
          </p>
          <span className="flex items-center gap-1 text-[10px] text-success">
            <span className="size-1.5 rounded-full bg-success animate-pulse" /> LIVE
          </span>
        </div>
        <div
          ref={eventLogRef}
          className="h-44 overflow-y-auto rounded-xl border border-sentinel-border bg-black/40 p-3 font-mono text-xs space-y-0.5"
        >
          {liveEvents.length === 0 ? (
            <p className="text-sentinel-muted italic">
              Waiting for events… inject a demo scenario or use the storefront to trigger an error.
            </p>
          ) : (
            liveEvents.map(ev => (
              <div key={ev.id} className="flex gap-2 items-baseline animate-fade-up">
                <span className="text-sentinel-muted shrink-0 text-[10px]">
                  {formatTime(ev.at)}
                </span>
                <span className={cn(
                  "leading-relaxed",
                  ev.type === "incident_resolved"  ? "text-green-400 font-semibold" :
                  ev.type === "incident_detected"  ? "text-red-400 font-semibold" :
                  ev.type === "incident_escalated" ? "text-orange-400" :
                  ev.message.includes("failed")    ? "text-red-400" :
                  ev.message.includes("completed") ? "text-green-300" :
                  "text-slate-300"
                )}>
                  {ev.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Pipeline card ─────────────────────────────────────────────────────────────

function IncidentPipelineCard({
  exec, title, service, activeAgents, isFixed,
}: {
  exec: RecoveryExecution;
  title?: string | undefined;
  service?: string | undefined;
  activeAgents: Record<string, string>;
  isFixed: boolean;
}) {
  const doneCount  = exec.steps.filter(s => s.state === "done").length;
  const totalCount = exec.steps.length || 9;
  const rawPct     = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const pct        = isFixed ? 100 : rawPct;
  const hasFailure = !isFixed && exec.steps.some(s => s.state === "failed");
  const isComplete = pct === 100;

  return (
    <div className={cn(
      "rounded-xl border p-4 transition-all duration-700",
      isComplete && !hasFailure
        ? "border-success/50 bg-success/5 shadow-md shadow-success/10"
        : hasFailure
        ? "border-destructive/40 bg-destructive/5"
        : "border-sentinel-accent/20 bg-sentinel-panel/80"
    )}>
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className={cn(
            "size-4 shrink-0 transition-colors duration-500",
            isComplete && !hasFailure ? "text-success" :
            hasFailure               ? "text-destructive" :
                                       "text-sentinel-accent"
          )} />
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">
              {title ?? exec.incidentId.slice(0, 20) + "…"}
            </p>
            {service && (
              <p className="text-[10px] text-sentinel-muted">{service}</p>
            )}
          </div>
        </div>
        <span className={cn(
          "shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full transition-all duration-500",
          isComplete && !hasFailure
            ? "bg-success/20 text-success border border-success/30"
            : hasFailure
            ? "bg-destructive/20 text-destructive"
            : "bg-sentinel-accent/15 text-sentinel-accent animate-pulse"
        )}>
          {isComplete && !hasFailure ? "✅ RESOLVED" :
           hasFailure                ? "⚠ ESCALATED" :
                                       `${pct}%`}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3 h-2.5 rounded-full bg-sentinel-border/60 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-1000",
            isComplete && !hasFailure
              ? "bg-gradient-to-r from-success to-green-400 shadow-sm shadow-success/50"
              : hasFailure
              ? "bg-destructive"
              : "bg-gradient-to-r from-sentinel-accent to-blue-400"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Step dots */}
      <div className="flex gap-1.5 flex-wrap">
        {exec.steps.map(step => (
          <StepDot
            key={step.id}
            step={step}
            isAgentActive={!!activeAgents[step.id]}
            forceComplete={isFixed}
          />
        ))}
      </div>

      {/* Root cause */}
      {exec.rootCause && (
        <p className="mt-3 text-[11px] text-sentinel-muted border-t border-sentinel-border/50 pt-2 line-clamp-2">
          <span className="font-medium text-sentinel-foreground">Root cause: </span>
          {exec.rootCause}
        </p>
      )}
    </div>
  );
}

function StepDot({
  step, isAgentActive, forceComplete,
}: {
  step: TimelineStep;
  isAgentActive: boolean;
  forceComplete: boolean;
}) {
  const isRunning  = !forceComplete && (step.state === "running" || isAgentActive);
  const isDone     = forceComplete || step.state === "done";
  const isFailed   = !forceComplete && step.state === "failed";

  return (
    <div className="group relative">
      <div className={cn(
        "size-5 rounded-full border-2 flex items-center justify-center transition-all duration-500",
        isDone    ? "border-success bg-success/20 shadow-sm shadow-success/30" :
        isRunning ? "border-sentinel-accent bg-sentinel-accent/20 animate-pulse scale-110" :
        isFailed  ? "border-destructive bg-destructive/20" :
                    "border-sentinel-border/50 bg-transparent"
      )}>
        {isDone    && <CheckCircle2 className="size-3 text-success" />}
        {isRunning && <span className="size-1.5 rounded-full bg-sentinel-accent animate-ping" />}
        {isFailed  && <XCircle className="size-3 text-destructive" />}
      </div>
      {/* Tooltip */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 hidden group-hover:block z-20 whitespace-nowrap rounded-md bg-black/90 px-2 py-1 text-[10px] text-white shadow-xl">
        {step.label}
        {step.detail && <div className="text-slate-400 max-w-48 whitespace-normal">{step.detail}</div>}
      </div>
    </div>
  );
}
