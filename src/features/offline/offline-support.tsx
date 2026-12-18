"use client";

import { useEffect } from "react";

/** Installs the service worker that lets the app open without a connection. */
export function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        // Files loaded before the worker took over, such as fonts, get saved too.
        const urls = performance.getEntriesByType("resource").map((entry) => entry.name);
        registration.active?.postMessage({ type: "keep", urls });
      })
      .catch((error) => console.warn("Offline support is unavailable:", error));
  }, []);
  return null;
}
