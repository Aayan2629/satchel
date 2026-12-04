"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/components/ui";

// floating pill nav (iOS 26 style) with the urgent action split out as its own button
export type PillTab = { href: string; label: string; Icon: LucideIcon; badge?: number };

const spring = { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.9 };

export function FloatingTabBar({ tabs, active, action, compact }: { tabs: PillTab[]; active: number; action: PillTab & { on: boolean }; compact: boolean }) {
  return (
    <div className="flex items-end justify-center gap-2.5">
      <motion.nav
        layout
        transition={spring}
        aria-label="Main"
        className="flex h-[62px] items-center gap-1 rounded-full bg-[#102321]/88 p-[7px] shadow-[0_18px_40px_-14px_rgba(6,24,22,.65),inset_0_1px_0_rgba(255,255,255,.12)] ring-1 ring-white/10 backdrop-blur-xl"
      >
        {tabs.map((t, i) => {
          const on = i === active;
          const hidden = compact && !on && active >= 0;
          return (
            <motion.div key={t.href} layout transition={spring} className={cn("relative", hidden && "pointer-events-none")} animate={{ opacity: hidden ? 0 : 1, width: hidden ? 0 : "auto" }}>
              <Link
                href={t.href}
                aria-label={t.label}
                aria-current={on ? "page" : undefined}
                className="relative flex h-12 items-center justify-center rounded-full px-3.5 outline-none focus-visible:ring-2 focus-visible:ring-teal-bright"
              >
                {on && <motion.span layoutId="pill-active" transition={spring} className="absolute inset-0 rounded-full bg-white shadow-[0_6px_16px_-6px_rgba(0,0,0,.45)]" />}
                <span className={cn("relative flex items-center gap-2", on ? "text-deep" : "text-white/70")}>
                  <t.Icon className="size-[21px]" strokeWidth={on ? 2.3 : 1.9} />
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={spring}
                        className="overflow-hidden text-[13.5px] font-semibold whitespace-nowrap"
                      >
                        {t.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                {!!t.badge && <span className={cn("absolute flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2", on ? "top-0.5 right-0.5 ring-white" : "top-1 right-1 ring-[#102321]")}>{t.badge}</span>}
              </Link>
            </motion.div>
          );
        })}
      </motion.nav>

      <motion.div layout transition={spring} animate={{ scale: compact ? 0.86 : 1 }}>
        <Link
          href={action.href}
          aria-label={action.label}
          aria-current={action.on ? "page" : undefined}
          className={cn(
            "relative flex size-[62px] items-center justify-center rounded-full text-white shadow-[0_16px_34px_-12px_rgba(190,18,60,.75),inset_0_1px_0_rgba(255,255,255,.35)] outline-none focus-visible:ring-2 focus-visible:ring-red-300",
            "bg-[radial-gradient(120%_120%_at_30%_20%,#fb7185_0%,#e11d48_45%,#9f1239_100%)]",
            action.on && "ring-[3px] ring-white",
          )}
        >
          <action.Icon className="size-[24px]" strokeWidth={2.2} />
          {!!action.badge && <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-red-600 shadow">{action.badge}</span>}
        </Link>
      </motion.div>
    </div>
  );
}
