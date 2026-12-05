import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { ProductImage } from "./product-image";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const liked = wishlist.includes(product.id);
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;

  return (
    <div className="group animate-fade-up flex flex-col">
      <div className="relative overflow-hidden rounded-lg border bg-card">
        <Link to="/products/$id" params={{ id: product.id }} aria-label={product.name}>
          <ProductImage imageId={product.image} alt={product.name} width={600} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </Link>
        {off > 0 && <span className="absolute left-3 top-3 rounded-sm bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">-{off}%</span>}
        <button
          type="button"
          aria-label={liked ? "Remove from favorites" : "Add to favorites"}
          onClick={() => toast(toggleWishlist(product.id) ? "Added to favorites" : "Removed from favorites")}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-background/90 shadow-sm transition hover:bg-background"
        >
          <Heart className={cn("size-4", liked ? "fill-primary text-primary" : "text-foreground")} />
        </button>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{product.brand}</p>
        <Link to="/products/$id" params={{ id: product.id }} className="mt-0.5 line-clamp-1 font-medium hover:text-accent-foreground">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="size-3.5 fill-warning text-warning" /> {product.rating} · {product.reviews.toLocaleString("en-IN")} reviews
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          {product.compareAt && <span className="text-sm text-muted-foreground line-through">{formatPrice(product.compareAt)}</span>}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() =>
            addToCart(product.id).then(
              () => toast.success(`${product.name} added to cart`),
              (e: Error) => toast.error(e.message),
            )
          }
        >
          Add to cart
        </Button>
      </div>
    </div>
  );
}
