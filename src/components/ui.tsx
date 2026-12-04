"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { AlertCircle, Check, Clock, X } from "lucide-react";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { DocStatus } from "@/lib/types";

export const cn = clsx;

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function Mark({ className = "size-8", fg = "#0f766e", acc = "#f6f4ef" }: { className?: string; fg?: string; acc?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M60 112 C60 112 22 74 22 48 a38 38 0 0 1 76 0 C98 74 60 112 60 112 Z" fill={fg} />
      <path d="M51 36 v-3 a5 5 0 0 1 5 -5 h8 a5 5 0 0 1 5 5 v3" fill="none" stroke={acc} strokeWidth="5" strokeLinecap="round" />
      <rect x="38" y="36" width="44" height="30" rx="8" fill={acc} />
      <rect x="56" y="44" width="8" height="14" rx="2" fill={fg} />
      <rect x="53" y="47" width="14" height="8" rx="2" fill={fg} />
    </svg>
  );
}

export function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-[22px]";
  const m = size === "lg" ? "size-10" : size === "sm" ? "size-6" : "size-8";
  return (
    <span className="inline-flex items-center gap-1.5">
      <Mark className={m} fg={dark ? "#14b8a6" : "#0f766e"} acc={dark ? "#0a2e2c" : "#f6f4ef"} />
      <span className={cn(s, "font-bold tracking-tightest", dark ? "text-white" : "text-deep")}>satchel</span>
    </span>
  );
}

export function Avatar({ name, initials, hue, size = 44, ring = false, online, photo, open }: { name: string; initials: string; hue: number; size?: number; ring?: boolean; online?: boolean; photo?: string; open?: boolean }) {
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
          style={{ background: `radial-gradient(120% 120% at 20% 10%, hsl(${hue} 70% 62%), hsl(${(hue + 30) % 360} 55% 36%))`, fontSize: size * 0.36 }}
        >
          {initials}
        </span>
      )}
      {open && <OpenRing size={size} />}
      {online !== undefined && !open && (
        <span className={cn("absolute right-0 bottom-0 rounded-full ring-2 ring-white", online ? "bg-emerald-500" : "bg-slate-300")} style={{ width: Math.max(10, size * 0.24), height: Math.max(10, size * 0.24) }} />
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
        <linearGradient id={`g-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <path d={`M ${size * 0.06} ${size / 2} A ${size * 0.44} ${size * 0.44} 0 0 0 ${size * 0.94} ${size / 2}`} fill="none" stroke={`url(#g-${id})`} strokeWidth={size * 0.13} strokeLinecap="round" />
      {size >= 80 && (
        <text fill="#fff" fontSize={size * 0.085} fontWeight={800} letterSpacing={size * 0.004}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">#OPENTOSHIFTS</textPath>
        </text>
      )}
    </svg>
  );
}

/* a crest for each hospital: our own design, not the hospital's real branding */
export function Crest({ name, short, hue, size = 44, className }: { name: string; short: string; hue: number; size?: number; className?: string }) {
  const a = `hsl(${hue} 75% 55%)`;
  const b = `hsl(${(hue + 25) % 360} 70% 28%)`;
  const letters = short.replace(/[^A-Za-z ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const gid = `crest-${short.replace(/\W/g, "")}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`${name} crest`} className={cn("shrink-0 drop-shadow-[0_6px_10px_rgba(10,46,44,.18)]", className)}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${gid})`} />
      <rect x="2.5" y="2.5" width="59" height="59" rx="17.5" fill="none" stroke="rgba(255,255,255,.35)" />
      <path d="M32 12 L46 17 V30 C46 40 39.5 47 32 51 C24.5 47 18 40 18 30 V17 Z" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.7)" strokeWidth="1.6" />
      <rect x="29.6" y="19" width="4.8" height="11" rx="1.2" fill="#fff" />
      <rect x="26.5" y="22.1" width="11" height="4.8" rx="1.2" fill="#fff" />
      <text x="32" y="43.5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff" letterSpacing=".5" fontFamily="var(--font-dm), sans-serif">{letters}</text>
    </svg>
  );
}

const statusStyle: Record<DocStatus, { label: string; cls: string; Icon: typeof Check }> = {
  verified: { label: "Verified", cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", Icon: Check },
  expiring: { label: "Expiring soon", cls: "bg-amber-50 text-amber-700 ring-amber-600/20", Icon: Clock },
  expired: { label: "Expired", cls: "bg-red-50 text-red-700 ring-red-600/15", Icon: X },
  missing: { label: "Missing", cls: "bg-slate-100 text-slate-500 ring-slate-400/20", Icon: AlertCircle },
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

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "dark" | "ghost" | "soft" | "danger"; size?: "sm" | "md" | "lg"; children: ReactNode };

export function Button({ variant = "primary", size = "md", className, children, ...rest }: BtnProps) {
  const v = {
    primary: "btn-grad",
    dark: "bg-deep text-white hover:bg-black",
    ghost: "bg-transparent text-deep hover:bg-black/5",
    soft: "bg-teal-mist text-teal-brand hover:bg-teal-soft",
    danger: "bg-red-50 text-red-700 hover:bg-red-100",
  }[variant];
  const s = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base" }[size];
  return (
    <button
      className={cn("inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-bright", v, s, className)}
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
      className={cn("relative h-[31px] w-[51px] shrink-0 cursor-pointer rounded-full transition-colors duration-200", checked ? "bg-emerald-500" : "bg-slate-300")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }} className={cn("absolute top-[2px] size-[27px] rounded-full bg-white shadow-md", checked ? "right-[2px]" : "left-[2px]")} />
    </button>
  );
}

export function Progress({ value, max, tone = "teal" }: { value: number; max: number; tone?: "teal" | "slate" }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${(value / Math.max(1, max)) * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        className={cn("h-full rounded-full", tone === "teal" ? "bg-gradient-to-r from-teal-bright to-teal-brand" : "bg-slate-400")}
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
      <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-teal-mist text-teal-brand">{icon}</div>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>
    </div>
  );
}
