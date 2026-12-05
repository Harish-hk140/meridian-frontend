import { ImageOff } from "lucide-react";
import { useFaults } from "@/lib/faults";
import { productImage } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ProductImage({ imageId, alt, className, width = 800, priority = false }: { imageId: string; alt: string; className?: string; width?: number; priority?: boolean }) {
  const { isActive } = useFaults();
  if (isActive("image-cdn")) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground", className)}>
        <ImageOff className="size-6" />
        <span className="text-xs">Image unavailable</span>
      </div>
    );
  }
  return (
    <img
      src={productImage(imageId, width)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={cn("bg-muted object-cover", className)}
    />
  );
}
