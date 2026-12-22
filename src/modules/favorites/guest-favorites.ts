import { create } from "zustand";
import { persist } from "zustand/middleware";
import { productIdsSchema } from "./schemas";

type GuestFavorites = { productIds: number[] };

export const useGuestFavorites = create<GuestFavorites>()(
  persist(() => ({ productIds: [] as number[] }), {
    name: "homedecor-favorites",
    merge: (saved, current) =>
      productIdsSchema.safeParse(saved).data ?? current,
  }),
);

export function toggleGuestFavorite(productId: number) {
  useGuestFavorites.setState(({ productIds }) => ({
    productIds: productIds.includes(productId)
      ? productIds.filter((id) => id !== productId)
      : [productId, ...productIds].slice(0, 200),
  }));
}

export function clearGuestFavorites() {
  useGuestFavorites.setState({ productIds: [] });
}
