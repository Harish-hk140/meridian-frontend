import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Heart, Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { getCategory, getProduct, products } from "@/lib/catalog";
import { fetchProduct } from "@/lib/catalog-service";
import { formatPrice } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useFaults } from "@/lib/faults";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductImage } from "@/components/shop/product-image";
import { ProductCard } from "@/components/shop/product-card";
import { ServiceErrorState } from "@/components/shop/service-error";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$id")({
  loader: ({ params }) => {
    const p = getProduct(params.id);
    if (!p) throw notFound();
    return { name: p.name, description: p.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Meridian` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: `${loaderData.name} — Meridian` },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Product — Meridian" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="py-24 text-center">
      <p className="font-display text-2xl">Product not found</p>
      <Link to="/products" className="mt-3 inline-block text-sm text-accent-foreground hover:underline">Back to shop</Link>
    </div>
  ),
  errorComponent: ({ error }) => <div className="py-24"><ServiceErrorState message={error instanceof Error ? error.message : "Could not load product."} /></div>,
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const query = useQuery({ queryKey: ["product", id], queryFn: () => fetchProduct(id), retry: false });
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const { isActive } = useFaults();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  if (query.isPending)
    return <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-2"><Skeleton className="aspect-square" /><Skeleton className="h-64" /></div>;
  if (query.isError) return <div className="py-24"><ServiceErrorState message={query.error.message} onRetry={() => void query.refetch()} /></div>;
  const p = query.data;
  if (!p) return null;

  const cat = getCategory(p.category);
  const liked = wishlist.includes(p.id);
  const stockUnknown = isActive("inventory-sync");
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);

  const add = async () => {
    setAdding(true);
    try {
      await addToCart(p.id, qty);
      toast.success(`${p.name} added to cart`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted-foreground">
        <Link to="/products" className="hover:text-foreground">Shop</Link> /{" "}
        {cat && <Link to="/products" search={{ category: cat.id }} className="hover:text-foreground">{cat.name}</Link>}
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ProductImage imageId={p.image} alt={p.name} width={1000} priority className="aspect-square w-full rounded-lg border" />
        <div className="animate-fade-up">
          <p className="text-sm uppercase tracking-wider text-muted-foreground">{p.brand}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{p.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 fill-warning text-warning" />{p.rating} · {p.reviews.toLocaleString("en-IN")} reviews</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{formatPrice(p.price)}</span>
            {p.compareAt && <span className="text-muted-foreground line-through">{formatPrice(p.compareAt)}</span>}
          </div>
          <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
          <p className="mt-6 leading-relaxed text-muted-foreground">{p.description}</p>
          <p className={cn("mt-4 text-sm font-medium", stockUnknown ? "text-destructive" : p.stock < 15 ? "text-warning" : "text-success")}>
            {stockUnknown ? "Stock information unavailable" : p.stock < 15 ? `Only ${p.stock} left` : "In stock"}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-md border">
              <button type="button" aria-label="Decrease quantity" className="grid size-10 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="size-4" /></button>
              <span className="w-8 text-center text-sm" aria-label="Quantity">{qty}</span>
              <button type="button" aria-label="Increase quantity" className="grid size-10 place-items-center" onClick={() => setQty((q) => Math.min(10, q + 1))}><Plus className="size-4" /></button>
            </div>
            <Button size="lg" onClick={() => void add()} disabled={adding || stockUnknown}>{adding ? "Adding…" : "Add to cart"}</Button>
            <Button size="lg" variant="outline" onClick={() => toast(toggleWishlist(p.id) ? "Added to favorites" : "Removed from favorites")}>
              <Heart className={cn(liked && "fill-primary")} />{liked ? "Saved" : "Save"}
            </Button>
          </div>
          <ul className="mt-8 space-y-2 border-t pt-6 text-sm">
            {p.highlights.map((h) => <li key={h} className="flex items-center gap-2"><Check className="size-4 text-accent-foreground" />{h}</li>)}
          </ul>
        </div>
      </div>
      <section className="mt-20">
        <h2 className="font-display text-2xl font-semibold">You may also like</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
      </section>
    </div>
  );
}
