import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHealth, useIncidents, useMetrics } from "@/lib/sentinel/hooks";
import type { HealthState } from "@/lib/sentinel/types";
import { formatDate } from "@/lib/format";
import { SourceBadge } from "./source-badge";
import { cn } from "@/lib/utils";

const dot: Record<HealthState, string> = { healthy: "bg-success", degraded: "bg-warning", down: "bg-destructive", unknown: "bg-sentinel-muted" };

export function MonitorPanel({ compact = false }: { compact?: boolean }) {
  const health = useHealth();
  const metrics = useMetrics();
  const incidents = useIncidents();
  const h = health.data?.data;

  if (health.isPending) return <p className="p-4 text-sm text-sentinel-muted">Loading health…</p>;
  if (!h) return <p className="p-4 text-sm text-destructive">Health data could not be loaded.</p>;

  const stats = [
    ["Status", h.status],
    ["API availability", `${h.apiAvailabilityPct.toFixed(1)}%`],
    ["Avg response", `${h.avgResponseMs} ms`],
    ["Error rate", `${h.errorRatePct.toFixed(1)}%`],
    ["Active incidents", String(h.activeIncidents)],
    ["CPU", `${h.cpuPct}%`],
    ["Memory", `${h.memoryPct}%`],
  ] as const;

  const charts = metrics.data?.data ?? [];
  const axis = { stroke: "var(--sentinel-muted)", fontSize: 10, tickLine: false, axisLine: false };
  const tip = { contentStyle: { background: "var(--sentinel-panel)", border: "1px solid var(--sentinel-border)", fontSize: 12, color: "var(--sentinel-foreground)" } };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Application health</p>
        <SourceBadge source={health.data?.source} />
      </div>
      <div className={cn("grid gap-2", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7")}>
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-md border border-sentinel-border bg-sentinel-panel p-3">
            <p className="text-[11px] text-sentinel-muted">{k}</p>
            <p className={cn("mt-1 flex items-center gap-1.5 font-semibold", k === "Status" && "capitalize")}>
              {k === "Status" && <span className={cn("size-2 rounded-full", dot[h.status])} />}
              {v}
            </p>
          </div>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Service health</p>
        <div className={cn("grid gap-1.5", compact ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-5")}>
          {h.services.map((s) => (
            <div key={s.name} className="flex items-center justify-between rounded-md border border-sentinel-border bg-sentinel-panel px-3 py-2 text-xs">
              <span className="flex items-center gap-2"><span className={cn("size-2 rounded-full", dot[s.status])} />{s.name}</span>
              <span className="text-sentinel-muted">{s.latencyMs ? `${s.latencyMs} ms` : s.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Trends (last 24 h)</p>
        <SourceBadge source={metrics.data?.source} />
      </div>
      <div className={cn("grid gap-3", compact ? "grid-cols-1" : "md:grid-cols-2")}>
        <ChartBox title="API response time (ms)">
          <LineChart data={charts}><CartesianGrid stroke="var(--sentinel-border)" vertical={false} /><XAxis dataKey="time" {...axis} /><YAxis width={32} {...axis} /><Tooltip {...tip} /><Line type="monotone" dataKey="responseMs" stroke="var(--sentinel-accent)" strokeWidth={2} dot={false} /></LineChart>
        </ChartBox>
        <ChartBox title="Error rate (%)">
          <AreaChart data={charts}><CartesianGrid stroke="var(--sentinel-border)" vertical={false} /><XAxis dataKey="time" {...axis} /><YAxis width={32} {...axis} /><Tooltip {...tip} /><Area type="monotone" dataKey="errorRate" stroke="var(--chart-3)" fill="var(--chart-3)" fillOpacity={0.2} /></AreaChart>
        </ChartBox>
        <ChartBox title="Resource utilisation (%)">
          <LineChart data={charts}><CartesianGrid stroke="var(--sentinel-border)" vertical={false} /><XAxis dataKey="time" {...axis} /><YAxis width={32} {...axis} /><Tooltip {...tip} /><Line dataKey="cpu" name="CPU" stroke="var(--sentinel-accent)" dot={false} /><Line dataKey="memory" name="Memory" stroke="var(--chart-4)" dot={false} /></LineChart>
        </ChartBox>
        <ChartBox title="Incident trend">
          <BarChart data={charts}><CartesianGrid stroke="var(--sentinel-border)" vertical={false} /><XAxis dataKey="time" {...axis} /><YAxis width={32} allowDecimals={false} {...axis} /><Tooltip {...tip} /><Bar dataKey="incidents" fill="var(--sentinel-accent)" radius={[3, 3, 0, 0]} /></BarChart>
        </ChartBox>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium">Incident history</p>
          <SourceBadge source={incidents.data?.source} />
        </div>
        {(incidents.data?.data.length ?? 0) === 0 ? (
          <p className="rounded-md border border-sentinel-border bg-sentinel-panel p-3 text-xs text-sentinel-muted">No incidents recorded.</p>
        ) : (
          <ul className="space-y-1.5">
            {incidents.data?.data.map((i) => (
              <li key={i.id} className="rounded-md border border-sentinel-border bg-sentinel-panel px-3 py-2 text-xs">
                <div className="flex justify-between gap-2"><span className="font-medium">{i.title}</span><span className="capitalize text-warning">{i.status}</span></div>
                <p className="mt-0.5 text-sentinel-muted">{i.service} · {formatDate(i.detectedAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ChartBox({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <div className="rounded-md border border-sentinel-border bg-sentinel-panel p-3">
      <p className="mb-2 text-xs text-sentinel-muted">{title}</p>
      <div className="h-36"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </div>
  );
}
