"use client";

import { AnimatePresence, motion, useMotionValueEvent, useSpring, useTransform, useVelocity } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/components/ui";

// glass tab bar where the active tab sits in a circle cradled by a cut-out that slides along the bar
// inspired by the "Glassy Navigation Tabs V5" bar by code.xr

const H = 60; // bar height
const DOT = 52; // active circle size
const T = DOT / 2 + 4; // top edge of the bar sits through the circle's centre
const R = 30; // corner radius
const GAP = 6; // space between circle and cradle
const K = 12; // softness where the bar dips into the cradle
const NR = DOT / 2 + GAP; // cradle radius
const A = Math.sqrt((NR + K) ** 2 - K ** 2); // half width of the cradle opening
const LIP = 10; // little lip when the circle is at either end
const PAD = A + LIP;

// bar outline with a round cradle cut into the top edge under the active circle
function barPath(w: number, cx: number) {
  const b = T + H;
  const px = (A * NR) / (NR + K);
  const py = T + (K * NR) / (NR + K);
  const rl = Math.max(LIP, Math.min(R, cx - A));
  const rr = Math.max(LIP, Math.min(R, w - cx - A));
  return [
    `M 0 ${T + rl}`,
    `A ${rl} ${rl} 0 0 1 ${rl} ${T}`,
    `L ${cx - A} ${T}`,
    `A ${K} ${K} 0 0 1 ${cx - px} ${py}`,
    `A ${NR} ${NR} 0 0 0 ${cx + px} ${py}`,
    `A ${K} ${K} 0 0 1 ${cx + A} ${T}`,
    `L ${w - rr} ${T}`,
    `A ${rr} ${rr} 0 0 1 ${w} ${T + rr}`,
    `L ${w} ${b - R}`,
    `A ${R} ${R} 0 0 1 ${w - R} ${b}`,
    `L ${R} ${b}`,
    `A ${R} ${R} 0 0 1 0 ${b - R}`,
    "Z",
  ].join(" ");
}

export type GlassTab = { href: string; label: string; Icon: LucideIcon; badge?: number };

export function GlassTabBar({ tabs, active }: { tabs: GlassTab[]; active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(360);
  const centre = (i: number, width = w) => PAD + ((width - PAD * 2) / Math.max(1, tabs.length - 1)) * i;

  const x = useSpring(centre(Math.max(0, active)), { stiffness: 300, damping: 28, mass: 1 });
  const v = useVelocity(x);
  const stretch = useTransform(v, [-2400, 0, 2400], [1.22, 1, 1.22]);
  const squash = useTransform(v, [-2400, 0, 2400], [0.86, 1, 0.86]);
  const dotLeft = useTransform(x, (c) => c - DOT / 2);
  const [d, setD] = useState(() => barPath(360, centre(Math.max(0, active), 360)));

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    x.set(centre(Math.max(0, active)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, w]);

  useMotionValueEvent(x, "change", (c) => setD(barPath(w, c)));
  useEffect(() => setD(barPath(w, x.get())), [w, x]);

  const current = tabs[active];

  return (
    <div ref={ref} className="relative" style={{ height: H + T }}>
      {/* shadow that follows the bar's real shape */}
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={H + T} aria-hidden style={{ filter: "blur(14px)", opacity: 0.28 }}>
        <path d={d} fill="#0a2e2c" transform="translate(0 10)" />
      </svg>

      {/* frosted glass, clipped to the bar shape */}
      <div
        className="absolute inset-0 backdrop-blur-2xl backdrop-saturate-150"
        style={{ clipPath: `path('${d}')`, background: "linear-gradient(180deg, rgba(255,255,255,.93) 0%, rgba(240,253,250,.88) 55%, rgba(226,240,238,.9) 100%)" }}
        aria-hidden
      />
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={H + T} aria-hidden>
        <defs>
          <linearGradient id="gtb-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity=".35" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#gtb-edge)" strokeWidth="1.5" />
        <path d={d} fill="none" stroke="rgba(15,118,110,.12)" strokeWidth=".75" transform="translate(0 .75)" />
      </svg>

      {/* active circle */}
      {current && (
        <motion.div className="pointer-events-none absolute z-10" style={{ left: dotLeft, top: T - DOT / 2, width: DOT, height: DOT, scaleX: stretch, scaleY: squash }} aria-hidden>
          <span className="absolute inset-[-10px] rounded-full bg-[#14b8a6]/35 blur-xl" />
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(120%_120%_at_30%_20%,#5eead4_0%,#14b8a6_38%,#0f766e_72%,#0b4f49_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,.7),inset_0_-6px_12px_rgba(0,0,0,.18),0_10px_22px_-8px_rgba(15,118,110,.8)]" />
          <span className="absolute inset-[3px] rounded-full ring-1 ring-white/35" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current.href}
              initial={{ scale: 0.3, opacity: 0, rotate: -25, y: 6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0, y: 0 }}
              exit={{ scale: 0.3, opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 520, damping: 26, delay: 0.05 }}
              className="absolute inset-0 flex items-center justify-center text-white"
            >
              <current.Icon className="size-[22px]" strokeWidth={2.3} />
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}

      {/* handle line, like the reference */}
      <span className="pointer-events-none absolute bottom-[7px] left-1/2 h-[4px] w-[34%] -translate-x-1/2 rounded-full bg-[#0a2e2c]/15" aria-hidden />

      {/* tab targets */}
      <ul className="absolute inset-x-0 bottom-0 z-20 flex" style={{ height: H }}>
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <li key={t.href} className="absolute top-0 h-full" style={{ left: centre(i) - 28, width: 56 }}>
              <Link href={t.href} aria-label={t.label} aria-current={on ? "page" : undefined} title={t.label} className="group relative flex h-full w-full flex-col items-center justify-center pb-1">
                <motion.span
                  animate={{ opacity: on ? 0 : 1, y: on ? -10 : 0, scale: on ? 0.6 : 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="relative text-[#3f5f5c] transition-colors group-hover:text-teal-brand"
                >
                  <t.Icon className="size-[23px]" strokeWidth={1.9} />
                </motion.span>
                {!!t.badge && (
                  <span className={cn("absolute flex size-[18px] items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white", on ? "-top-[22px] right-0 z-20" : "top-2.5 right-2")}>{t.badge}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
