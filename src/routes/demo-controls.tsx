import { createFileRoute, Link } from "@tanstack/react-router";
import { FlaskConical, RotateCcw, Zap } from "lucide-react";
import { toast } from "sonner";
import { scenarios, type ScenarioId } from "@/lib/scenarios";
import { useFaults } from "@/lib/faults";
import { sentinelService } from "@/lib/sentinel/services";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo-controls")({
  head: () => ({
    meta: [
      { title: "Demo control panel — Sentinel" },
      { name: "description", content: "Inject and reset isolated failure scenarios in the demo storefront." },
      { property: "og:title", content: "Demo control panel — Sentinel" },
      { property: "og:description", content: "Inject and reset isolated failure scenarios in the demo storefront." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoControls,
});

function DemoControls() {
  const { faults, inject, reset, resetAll } = useFaults();

  // Inform the backend when it is running; the local simulation applies either way.
  const notify = (id: ScenarioId, kind: "inject" | "reset") =>
    (kind === "inject" ? sentinelService.injectScenario(id) : sentinelService.resetScenario(id)).then(
      () => true,
      () => false,
    );

  const onInject = async (id: ScenarioId, name: string) => {
    inject(id);
    const live = await notify(id, "inject");
    toast(`${name} injected`, { description: live ? "Sentinel backend notified." : "Local demo simulation only — backend not connected." });
  };
  const onReset = async (id: ScenarioId, name: string) => {
    reset(id);
    await notify(id, "reset");
    toast(`${name} reset`);
  };

  return (
    <div className="bg-sentinel text-sentinel-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold"><FlaskConical className="size-6 text-sentinel-accent" />Demo control panel</h1>
            <p className="mt-1 max-w-2xl text-sm text-sentinel-muted">Each scenario breaks one part of this demo storefront only, in this browser. No external service is touched. Until the Sentinel backend is connected, this is a local demo simulation.</p>
          </div>
          <div className="flex gap-2 text-sm">
            <Link to="/sentinel" className="rounded-md border border-sentinel-border px-3 py-1.5">Open console</Link>
            <button type="button" onClick={() => { resetAll(); toast("All scenarios reset"); }} disabled={faults.length === 0} className="rounded-md border border-sentinel-border px-3 py-1.5 disabled:opacity-40">Reset all</button>
          </div>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {scenarios.map((s, i) => {
            const f = faults.find((x) => x.id === s.id);
            return (
              <div key={s.id} className={cn("rounded-lg border bg-sentinel-panel p-5 transition", f ? "border-destructive/60" : "border-sentinel-border")}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-sentinel-muted">Scenario {i + 1} · {s.service}</p>
                    <p className="mt-0.5 font-medium">{s.name}</p>
                  </div>
                  <span className={cn("shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold", f ? "bg-destructive/20 text-destructive" : "bg-success/20 text-success")}>
                    {f ? `Injected ${formatTime(f.injectedAt)}` : "Normal"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-sentinel-muted">{s.description}</p>
                <p className="mt-1 text-sm"><span className="text-sentinel-muted">Effect:</span> {s.effect}</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" disabled={!!f} onClick={() => void onInject(s.id, s.name)} className="flex items-center gap-1.5 rounded-md bg-destructive px-3 py-1.5 text-sm font-medium text-destructive-foreground disabled:opacity-40"><Zap className="size-3.5" />Inject error</button>
                  <button type="button" disabled={!f} onClick={() => void onReset(s.id, s.name)} className="flex items-center gap-1.5 rounded-md border border-sentinel-border px-3 py-1.5 text-sm disabled:opacity-40"><RotateCcw className="size-3.5" />Reset scenario</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
