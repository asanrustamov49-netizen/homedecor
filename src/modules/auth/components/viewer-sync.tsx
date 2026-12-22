"use client";

import { useEffect } from "react";
import { useViewer } from "@/lib/auth/viewer-store";

/** Tells client components whether data lives on the server or in the browser. */
export function ViewerSync({ isSignedIn }: { isSignedIn: boolean }) {
  useEffect(() => {
    useViewer.setState({ viewer: isSignedIn ? "customer" : "guest" });
  }, [isSignedIn]);

  return null;
}
