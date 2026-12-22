import { create } from "zustand";

/** "unknown" lasts until the server part of the header has loaded. */
type Viewer = "unknown" | "guest" | "customer";

export const useViewer = create<{ viewer: Viewer }>(() => ({
  viewer: "unknown",
}));
