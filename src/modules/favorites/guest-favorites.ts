import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isId } from "@/lib/utils/is-id";

type GuestFavorites = { productIds: number[] };

const MAX_FAVORITES = 200;

function parseSavedFavorites(saved: unknown): GuestFavorites | null {
  const { productIds } = (saved ?? {}) as { productIds?: unknown };
  return Array.isArray(productIds) &&
    productIds.length <= MAX_FAVORITES &&
    productIds.every(isId)
    ? { productIds }
    : null;
}

export const useGuestFavorites = create<GuestFavorites>()(
  persist(() => ({ productIds: [] as number[] }), {
    name: "homedecor-favorites",
    merge: (saved, current) => parseSavedFavorites(saved) ?? current,
  }),
);

export function toggleGuestFavorite(productId: number) {
  useGuestFavorites.setState(({ productIds }) => ({
    productIds: productIds.includes(productId)
      ? productIds.filter((id) => id !== productId)
      : [productId, ...productIds].slice(0, MAX_FAVORITES),
  }));
}

export function clearGuestFavorites() {
  useGuestFavorites.setState({ productIds: [] });
}
