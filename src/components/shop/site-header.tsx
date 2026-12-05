import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { categories } from "@/lib/catalog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function SiteHeader() {
  const { cartCount, wishlist, user, hydrated } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void navigate({ to: "/products", search: { q } });
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Sheet>
          <SheetTrigger className="lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetTitle className="font-display text-xl">Meridian</SheetTitle>
            <nav className="mt-6 flex flex-col gap-3 text-sm">
              <Link to="/products">All products</Link>
              {categories.map((c) => (
                <Link key={c.id} to="/products" search={{ category: c.id }}>{c.name}</Link>
              ))}
              <Link to="/orders">Orders</Link>
              <Link to="/sentinel">Sentinel</Link>
              <Link to="/demo-controls">Demo controls</Link>
            </nav>
          </SheetContent>
        </Sheet>
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight">Meridian</Link>
        <nav className="ml-6 hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          <Link to="/products" activeOptions={{ includeSearch: false }} className="hover:text-foreground">Shop</Link>
          {categories.slice(0, 4).map((c) => (
            <Link key={c.id} to="/products" search={{ category: c.id }} className="hover:text-foreground">{c.name}</Link>
          ))}
          <Link to="/orders" className="hover:text-foreground">Orders</Link>
        </nav>
        <form onSubmit={submit} className="ml-auto hidden w-64 items-center gap-2 rounded-md border bg-card px-3 md:flex">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="h-9 w-full bg-transparent text-sm outline-hidden" />
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Link to="/products" className="grid size-9 place-items-center rounded-md hover:bg-muted md:hidden" aria-label="Search"><Search className="size-5" /></Link>
          <Link to={user ? "/orders" : "/login"} className="grid size-9 place-items-center rounded-md hover:bg-muted" aria-label="Account"><User className="size-5" /></Link>
          <Link to="/favorites" className="relative grid size-9 place-items-center rounded-md hover:bg-muted" aria-label="Favorites">
            <Heart className="size-5" />
            {hydrated && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <Link to="/cart" className="relative grid size-9 place-items-center rounded-md hover:bg-muted" aria-label="Cart">
            <ShoppingBag className="size-5" />
            {hydrated && cartCount > 0 && <Badge n={cartCount} />}
          </Link>
        </div>
      </div>
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">{n}</span>;
}
