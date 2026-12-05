import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { FaultsProvider } from "@/lib/faults";
import { StoreProvider } from "@/lib/store";
import { SiteHeader } from "@/components/shop/site-header";
import { SiteFooter } from "@/components/shop/site-footer";
import { SentinelChat } from "@/components/sentinel/sentinel-chat";
import { useSentinelEvents } from "@/lib/sentinel/realtime";
import { useQueryClient } from "@tanstack/react-query";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Meridian — Everyday goods, considered" },
      { name: "description", content: "Meridian storefront, monitored by Sentinel autonomous operations." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Meridian — Everyday goods, considered" },
      { property: "og:description", content: "Meridian storefront, monitored by Sentinel autonomous operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <FaultsProvider>
        <StoreProvider>
          <SentinelNotifications />
          <SiteHeader />
          <main className="min-h-[60vh]">
            <Outlet />
          </main>
          <SiteFooter />
          <SentinelChat />
          <Toaster position="top-center" richColors />
        </StoreProvider>
      </FaultsProvider>
    </QueryClientProvider>
  );
}

/**
 * Listens on the WebSocket for Sentinel agent events and shows
 * instant toast notifications on the storefront.
 */
function SentinelNotifications() {
  const qc = useQueryClient();

  useSentinelEvents((event) => {
    // Invalidate all sentinel queries on any agent event
    const agentEvents = new Set([
      "incident_detected", "log_analysis_complete", "root_cause_identified",
      "impact_assessed", "recommendation_ready", "recovery_action_executed",
      "verification_complete", "learning_recorded", "agent_step",
    ]);

    if (agentEvents.has(event.type)) {
      void qc.invalidateQueries({ queryKey: ["sentinel"] });
    }

    const p = (event.payload ?? {}) as Record<string, string>;

    if (event.type === "incident_detected") {
      toast.warning("🚨 Incident detected", {
        description: `Sentinel agents are investigating ${p["service"] ?? "a service"} failure.`,
        duration: 6000,
      });
    }

    if (event.type === "incident_resolved") {
      toast.success("✅ Issue resolved", {
        description: p["message"] ?? "Sentinel agents resolved the incident.",
        duration: 8000,
      });
      void qc.invalidateQueries({ queryKey: ["sentinel"] });
    }

    if (event.type === "incident_escalated") {
      toast.error("⚠️ Incident escalated", {
        description: p["message"] ?? "Agents could not resolve the incident automatically.",
        duration: 10000,
      });
    }
  });

  return null;
}
