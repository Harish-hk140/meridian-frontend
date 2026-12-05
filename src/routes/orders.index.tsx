import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDate, formatPrice } from "@/lib/format";
import { orderStage } from "@/lib/order-status";
import { useFaults } from "@/lib/faults";
import { Button } from "@/components/ui/button";
import { ServiceErrorState } from "@/components/shop/service-error";

export const Route = createFileRoute("/orders/")({
  head: () => ({
    meta: [
      { title: "Order history — Meridian" },
      { name: "description", content: "Track your Meridian orders." },
      { property: "og:title", content: "Order history — Meridian" },
      { property: "og:description", content: "Track your Meridian orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Orders,
});

function Orders() {
  const { orders, hydrated, user, signOut } = useStore();
  const { isActive } = useFaults();
  if (!hydrated) return null;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-semibold">Orders</h1>
          {user && <p className="mt-1 text-sm text-muted-foreground">Signed in as {user.name} ({user.email})</p>}
        </div>
        {user ? <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button> : <Button variant="outline" size="sm" asChild><Link to="/login">Sign in</Link></Button>}
      </div>
      <div className="mt-8">
        {isActive("database") || isActive("order-service") ? (
          <ServiceErrorState message={isActive("database") ? "Database connection timed out." : "Order service is unavailable."} />
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">You haven't placed any orders yet.</p>
            <Button className="mt-6" asChild><Link to="/products">Start shopping</Link></Button>
          </div>
        ) : (
          <ul className="divide-y rounded-lg border">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to="/orders/$id" params={{ id: o.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 hover:bg-muted/50">
                  <div className="min-w-0">
                    <p className="font-medium">{o.id}</p>
                    <p className="truncate text-sm text-muted-foreground">{formatDate(o.createdAt)} · {o.lines.length} item{o.lines.length > 1 ? "s" : ""}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="hidden rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground sm:inline">{orderStage(o.createdAt)}</span>
                    <span className="font-medium">{formatPrice(o.totals.total)}</span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
