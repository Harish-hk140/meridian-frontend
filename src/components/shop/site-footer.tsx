import { Link } from "@tanstack/react-router";
import { categories } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-secondary/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <p className="font-display text-xl font-semibold">Meridian</p>
          <p className="mt-2 text-sm text-muted-foreground">Considered everyday goods, delivered across India.</p>
        </div>
        <div>
          <p className="text-sm font-medium">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {categories.map((c) => (
              <li key={c.id}><Link to="/products" search={{ category: c.id }} className="hover:text-foreground">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">Account</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/login" className="hover:text-foreground">Sign in</Link></li>
            <li><Link to="/orders" className="hover:text-foreground">Order history</Link></li>
            <li><Link to="/favorites" className="hover:text-foreground">Favorites</Link></li>
            <li><Link to="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">Operations</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/sentinel" className="hover:text-foreground">Sentinel console</Link></li>
            <li><Link to="/demo-controls" className="hover:text-foreground">Demo control panel</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t py-5 text-center text-xs text-muted-foreground">Demo storefront · No real payments are processed.</p>
    </footer>
  );
}
