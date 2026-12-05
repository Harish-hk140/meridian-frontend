import type { computeTotals } from "@/lib/pricing";
import { formatPrice } from "@/lib/format";

export function OrderSummary({ totals }: { totals: ReturnType<typeof computeTotals> }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <p className="font-medium">Order summary</p>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{totals.shipping ? formatPrice(totals.shipping) : "Free"}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">GST (18%)</dt><dd>{formatPrice(totals.tax)}</dd></div>
        <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>
    </div>
  );
}
