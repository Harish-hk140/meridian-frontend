export const orderStages = ["Confirmed", "Packed", "Shipped", "Delivered"] as const;
export type OrderStage = (typeof orderStages)[number];

// Demo progression: each stage advances after 2 minutes so the history shows movement.
export function orderStage(createdAt: string, now = Date.now()): OrderStage {
  const mins = (now - new Date(createdAt).getTime()) / 60000;
  const idx = Math.min(orderStages.length - 1, Math.floor(mins / 2));
  return orderStages[idx] ?? "Confirmed";
}
