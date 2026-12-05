import { describe, expect, it } from "vitest";
import { computeTotals } from "@/lib/pricing";
import { categories, products } from "@/lib/catalog";

describe("cart totals", () => {
  it("charges shipping below the free threshold", () => {
    expect(computeTotals([{ price: 500, quantity: 1 }])).toEqual({ subtotal: 500, shipping: 99, tax: 90, total: 689 });
  });
  it("ships free at or above the threshold", () => {
    expect(computeTotals([{ price: 1000, quantity: 2 }]).shipping).toBe(0);
  });
  it("is zero for an empty cart", () => {
    expect(computeTotals([]).total).toBe(0);
  });
});

describe("catalog", () => {
  it("has at least 10 products in every category", () => {
    for (const c of categories) {
      expect(products.filter((p) => p.category === c.id).length).toBeGreaterThanOrEqual(10);
    }
  });
  it("has unique product ids", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
});

import { orderStage } from "@/lib/order-status";
describe("order status", () => {
  it("advances every 2 minutes and stops at Delivered", () => {
    const t = Date.parse("2026-01-01T00:00:00Z");
    expect(orderStage(new Date(t).toISOString(), t + 60_000)).toBe("Confirmed");
    expect(orderStage(new Date(t).toISOString(), t + 5 * 60_000)).toBe("Shipped");
    expect(orderStage(new Date(t).toISOString(), t + 60 * 60_000)).toBe("Delivered");
  });
});
