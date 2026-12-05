import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ServiceErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="size-8 text-destructive" />
      <p className="mt-3 font-medium">Something went wrong</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {onRetry && <Button variant="outline" className="mt-4" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
