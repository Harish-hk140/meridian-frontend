import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { categories, getCategory } from "@/lib/catalog";
import { fetchProducts } from "@/lib/catalog-service";
import { ProductCard } from "@/components/shop/product-card";
import { ServiceErrorState } from "@/components/shop/service-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const search = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "").default(""),
  sort: fallback(z.string(), "featured").default("featured"),
  max: fallback(z.number(), 0).default(0),
});

export const Route = createFileRoute("/products/")({
  validateSearch: zodValidator(search),
  head: () => ({
    meta: [
      { title: "Shop all products — Meridian" },
      { name: "description", content: "Browse, search and filter every product at Meridian." },
      { property: "og:title", content: "Shop all products — Meridian" },
      { property: "og:description", content: "Browse, search and filter every product at Meridian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Products,
});

const sorts = [
  ["featured", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["rating", "Top rated"],
  ["discount", "Biggest discount"],
] as const;
const priceCaps = [0, 1000, 5000, 10000, 25000];

function Products() {
  const { q, category, sort, max } = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery({ queryKey: ["products"], queryFn: fetchProducts, retry: false });
  const cat = getCategory(category);

  const term = q.trim().toLowerCase();
  const list = (query.data ?? [])
    .filter((p) => !cat || p.category === cat.id)
    .filter((p) => !term || `${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(term))
    .filter((p) => !max || p.price <= max)
    .sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "discount") return (b.compareAt ? 1 - b.price / b.compareAt : 0) - (a.compareAt ? 1 - a.price / a.compareAt : 0);
      return 0;
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{cat ? cat.name : term ? `Results for “${q}”` : "All products"}</h1>
      {cat && <p className="mt-2 text-muted-foreground">{cat.tagline}</p>}

      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/products" search={(p) => ({ ...p, category: "" })} className={chip(!cat)}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} to="/products" search={(p) => ({ ...p, category: c.id })} className={chip(cat?.id === c.id)}>{c.name}</Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-b pb-4">
        <input
          defaultValue={q}
          key={q}
          onKeyDown={(e) => { if (e.key === "Enter") void navigate({ to: ".", search: (p) => ({ ...p, q: e.currentTarget.value }) }); }}
          placeholder="Search and press Enter"
          aria-label="Search products"
          className="h-9 w-full rounded-md border bg-card px-3 text-sm outline-hidden focus:border-ring sm:w-64"
        />
        <select aria-label="Maximum price" value={max} onChange={(e) => void navigate({ to: ".", search: (p) => ({ ...p, max: Number(e.target.value) }) })} className="h-9 rounded-md border bg-card px-2 text-sm">
          {priceCaps.map((c) => <option key={c} value={c}>{c ? `Under ₹${c.toLocaleString("en-IN")}` : "Any price"}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => void navigate({ to: ".", search: (p) => ({ ...p, sort: e.target.value }) })} className="h-9 rounded-md border bg-card px-2 text-sm">
          {sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {query.data && <p className="ml-auto text-sm text-muted-foreground">{list.length} products</p>}
      </div>

      <div className="mt-8">
        {query.isPending ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/5] w-full" />)}</div>
        ) : query.isError ? (
          <ServiceErrorState message={query.error.message} onRetry={() => void query.refetch()} />
        ) : list.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-medium">No products match your filters.</p>
            <Link to="/products" className="mt-2 inline-block text-sm text-accent-foreground hover:underline">Clear filters</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        )}
      </div>
    </div>
  );
}

const chip = (active: boolean) =>
  cn("rounded-full border px-3.5 py-1.5 text-sm transition", active ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted");
