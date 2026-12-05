import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDate, formatPrice } from "@/lib/format";
import { orderStage, orderStages } from "@/lib/order-status";
import { OrderSummary } from "@/components/shop/order-summary";
import { ProductImage } from "@/components/shop/product-image";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders/$id")({
  validateSearch: zodValidator(z.object({ confirmed: fallback(z.boolean(), false).default(false) })),
  head: () => ({
    meta: [
      { title: "Order details — Meridian" },
      { name: "description", content: "Details and status of your Meridian order." },
      { property: "og:title", content: "Order details — Meridian" },
      { property: "og:description", content: "Details and status of your Meridian order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  const { id } = Route.useParams();
  const { confirmed } = Route.useSearch();
  const { orders, hydrated } = useStore();
  if (!hydrated) return null;
  const o = orders.find((x) => x.id === id);
  if (!o)
    return (
      <div className="py-24 text-center">
        <p className="font-display text-2xl">Order not found</p>
        <Link to="/orders" className="mt-3 inline-block text-sm text-accent-foreground hover:underline">Back to orders</Link>
      </div>
    );
  const stage = orderStage(o.createdAt);
  const idx = orderStages.indexOf(stage);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {confirmed && (
        <div className="animate-fade-up mb-8 rounded-lg border border-success/30 bg-success/5 p-6 text-center">
          <CheckCircle2 className="mx-auto size-10 text-success" />
          <h1 className="mt-3 font-display text-3xl font-semibold">Thank you for your order</h1>
          <p className="mt-1 text-muted-foreground">Order {o.id} is confirmed. Simulated payment with card ending {o.paymentLast4} succeeded.</p>
          {o.notificationSent ? (
            <p className="mt-2 text-sm text-muted-foreground">A confirmation was sent to {o.shipping.email}.</p>
          ) : (
            <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-destructive"><AlertTriangle className="size-4" />We couldn't send the confirmation message. Your order is still placed.</p>
          )}
        </div>
      )}
      <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground">← All orders</Link>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-3xl font-semibold">Order {o.id}</h2>
        <p className="text-sm text-muted-foreground">Placed {formatDate(o.createdAt)}</p>
      </div>

      <ol className="mt-8 grid grid-cols-4 gap-2">
        {orderStages.map((s, i) => (
          <li key={s} className="text-center">
            <div className={cn("h-1.5 rounded-full", i <= idx ? "bg-primary" : "bg-muted")} />
            <p className={cn("mt-2 text-xs sm:text-sm", i <= idx ? "font-medium" : "text-muted-foreground")}>{s}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_320px]">
        <ul className="divide-y border-y">
          {o.lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-4 py-4">
              <ProductImage imageId={l.image} alt={l.name} width={160} className="size-16 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <Link to="/products/$id" params={{ id: l.productId }} className="font-medium hover:underline">{l.name}</Link>
                <p className="text-sm text-muted-foreground">Qty {l.quantity} · {formatPrice(l.price)}</p>
              </div>
              <p className="font-medium">{formatPrice(l.price * l.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-4">
          <OrderSummary totals={o.totals} />
          <div className="rounded-lg border bg-card p-5 text-sm">
            <p className="font-medium">Delivering to</p>
            <p className="mt-2 text-muted-foreground">{o.shipping.fullName}<br />{o.shipping.address}<br />{o.shipping.city}, {o.shipping.state} {o.shipping.pincode}<br />{o.shipping.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
