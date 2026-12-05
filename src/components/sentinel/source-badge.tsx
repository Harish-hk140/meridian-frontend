import type { DataSource } from "@/lib/sentinel/types";
import { cn } from "@/lib/utils";

export function SourceBadge({ source }: { source: DataSource | undefined }) {
  if (!source) return null;
  return (
    <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", source === "live" ? "bg-success/20 text-success" : "bg-warning/20 text-warning")}>
      {source === "live" ? "Live data" : "Demo data"}
    </span>
  );
}
