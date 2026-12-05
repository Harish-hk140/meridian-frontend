import { faultActive, simulateLatency } from "./faults";
import { getProduct, products, type Product } from "./catalog";
import { withSentinelReporting } from "./sentinel/error-reporter";

export class ServiceError extends Error {
  constructor(public service: string, message: string) {
    super(message);
  }
}

// Simulated storefront API. Errors are automatically reported to Sentinel.
export async function fetchProducts(): Promise<Product[]> {
  return withSentinelReporting(async () => {
    await simulateLatency();
    if (faultActive("product-api")) throw new ServiceError("catalog-service", "Product service unavailable (HTTP 503).");
    if (faultActive("database")) throw new ServiceError("primary-database", "Database connection timed out.");
    return products;
  }, { page: "/products" });
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const all = await fetchProducts();
  return all.find((p) => p.id === id) ?? getProduct(id) ?? null;
}
