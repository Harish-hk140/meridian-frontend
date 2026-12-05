import { createFileRoute, Link } from "@tanstack/react-router";
import { products } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "Favorites — Meridian" },
      { name: "description", content: "Products you saved at Meridian." },
      { property: "og:title", content: "Favorites — Meridian" },
      { property: "og:description", content: "Products you saved at Meridian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Favorites,
});

function Favorites() {
  const { wishlist, hydrated } = useStore();
  if (!hydrated) return null;
  const list = products.filter((p) => wishlist.includes(p.id));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">Favorites</h1>
      {list.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-muted-foreground">You haven't saved anything yet. Tap the heart on any product to keep it here.</p>
          <Button className="mt-6" asChild><Link to="/products">Browse products</Link></Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </div>
  );
}
