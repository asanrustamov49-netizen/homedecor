import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cartItemsSchema, MAX_QUANTITY, type CartItem } from "./schemas";

type GuestCart = { items: CartItem[] };

/** Only ids and quantities: prices and stock always come from the server. */
export const useGuestCart = create<GuestCart>()(
  persist(() => ({ items: [] as CartItem[] }), {
    name: "homedecor-cart",
    // Damaged or outdated data is dropped without an error.
    merge: (saved, current) => cartItemsSchema.safeParse(saved).data ?? current,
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
