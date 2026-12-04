"use client";

import { useId, type ReactNode } from "react";

/*
 * Made-up emblems for the demo hospitals. Each one gets its own symbol drawn from the town
 * (outback sunrise, river, mine ridge...) and its own colour, so no two look alike.
 * None of this is real hospital or government branding.
 */

type Symbol = (fill: string) => ReactNode;

const SYMBOLS: Record<string, Symbol> = {
  // outback sunrise over the plains
  sunrise: (f) => (
    <>
      <path d="M5.5 15.5a6.5 6.5 0 0 1 13 0z" fill={f} />
      <path d="M12 4.2v2.6M5.4 7.3l1.8 1.8M18.6 7.3l-1.8 1.8M2.8 12.6h2.4M18.8 12.6h2.4" stroke={f} strokeWidth="1.7" strokeLinecap="round" />
      <rect x="2.5" y="17" width="19" height="1.9" rx=".95" fill={f} />
      <rect x="6" y="20.2" width="12" height="1.6" rx=".8" fill={f} opacity=".55" />
    </>
  ),
  // red hills and a mine headframe
  hills: (f) => (
    <>
      <circle cx="17.5" cy="6.5" r="2.6" fill={f} opacity=".6" />
      <path d="M1.8 20.5 8 10.8l3.6 5 3.2-4.2 7.4 8.9z" fill={f} />
      <path d="M7.2 9.2V4.6m-2 2h4" stroke={f} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  // river bends
  river: (f) => (
    <>
      <path d="M3 7.5c3-2.4 6 2.4 9 0s6-2.4 9 0" stroke={f} strokeWidth="2.1" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M3 12.5c3-2.4 6 2.4 9 0s6-2.4 9 0" stroke={f} strokeWidth="2.1" fill="none" strokeLinecap="round" opacity=".8" />
      <path d="M3 17.5c3-2.4 6 2.4 9 0s6-2.4 9 0" stroke={f} strokeWidth="2.1" fill="none" strokeLinecap="round" />
    </>
  ),
  // the Southern Cross
  stars: (f) => (
    <>
      <path d="m12 2.2 1 2.4 2.5.2-1.9 1.6.6 2.5L12 7.6 9.8 8.9l.6-2.5-1.9-1.6 2.5-.2z" fill={f} />
      <path d="m12 14.6 1.2 2.9 3 .2-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.2z" fill={f} />
      <path d="m5.2 9.2.8 1.9 2 .2-1.5 1.3.5 2-1.8-1-1.7 1 .4-2-1.5-1.3 2-.2z" fill={f} opacity=".8" />
      <path d="m18.6 8.2.8 1.8 2 .2-1.5 1.3.4 2-1.7-1.1-1.8 1.1.5-2-1.5-1.3 2-.2z" fill={f} opacity=".8" />
      <circle cx="15" cy="13.2" r="1" fill={f} opacity=".7" />
    </>
  ),
  // orchard leaf
  leaf: (f) => (
    <>
      <path d="M12.4 21.2C6 19.8 3.6 14 5.4 6.4c6.8-.6 13 2.6 13 9 0 3.4-2.4 5.4-6 5.8z" fill={f} />
      <path d="M8.6 9.6c2.4 3 3.8 6.4 4.2 11.4" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".75" />
      <path d="M13.2 4.8c.6-1.4 1.8-2.4 3.4-2.8" stroke={f} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  ),
  // the line of lode, silver ridge
  ridge: (f) => (
    <>
      <path d="M2 20.5V15l4.4-5.6 3.2 3.4 4.6-7.4 3.4 4.8L22 8.6v11.9z" fill={f} />
      <path d="M2 14.6l4.4-5.6 3.2 3.4 4.6-7.4 3.4 4.8L22 8.2" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinejoin="round" opacity=".6" />
    </>
  ),
  // generic: shield with a cross
  shield: (f) => (
    <>
      <path d="M12 2.4 20 5.4v6.2c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V5.4z" fill={f} />
      <path d="M10.6 7.6h2.8v3h3v2.8h-3v3h-2.8v-3h-3v-2.8h3z" fill="#fff" />
    </>
  ),
};

const BY_HOSPITAL: Record<string, keyof typeof SYMBOLS> = {
  bourke: "sunrise",
  cobar: "hills",
  walgett: "river",
  dubbo: "stars",
  orange: "leaf",
  "broken hill": "ridge",
  brokenhill: "ridge",
};

function symbolFor(short: string): keyof typeof SYMBOLS {
  const key = short.toLowerCase();
  if (BY_HOSPITAL[key]) return BY_HOSPITAL[key];
  const pool = Object.keys(SYMBOLS) as (keyof typeof SYMBOLS)[];
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

export function HospitalLogo({ name, short, hue, size = 44, className }: { name: string; short: string; hue: number; size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const sym = SYMBOLS[symbolFor(short)];
  const badge = Math.round(size * 0.34);
  const a = `hsl(${hue} 72% 46%)`;
  const b = `hsl(${(hue + 28) % 360} 68% 30%)`;
  return (
    <span
      role="img"
      aria-label={`${name} logo`}
      className={`relative inline-flex shrink-0 items-center justify-center bg-white ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(160deg, #ffffff 0%, hsl(${hue} 60% 97%) 100%)`,
        boxShadow: `inset 0 1px 0 #fff, 0 0 0 1px hsl(${hue} 40% 40% / .12), 0 8px 18px -10px hsl(${hue} 60% 25% / .55)`,
      }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.64} height={size * 0.64} aria-hidden>
        <defs>
          <linearGradient id={`hl-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        {sym(`url(#hl-${id})`)}
      </svg>
      {size >= 34 && (
        <span
          className="absolute flex items-center justify-center rounded-full ring-2 ring-white"
          style={{ width: badge, height: badge, right: -badge * 0.24, bottom: -badge * 0.24, background: `linear-gradient(135deg, ${a}, ${b})` }}
        >
          <svg viewBox="0 0 12 12" width={badge * 0.56} height={badge * 0.56} aria-hidden>
            <path d="M4.6 1h2.8v3.6H11v2.8H7.4V11H4.6V7.4H1V4.6h3.6z" fill="#fff" />
          </svg>
        </span>
      )}
    </span>
  );
}
