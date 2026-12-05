"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/* bottom sheet inside the phone, or a centered dialog on desktop */
export function Sheet({ open, onClose, title, children, variant = "sheet" }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; variant?: "sheet" | "dialog" | "drawer" }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(variant === "sheet" ? document.getElementById("phone") : document.body), [variant]);

  const panel =
    variant === "sheet"
      ? { cls: "absolute inset-x-0 bottom-0 max-h-[88%] rounded-t-[28px]", init: { y: "100%" }, anim: { y: 0 } }
      : variant === "drawer"
        ? { cls: "fixed top-0 right-0 bottom-0 w-full max-w-xl", init: { x: "100%" }, anim: { x: 0 } }
        : { cls: "fixed top-1/2 left-1/2 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[28px]", init: { opacity: 0, scale: 0.96 }, anim: { opacity: 1, scale: 1 } };

  if (!host) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={variant === "sheet" ? "absolute inset-0 z-40 bg-night/40 backdrop-blur-[2px]" : "fixed inset-0 z-40 bg-night/40 backdrop-blur-[2px]"}
          />
          <motion.div
            role="dialog"
            aria-modal
            aria-label={title}
            initial={panel.init}
            animate={panel.anim}
            exit={{ ...panel.init, transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className={`${panel.cls} z-50 flex flex-col overflow-hidden bg-white/92 shadow-lift backdrop-blur-2xl`}
          >
            {variant === "sheet" && <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-200" />}
            {title && (
              <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-2">
                <h2 className="text-lg font-bold tracking-tight">{title}</h2>
                <button onClick={onClose} aria-label="Close" className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                  <X className="size-4" />
                </button>
              </div>
            )}
            <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    host,
  );
}
