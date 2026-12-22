import { api } from "@/lib/http/client";
import {
  clearGuestFavorites,
  useGuestFavorites,
} from "@/modules/favorites/guest-favorites";
import { clearGuestCart, useGuestCart } from "./guest-cart";

/**
 * Moves the guest cart to the account. Local data is removed only after a
 * success. A failed request is never repeated automatically: if the server did
 * receive it, the quantities would be added twice.
 */
export async function mergeGuestCart(): Promise<void> {
  const { items } = useGuestCart.getState();

  if (items.length > 0) {
    await api.post("/cart/merge", { items });
    clearGuestCart();
  }
}

async function mergeGuestFavorites(): Promise<void> {
  const { productIds } = useGuestFavorites.getState();

  if (productIds.length > 0) {
    await api.post("/favorites", { productIds });
    clearGuestFavorites();
  }
}

/** Runs once after signing in. The cart page offers to retry a failed merge. */
export async function mergeGuestData(): Promise<void> {
  await Promise.allSettled([mergeGuestCart(), mergeGuestFavorites()]);
}
