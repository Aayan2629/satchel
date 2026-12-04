"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/components/ui";

// floating liquid-glass tab bar: a soft pill glides under the active tab
export type GlassTab = { href: string; label: string; Icon: LucideIcon; badge?: number };

export function GlassTabBar({ tabs, active }: { tabs: GlassTab[]; active: number }) {
  return (
    <div
      className="relative mx-auto flex h-[66px] items-stretch rounded-[30px] p-1.5"
      style={{
        background: "linear-gradient(180deg, rgba(255,255,255,.78) 0%, rgba(240,250,248,.66) 100%)",
        WebkitBackdropFilter: "blur(26px) saturate(180%)",
        backdropFilter: "blur(26px) saturate(180%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 1px rgba(255,255,255,.6), 0 0 0 1px rgba(10,46,44,.06), 0 22px 44px -18px rgba(10,46,44,.45)",
      }}
    >
      {tabs.map((t, i) => {
        const on = i === active;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-label={t.label}
            aria-current={on ? "page" : undefined}
            className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-teal-bright"
          >
            {on && (
              <motion.span
                layoutId="tab-pill"
                transition={{ type: "spring", stiffness: 480, damping: 36, mass: 0.8 }}
                className="absolute inset-0 rounded-[24px]"
                style={{
                  background: "radial-gradient(120% 140% at 30% 0%, rgba(94,234,212,.5), transparent 60%), linear-gradient(180deg, rgba(255,255,255,.95), rgba(230,247,244,.9))",
                  boxShadow: "inset 0 1px 0 #fff, 0 0 0 1px rgba(15,118,110,.14), 0 8px 18px -10px rgba(15,118,110,.6)",
                }}
              />
            )}
            <motion.span animate={{ y: on ? -1 : 0, scale: on ? 1.06 : 1 }} transition={{ type: "spring", stiffness: 500, damping: 28 }} className={cn("relative transition-colors", on ? "text-teal-brand" : "text-[#4b6865]")}>
              <t.Icon className="size-[22px]" strokeWidth={on ? 2.3 : 1.9} />
              <AnimatePresence>
                {!!t.badge && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1.5 -right-2.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white ring-2 ring-white"
                  >
                    {t.badge}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.span>
            <span className={cn("relative text-[10.5px] leading-none font-semibold tracking-tight transition-colors", on ? "text-teal-brand" : "text-[#5b7774]")}>{t.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
