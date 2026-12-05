export type ScenarioId =
  | "product-api" | "payment-gateway" | "high-latency" | "database" | "order-service"
  | "cart-api" | "auth" | "inventory-sync" | "image-cdn" | "notification";

export interface Scenario {
  id: ScenarioId;
  name: string;
  description: string;
  service: string;
  effect: string;
}

export const scenarios: Scenario[] = [
  { id: "product-api", name: "Product API failure", service: "catalog-service", description: "The product catalogue endpoint returns HTTP 503.", effect: "Product listings and detail pages fail to load." },
  { id: "payment-gateway", name: "Payment gateway failure", service: "payment-gateway", description: "The payment provider rejects every authorisation request.", effect: "Checkout payments are declined." },
  { id: "high-latency", name: "High API latency", service: "api-gateway", description: "Every storefront API call is delayed by roughly 3 seconds.", effect: "Pages, cart and checkout feel slow." },
  { id: "database", name: "Database connection failure", service: "primary-database", description: "The connection pool is exhausted and queries time out.", effect: "Products and order history cannot be read." },
  { id: "order-service", name: "Order service failure", service: "order-service", description: "The order service crashes when creating new orders.", effect: "Orders cannot be placed after payment." },
  { id: "cart-api", name: "Cart API failure", service: "cart-service", description: "Cart write operations return HTTP 500.", effect: "Items cannot be added to the cart." },
  { id: "auth", name: "Authentication failure", service: "auth-service", description: "The token issuer is unreachable.", effect: "Sign-in and registration fail." },
  { id: "inventory-sync", name: "Inventory synchronization failure", service: "inventory-service", description: "Stock levels stop syncing from the warehouse.", effect: "Stock is shown as unavailable on product pages." },
  { id: "image-cdn", name: "Product image/CDN failure", service: "media-cdn", description: "The image CDN returns 404 for product media.", effect: "Product images fail to display." },
  { id: "notification", name: "Notification service failure", service: "notification-service", description: "Order confirmation messages cannot be sent.", effect: "Order confirmations show a delivery failure." },
];

export const getScenario = (id: ScenarioId) => scenarios.find((s) => s.id === id);
