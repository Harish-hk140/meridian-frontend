import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock } from "lucide-react";
import { cardSchema, shippingSchema } from "@/lib/checkout-validation";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrderSummary } from "@/components/shop/order-summary";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Meridian" },
      { name: "description", content: "Complete your Meridian order." },
      { property: "og:title", content: "Checkout — Meridian" },
      { property: "og:description", content: "Complete your Meridian order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Checkout,
});

const fields = [
  ["fullName", "Full name", "sm:col-span-2"],
  ["email", "Email", ""],
  ["phone", "Mobile number", ""],
  ["address", "Street address", "sm:col-span-2"],
  ["city", "City", ""],
  ["state", "State", ""],
  ["pincode", "PIN code", ""],
] as const;

type Values = Record<string, string>;

function Checkout() {
  const { cartItems, totals, placeOrder, user, hydrated } = useStore();
  const navigate = useNavigate();
  const [v, setV] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  if (!hydrated) return null;
  if (cartItems.length === 0)
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold">Nothing to check out</h1>
        <Button className="mt-6" asChild><Link to="/products">Browse products</Link></Button>
      </div>
    );

  const val = (k: string) => v[k] ?? (k === "email" ? user?.email ?? "" : k === "fullName" ? user?.name ?? "" : "");
  const set = (k: string, value: string) => setV((s) => ({ ...s, [k]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);
    const all = Object.fromEntries([...fields.map(([k]) => k), "cardName", "cardNumber", "expiry", "cvv"].map((k) => [k, val(k)]));
    const s = shippingSchema.safeParse(all);
    const c = cardSchema.safeParse(all);
    const errs: Record<string, string> = {};
    for (const issue of [...(s.error?.issues ?? []), ...(c.error?.issues ?? [])]) {
      const key = String(issue.path[0]);
      errs[key] ??= issue.message;
    }
    setErrors(errs);
    if (!s.success || !c.success) return;
    setPaying(true);
    try {
      const order = await placeOrder(s.data, c.data.cardNumber.slice(-4));
      void navigate({ to: "/orders/$id", params: { id: order.id }, search: { confirmed: true } });
    } catch (err) {
      setPayError((err as Error).message);
    } finally {
      setPaying(false);
    }
  };

  const field = (k: string, label: string, cls = "", props: React.ComponentProps<"input"> = {}) => (
    <div key={k} className={cls}>
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={val(k)} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} className="mt-1.5" {...props} />
      {errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">Checkout</h1>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="text-lg font-medium">Delivery details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">{fields.map(([k, l, c]) => field(k, l, c))}</div>
          </section>
          <section>
            <h2 className="flex items-center gap-2 text-lg font-medium"><Lock className="size-4" />Payment</h2>
            <p className="mt-1 text-sm text-muted-foreground">Simulated payment — no real card is charged. Use any 16-digit number.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("cardName", "Name on card", "sm:col-span-2")}
              {field("cardNumber", "Card number", "sm:col-span-2", { inputMode: "numeric", placeholder: "4242 4242 4242 4242" })}
              {field("expiry", "Expiry (MM/YY)", "", { placeholder: "08/29" })}
              {field("cvv", "CVV", "", { inputMode: "numeric", maxLength: 3 })}
            </div>
          </section>
        </div>
        <div>
          <ul className="mb-4 space-y-2 text-sm">
            {cartItems.map(({ product: p, quantity }) => (
              <li key={p.id} className="flex justify-between gap-3"><span className="truncate">{p.name} × {quantity}</span><span>{formatPrice(p.price * quantity)}</span></li>
            ))}
          </ul>
          <OrderSummary totals={totals} />
          {payError && <p role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{payError}</p>}
          <Button type="submit" size="lg" className="mt-4 w-full" disabled={paying}>{paying ? "Processing payment…" : `Pay ${formatPrice(totals.total)}`}</Button>
        </div>
      </form>
    </div>
  );
}
