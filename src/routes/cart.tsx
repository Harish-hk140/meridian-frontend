import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shop/product-image";
import { OrderSummary } from "@/components/shop/order-summary";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Meridian" },
      { name: "description", content: "Review the items in your Meridian cart." },
      { property: "og:title", content: "Your cart — Meridian" },
      { property: "og:description", content: "Review the items in your Meridian cart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { cartItems, totals, setQuantity, removeFromCart, hydrated } = useStore();
  if (!hydrated) return null;
  if (cartItems.length === 0)
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Find something you love and it will appear here.</p>
        <Button className="mt-6" asChild><Link to="/products">Start shopping</Link></Button>
      </div>
    );
  const remaining = FREE_SHIPPING_THRESHOLD - totals.subtotal;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">Cart</h1>
      {remaining > 0 && <p className="mt-2 text-sm text-muted-foreground">Add {formatPrice(remaining)} more for free delivery.</p>}
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y border-y">
          {cartItems.map(({ product: p, quantity }) => (
            <li key={p.id} className="flex gap-4 py-5">
              <Link to="/products/$id" params={{ id: p.id }} className="shrink-0"><ProductImage imageId={p.image} alt={p.name} width={200} className="size-24 rounded-md" /></Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <Link to="/products/$id" params={{ id: p.id }} className="font-medium hover:underline">{p.name}</Link>
                    <p className="text-sm text-muted-foreground">{p.brand} · {formatPrice(p.price)}</p>
                  </div>
                  <p className="shrink-0 font-medium">{formatPrice(p.price * quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-md border">
                    <button type="button" aria-label={`Decrease ${p.name}`} className="grid size-8 place-items-center" onClick={() => setQuantity(p.id, quantity - 1)}><Minus className="size-3.5" /></button>
                    <span className="w-8 text-center text-sm">{quantity}</span>
                    <button type="button" aria-label={`Increase ${p.name}`} className="grid size-8 place-items-center" onClick={() => setQuantity(p.id, quantity + 1)}><Plus className="size-3.5" /></button>
                  </div>
                  <button type="button" onClick={() => removeFromCart(p.id)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive"><Trash2 className="size-4" />Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div>
          <OrderSummary totals={totals} />
          <Button size="lg" className="mt-4 w-full" asChild><Link to="/checkout">Proceed to checkout</Link></Button>
          <Link to="/products" className="mt-3 block text-center text-sm text-accent-foreground hover:underline">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
