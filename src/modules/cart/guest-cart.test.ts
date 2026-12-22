import { beforeEach, expect, it, vi } from "vitest";

const saved = new Map<string, string>();

vi.stubGlobal("window", {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  },
});

async function openCart(stored?: string) {
  vi.resetModules();
  saved.clear();
  if (stored) {
    saved.set("homedecor-cart", stored);
  }
  return import("./guest-cart");
}

beforeEach(() => saved.clear());

it("restores a saved cart", async () => {
  const items = [{ variantId: 1, quantity: 2 }];
  const cart = await openCart(JSON.stringify({ state: { items }, version: 0 }));
  expect(cart.useGuestCart.getState().items).toEqual(items);
});

it.each([
  "not json",
  '{"state":{"items":"wrong"},"version":0}',
  '{"state":{"items":[{"variantId":"1","quantity":-5}]},"version":0}',
])("starts empty when the saved data is damaged: %s", async (stored) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const cart = await openCart(stored);
  expect(cart.useGuestCart.getState().items).toEqual([]);
});

it("changes and removes lines", async () => {
  const cart = await openCart();
  cart.setGuestQuantity(1, 2);
  cart.setGuestQuantity(2, 500);
  cart.setGuestQuantity(1, 3);
  expect(cart.useGuestCart.getState().items).toEqual([
    { variantId: 1, quantity: 3 },
    { variantId: 2, quantity: 99 },
  ]);

  cart.removeFromGuestCart(1);
  expect(cart.useGuestCart.getState().items).toHaveLength(1);
});
