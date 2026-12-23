"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useViewer } from "@/lib/auth/viewer-store";
import { api } from "@/lib/http/client";
import type { Favorites } from "./favorites";
import { toggleGuestFavorite, useGuestFavorites } from "./guest-favorites";

const FAVORITES_KEY = ["favorites", "customer"];

function useCustomerFavorites() {
  const viewer = useViewer((state) => state.viewer);
  return useQuery({
    queryKey: FAVORITES_KEY,
    queryFn: async () => (await api.get<Favorites>("/favorites")).data,
    enabled: viewer === "customer",
  });
}

export function useFavoriteIds(): number[] {
  const viewer = useViewer((state) => state.viewer);
  const guestIds = useGuestFavorites((state) => state.productIds);
  const { data } = useCustomerFavorites();
  return viewer === "customer" ? (data?.productIds ?? []) : guestIds;
}

/** Saved products for the favorites page. */
export function useFavorites() {
  const viewer = useViewer((state) => state.viewer);
  const guestIds = useGuestFavorites((state) => state.productIds);
  const customerFavorites = useCustomerFavorites();
  const guestFavorites = useQuery({
    // The viewer is a part of the key for the same reason as in useCart.
    queryKey: ["favorites", viewer, guestIds],
    queryFn: async (): Promise<Favorites> =>
      guestIds.length === 0
        ? { productIds: [], items: [] }
        : (await api.post("/favorites/preview", { productIds: guestIds })).data,
    enabled: viewer === "guest",
    placeholderData: keepPreviousData,
  });

  return viewer === "customer" ? customerFavorites : guestFavorites;
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "favorites" },
    mutationFn: async ({ id, save }: { id: number; save: boolean }) => {
      if (useViewer.getState().viewer !== "customer") {
        toggleGuestFavorite(id);
        return;
      }

      const { data } = save
        ? await api.post<Favorites>("/favorites", { productIds: [id] })
        : await api.delete<Favorites>(`/favorites/${id}`);
      queryClient.setQueryData(FAVORITES_KEY, data);
    },
    // The heart answers at once and goes back if the request fails.
    onMutate: async ({ id, save }) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_KEY });
      const previous = queryClient.getQueryData<Favorites>(FAVORITES_KEY);

      if (previous) {
        queryClient.setQueryData<Favorites>(FAVORITES_KEY, {
          ...previous,
          productIds: save
            ? [id, ...previous.productIds]
            : previous.productIds.filter((saved) => saved !== id),
        });
      }
      return previous;
    },
    onError: (_error, _change, previous) => {
      queryClient.setQueryData(FAVORITES_KEY, previous);
    },
  });
}
