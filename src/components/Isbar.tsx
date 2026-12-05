"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/components/ui";
import { ISBAR } from "@/lib/handover";
import type { Isbar, IsbarSection } from "@/lib/types";

type Key = (typeof ISBAR)[number]["key"];

function Letter({ letter, done }: { letter: string; done?: boolean }) {
  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold transition-colors", done ? "bg-ok text-white" : "bg-lavender-mist text-violet-ink")}>
      {done ? <Check className="size-4" strokeWidth={3} /> : letter}
    </span>
  );
}

/* Read-then-approve: every section has to be opened before the doctor can approve. */
export function IsbarReview({ isbar, identify, seen, onOpen, onEdit }: { isbar: Isbar; identify: string[]; seen: Set<Key>; onOpen: (k: Key) => void; onEdit?: (k: IsbarSection, v: string) => void }) {
  const [open, setOpen] = useState<Key | null>(null);
  return (
    <div className="lg divide-y divide-line overflow-hidden">
      {ISBAR.map((s) => {
        const isOpen = open === s.key;
        return (
          <div key={s.key}>
            <button
              onClick={() => {
                setOpen(isOpen ? null : s.key);
                onOpen(s.key);
              }}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left"
            >
              <Letter letter={s.letter} done={seen.has(s.key)} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{s.title}</span>
                <span className="block truncate text-[12.5px] text-muted">{isOpen ? s.hint : s.key === "identify" ? identify[1] : isbar[s.key] || "Nothing yet"}</span>
              </span>
              <ChevronDown className={cn("size-5 text-slate-400 transition-transform", isOpen && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="px-4 pb-4">
                    {s.key !== "identify" && !onEdit ? (
                      <p className="rounded-2xl bg-slate-50 p-3 text-[14px] leading-relaxed">{isbar[s.key] || <span className="text-muted">Not given</span>}</p>
                    ) : s.key === "identify" ? (
                      <ul className="space-y-1 rounded-2xl bg-slate-50 p-3 text-[14px]">
                        {identify.map((l) => <li key={l}>{l}</li>)}
                        <li className="pt-1 text-[12px] text-muted">The patient is never named on the ticket.</li>
                      </ul>
                    ) : (
                      <textarea
                        value={isbar[s.key]}
                        onChange={(e) => onEdit?.(s.key as IsbarSection, e.target.value)}
                        rows={Math.max(3, Math.ceil(isbar[s.key].length / 38))}
                        placeholder="Nothing yet. Type here if it matters for the handover."
                        className="w-full rounded-2xl bg-slate-50 p-3 text-[14.5px] leading-relaxed outline-none focus:ring-2 focus:ring-violet"
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* The handover as the receiving hospital sees it. */
export function IsbarView({ isbar, identify, className }: { isbar: Isbar; identify: string[]; className?: string }) {
  return (
    <dl className={cn("space-y-3", className)}>
      {ISBAR.map((s) => (
        <div key={s.key} className="flex gap-3">
          <Letter letter={s.letter} />
          <div className="min-w-0 flex-1">
            <dt className="text-[12px] font-bold tracking-wide text-muted uppercase">{s.title}</dt>
            <dd className="text-[14px] leading-relaxed">{s.key === "identify" ? identify.join(" · ") : isbar[s.key] || <span className="text-muted">Not given</span>}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
