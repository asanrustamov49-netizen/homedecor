import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isId } from "@/lib/utils/is-id";
import { MAX_LINES, MAX_QUANTITY } from "./limits";
import type { CartItem } from "./schemas";

type GuestCart = { items: CartItem[] };

function isCartItem(value: unknown): value is CartItem {
  const { variantId, quantity } = (value ?? {}) as Partial<CartItem>;
  return isId(variantId) && isId(quantity) && quantity <= MAX_QUANTITY;
}

// Checked by hand: this code is on every page, and Zod would triple its size.
function parseSavedCart(saved: unknown): GuestCart | null {
  const { items } = (saved ?? {}) as { items?: unknown };
  return Array.isArray(items) &&
    items.length <= MAX_LINES &&
    items.every(isCartItem)
    ? { items }
    : null;
}

/** Only ids and quantities: prices and stock always come from the server. */
export const useGuestCart = create<GuestCart>()(
  persist(() => ({ items: [] as CartItem[] }), {
    name: "homedecor-cart",
    // Damaged or outdated data is dropped without an error.
    merge: (saved, current) => parseSavedCart(saved) ?? current,
  }),
);

export function setGuestQuantity(variantId: number, quantity: number) {
  useGuestCart.setState(({ items }) => {
    const line = { variantId, quantity: Math.min(quantity, MAX_QUANTITY) };
    return {
      items: items.some((item) => item.variantId === variantId)
        ? items.map((item) => (item.variantId === variantId ? line : item))
        : [...items, line],
    };
  });
}

export function removeFromGuestCart(variantId: number) {
  useGuestCart.setState(({ items }) => ({
    items: items.filter((item) => item.variantId !== variantId),
  }));
}

export function clearGuestCart() {
  useGuestCart.setState({ items: [] });
}
