"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { create } from "zustand";

type Toast = { id: number; text: string; tone: "ok" | "info" | "warn" };

export const useToast = create<{ toasts: Toast[]; push: (text: string, tone?: Toast["tone"]) => void }>((set) => ({
  toasts: [],
  push: (text, tone = "ok") => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
}));

export const toast = (text: string, tone?: Toast["tone"]) => useToast.getState().push(text, tone);

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  return (
    <div className="toast-stack pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.tone === "ok" ? CheckCircle2 : t.tone === "warn" ? AlertTriangle : Info;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl bg-night px-4 py-3 text-sm font-medium text-white shadow-lift"
            >
              <Icon className={t.tone === "warn" ? "size-4 text-[#F5C95C]" : "size-4 text-lilac"} aria-hidden />
              {t.text}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
