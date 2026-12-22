export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Nothing goes back to "pending". */
type NextStatus = Exclude<OrderStatus, "pending">;

const NEXT_STATUSES: Record<OrderStatus, readonly NextStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function getNextStatuses(status: OrderStatus): readonly NextStatus[] {
  return NEXT_STATUSES[status];
}
