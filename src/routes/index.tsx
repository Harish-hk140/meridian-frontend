import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { categories, productImage, products } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meridian — Everyday goods, considered" },
      { name: "description", content: "Shop electronics, fashion, home, beauty, sports and accessories at Meridian." },
      { property: "og:title", content: "Meridian — Everyday goods, considered" },
      { property: "og:description", content: "Shop electronics, fashion, home, beauty, sports and accessories at Meridian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const featured = [...products].sort((a, b) => b.reviews * b.rating - a.reviews * a.rating).slice(0, 8);
  const deals = products.filter((p) => p.compareAt).slice(0, 4);
  return (
    <div>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
        <div className="animate-fade-up">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent-foreground">New season edit</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Everyday goods, considered.</h1>
          <p className="mt-5 max-w-md text-muted-foreground">Over {products.length} carefully chosen pieces across six categories, with free delivery on orders above ₹999.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/products">Shop all products <ArrowRight /></Link></Button>
            <Button size="lg" variant="outline" asChild><Link to="/products" search={{ sort: "discount" }}>View offers</Link></Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img src={productImage("1515886657613-9f3515b0c78f", 700)} alt="Model in a tailored overcoat" fetchPriority="high" className="aspect-[3/4] w-full rounded-lg object-cover" />
          <div className="grid gap-3">
            <img src={productImage("1505740420928-5e560c06d30e", 500)} alt="Wireless headphones" fetchPriority="high" className="aspect-square w-full rounded-lg object-cover" />
            <img src={productImage("1555041469-a586c61ea9bc", 500)} alt="Three-seater sofa" className="aspect-square w-full rounded-lg object-cover" />
          </div>
        </div>
      </section>

      <section className="border-y bg-secondary/50">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 text-sm sm:grid-cols-3 sm:px-6">
          {[[Truck, "Free delivery over ₹999"], [RotateCcw, "30-day free returns"], [ShieldCheck, "Secure checkout"]].map(([Icon, t]) => {
            const I = Icon as typeof Truck;
            return <p key={t as string} className="flex items-center gap-3"><I className="size-5 text-accent-foreground" />{t as string}</p>;
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-semibold">Shop by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
          {categories.map((c) => (
            <Link key={c.id} to="/products" search={{ category: c.id }} className="group relative overflow-hidden rounded-lg">
              <img src={productImage(c.image, 700)} alt={c.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-foreground/70 to-transparent" />
              <div className="absolute bottom-0 p-4 text-primary-foreground">
                <p className="font-display text-xl font-semibold">{c.name}</p>
                <p className="text-xs opacity-90">{c.tagline} · {products.filter((p) => p.category === c.id).length} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold">Bestsellers</h2>
          <Link to="/products" className="text-sm text-accent-foreground hover:underline">View all</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <h2 className="font-display text-3xl font-semibold">Limited-time offers</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {deals.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
