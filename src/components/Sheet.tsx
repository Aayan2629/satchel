"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type SheetProps = { open: boolean; onClose: () => void; title?: string; children: ReactNode; variant?: "sheet" | "dialog" | "drawer" };

function DoctorSheet({ onClose, title, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} aria-label={title || "Details"} onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-night shadow-lift backdrop:bg-night/45 sm:inset-0 sm:m-auto sm:max-w-lg sm:rounded-2xl">
    <div className="flex max-h-[90dvh] flex-col">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-3">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-slate-100"><X size={18}/></button>
      </div>
      <div className="thin-scroll overflow-y-auto overscroll-contain px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
    </div>
  </dialog>;
}

export function Sheet(props: SheetProps) {
  if (!props.variant || props.variant === "sheet") return props.open ? <DoctorSheet {...props} /> : null;
  return <DesktopPanel {...props} />;
}

function DesktopPanel({ open, onClose, title, children, variant }: SheetProps) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);

  const panel =
    variant === "drawer"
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
            className="fixed inset-0 z-40 bg-night/40 backdrop-blur-[2px]"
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
