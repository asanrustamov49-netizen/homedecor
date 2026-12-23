"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useViewer } from "@/lib/auth/viewer-store";
import { api } from "@/lib/http/client";
import type { Cart } from "./cart";
import {
  removeFromGuestCart,
  setGuestQuantity,
  useGuestCart,
} from "./guest-cart";
import type { CartItem } from "./schemas";

const CART_KEY = ["cart", "customer"];
const EMPTY_CART: Cart = { items: [], count: 0, subtotal: 0 };

async function previewCart(items: CartItem[]): Promise<Cart> {
  return items.length === 0
    ? EMPTY_CART
    : (await api.post<Cart>("/cart/preview", { items })).data;
}

/** The cart of the current visitor, wherever it is stored. */
export function useCart() {
  const viewer = useViewer((state) => state.viewer);
  const guestItems = useGuestCart((state) => state.items);
  const customerCart = useQuery({
    queryKey: CART_KEY,
    queryFn: async () => (await api.get<Cart>("/cart")).data,
    enabled: viewer === "customer",
  });
  const guestCart = useQuery({
    // Without the viewer in the key an empty cart, known at once, would appear
    // while React still compares the page with the HTML of the server.
    queryKey: ["cart", viewer, guestItems],
    queryFn: () => previewCart(guestItems),
    enabled: viewer === "guest",
    placeholderData: keepPreviousData,
  });

  return viewer === "customer" ? customerCart : guestCart;
}

/** Pieces in the cart for the header. A guest does not need a request. */
export function useCartCount(): number {
  const viewer = useViewer((state) => state.viewer);
  const guestItems = useGuestCart((state) => state.items);
  const { data } = useCart();

  return viewer === "guest"
    ? guestItems.reduce((sum, item) => sum + item.quantity, 0)
    : (data?.count ?? 0);
}

type CartChange =
  | { type: "add"; variantId: number; quantity: number }
  | { type: "set"; variantId: number; quantity: number }
  | { type: "remove"; variantId: number };

async function changeCustomerCart(change: CartChange): Promise<Cart> {
  const { type, variantId } = change;

  if (type === "remove") {
    return (await api.delete<Cart>(`/cart/${variantId}`)).data;
  }

  const { quantity } = change;
  return type === "add"
    ? (await api.post<Cart>("/cart", { variantId, quantity })).data
    : (await api.patch<Cart>(`/cart/${variantId}`, { quantity })).data;
}

function changeGuestCart(change: CartChange) {
  const { type, variantId } = change;

  if (type === "remove") {
    removeFromGuestCart(variantId);
    return;
  }

  const current = useGuestCart
    .getState()
    .items.find((item) => item.variantId === variantId);
  const base = type === "add" ? (current?.quantity ?? 0) : 0;
  setGuestQuantity(variantId, base + change.quantity);
}

export function useCartChange() {
  const queryClient = useQueryClient();

  return useMutation({
    // Changes run one after another, so an older answer cannot win.
    scope: { id: "cart" },
    mutationFn: async (change: CartChange) => {
      if (useViewer.getState().viewer === "customer") {
        queryClient.setQueryData(CART_KEY, await changeCustomerCart(change));
      } else {
        changeGuestCart(change);
      }
    },
    onError: () => queryClient.invalidateQueries({ queryKey: CART_KEY }),
  });
}
