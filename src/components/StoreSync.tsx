"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

// keeps the doctor tab and the hospital tab in sync during the demo
export function StoreSync() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "satchel-demo-v4") useStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
