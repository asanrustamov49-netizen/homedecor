export const DELIVERY_METHODS = ["bishkek", "regions"] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

/**
 * Preliminary prices in tyiyn: 500 and 2500 som.
 * The shop owner has not confirmed them yet, see decision Р10 in plan.md.
 */
const DELIVERY_COST: Record<DeliveryMethod, number> = {
  bishkek: 500_00,
  regions: 2_500_00,
};

export function getDeliveryCost(method: DeliveryMethod): number {
  return DELIVERY_COST[method];
}
