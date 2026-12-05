"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { AlertCircle, Check, Clock, X } from "lucide-react";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { DocStatus } from "@/lib/types";
import { HospitalLogo } from "./HospitalLogo";

export const cn = clsx;

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

/* the smiling bag, traced from the master artwork in docs/Satchel-Brand-Guidelines-Night.pdf (p14).
   Never redraw or recolour the smile. The spark drops below 32 px; `edge` gives the reversed version for Night grounds. */
export function Mark({ className = "size-8", spark = true, edge = false }: { className?: string; spark?: boolean; edge?: boolean }) {
  return (
    <svg viewBox={spark ? "4.5 4.5 54.5 54.5" : "4.6 8 49.8 50.6"} className={className} aria-hidden>
      <path d="M19.63 20.84V17.9a7.04 7.04 0 0 1 7.04-7.04h5.87a7.04 7.04 0 0 1 7.04 7.04v2.94" fill="none" stroke={edge ? "#E4D8FB" : "#1B1626"} strokeWidth="4.7" strokeLinecap="round" />
      <rect x="5.25" y="18.79" width="48.73" height="39.33" rx="16.14" fill="#1B1626" stroke={edge ? "#E4D8FB" : "none"} strokeWidth={edge ? 1.6 : 0} />
      <path d="M19.63 38.45c6.66 5.87 13.31 5.87 19.96 0" fill="none" stroke="#F2896A" strokeWidth="4.7" strokeLinecap="round" />
      {spark && (
        <g fill="none" strokeWidth="2.64" strokeLinecap="round">
          <path d="M46.64 10.86l2.94-4.7" stroke="#F2896A" />
          <path d="M50.75 14.38l4.7-2.93" stroke="#A78BFA" />
          <path d="M51.92 19.67h5.29" stroke="#F2896A" />
        </g>
      )}
    </svg>
  );
}

/* bag and name always together (p14). Wordmark: lowercase, ExtraBold, set tight; gap is a fifth of the bag's width */
export function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-[22px]";
  const m = size === "lg" ? "size-10" : size === "sm" ? "size-6" : "size-8";
  return (
    <span className="inline-flex items-center gap-1.5">
      <Mark className={m} spark={size !== "sm"} edge={dark} />
      <span className={cn(s, "font-extrabold tracking-tightest", dark ? "text-white" : "text-night")}>satchel</span>
    </span>
  );
}

export function Avatar({ name, initials, size = 44, ring = false, online, photo, open }: { name: string; initials: string; hue: number; size?: number; ring?: boolean; online?: boolean; photo?: string; open?: boolean }) {
  const [broken, setBroken] = useState(false);
  const showPhoto = photo && !broken;
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={name} onError={() => setBroken(true)} loading="lazy" className={cn("size-full rounded-full bg-slate-100 object-cover", ring && "ring-4 ring-white")} />
      ) : (
        <span
          role="img"
          aria-label={name}
          className={cn("flex size-full items-center justify-center rounded-full font-semibold text-white", ring && "ring-4 ring-white")}
          style={{ background: "#6F52E6", fontSize: size * 0.36 }}
        >
          {initials}
        </span>
      )}
      {open && <OpenRing size={size} />}
      {online !== undefined && !open && (
        <span className={cn("absolute right-0 bottom-0 rounded-full ring-2 ring-white", online ? "bg-ok" : "bg-slate-300")} style={{ width: Math.max(10, size * 0.24), height: Math.max(10, size * 0.24) }} />
      )}
    </span>
  );
}

/* LinkedIn-style "open to" frame: a green arc with text around the bottom of the photo */
function OpenRing({ size }: { size: number }) {
  const r = size / 2 - 2;
  const id = `arc-${size}`;
  return (
    <svg className="pointer-events-none absolute inset-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <defs>
        <path id={id} d={`M ${size / 2 - r * Math.cos(Math.PI / 5)} ${size / 2 + r * Math.sin(Math.PI / 5) * -1 + r * 0.95} A ${r - size * 0.06} ${r - size * 0.06} 0 0 0 ${size / 2 + r * Math.cos(Math.PI / 5)} ${size / 2 + r * Math.sin(Math.PI / 5) * -1 + r * 0.95}`} />
              </defs>
      <path d={`M ${size * 0.06} ${size / 2} A ${size * 0.44} ${size * 0.44} 0 0 0 ${size * 0.94} ${size / 2}`} fill="none" stroke="#356B17" strokeWidth={size * 0.13} strokeLinecap="round" />
      {size >= 80 && (
        <text fill="#fff" fontSize={size * 0.085} fontWeight={800} letterSpacing={size * 0.004}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">#OPENTOSHIFTS</textPath>
        </text>
      )}
    </svg>
  );
}

/* each hospital's emblem: made-up demo logos, not real hospital or government branding */
export function Crest(props: { name: string; short: string; hue: number; size?: number; className?: string }) {
  return <HospitalLogo {...props} />;
}

const statusStyle: Record<DocStatus, { label: string; cls: string; Icon: typeof Check }> = {
  verified: { label: "Verified", cls: "bg-ok-fill text-ok ring-ok/15", Icon: Check },
  expiring: { label: "Expiring soon", cls: "bg-warn-fill text-warn ring-warn/20", Icon: Clock },
  expired: { label: "Expired", cls: "bg-bad-fill text-bad ring-bad/15", Icon: X },
  missing: { label: "Missing", cls: "bg-missing-fill text-missing ring-missing/20", Icon: AlertCircle },
};

export function StatusBadge({ status, label, small }: { status: DocStatus; label?: string; small?: boolean }) {
  const s = statusStyle[status];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full font-semibold ring-1 ring-inset", s.cls, small ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs")}>
      <s.Icon className={small ? "size-3" : "size-3.5"} aria-hidden strokeWidth={2.6} />
      {label ?? s.label}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "coral" | "dark" | "ghost" | "soft" | "danger"; size?: "sm" | "md" | "lg"; children: ReactNode };

export function Button({ variant = "primary", size = "md", className, children, ...rest }: BtnProps) {
  const v = {
    primary: "btn-grad",
    coral: "btn-coral",
    dark: "bg-night text-white hover:bg-night/90",
    ghost: "bg-transparent text-night hover:bg-black/5",
    soft: "bg-lavender-mist text-violet-ink hover:bg-lavender",
    danger: "bg-bad-fill text-bad hover:ring-1 hover:ring-bad/30",
  }[variant];
  const s = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base" }[size];
  return (
    <button
      className={cn("inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet", v, s, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass rounded-[24px]", className)} {...rest}>
      {children}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-[31px] w-[51px] shrink-0 cursor-pointer rounded-full transition-colors duration-200", checked ? "bg-ok" : "bg-slate-300")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }} className={cn("absolute top-[2px] size-[27px] rounded-full bg-white shadow-md", checked ? "right-[2px]" : "left-[2px]")} />
    </button>
  );
}

export function Progress({ value, max, tone = "brand" }: { value: number; max: number; tone?: "brand" | "slate" }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${(value / Math.max(1, max)) * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        className={cn("h-full rounded-full", tone === "brand" ? "bg-violet" : "bg-slate-400")}
      />
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between px-1">
      <h3 className="text-[13px] font-semibold tracking-wide text-muted uppercase">{children}</h3>
      {action}
    </div>
  );
}

export function Empty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-lavender-mist text-violet-ink">{icon}</div>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>
    </div>
  );
}
