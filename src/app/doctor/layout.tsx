"use client";

import { motion } from "framer-motion";
import { Ambulance, CalendarDays, Hospital, Inbox, Monitor, RotateCcw, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo, cn, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

const TABS = [
  { href: "/doctor", label: "Profile", Icon: UserRound },
  { href: "/doctor/calendar", label: "Calendar", Icon: CalendarDays },
  { href: "/doctor/shifts", label: "Shifts", Icon: Inbox },
  { href: "/doctor/hospitals", label: "Hospitals", Icon: Hospital },
  { href: "/doctor/transfer", label: "Transfer", Icon: Ambulance },
];

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const { me, requests, reset } = useStore();
  const pending = requests.filter((r) => r.doctorId === me.doctorId && r.status === "pending").length;
  const hideTabs = path.startsWith("/doctor/onboarding");

  return (
    <div className="min-h-dvh bg-[#eef1f0] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10 lg:px-8">
      {/* desktop side panel */}
      <aside className="hidden flex-col items-end gap-5 lg:flex">
        <div className="max-w-xs text-right">
          <Logo />
          <p className="mt-4 text-2xl font-bold tracking-tightest">Doctor app</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">This is the phone app doctors use. Open the hospital dashboard in another tab to see both sides update live.</p>
          <div className="mt-5 flex flex-col items-end gap-2">
            <Link href="/hospital" target="_blank" className="inline-flex items-center gap-2 rounded-full bg-deep px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
              <Monitor className="size-4" /> Open hospital dashboard
            </Link>
            <Link href="/start?as=doctor" className="text-sm font-semibold text-teal-brand hover:underline">Switch doctor</Link>
            <button
              onClick={() => {
                reset();
                toast("Demo reset", "info");
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted hover:text-deep"
            >
              <RotateCcw className="size-3.5" /> Reset demo
            </button>
          </div>
        </div>
      </aside>

      {/* phone */}
      <div className="relative mx-auto h-dvh w-full overflow-hidden bg-[#f6f7f7] lg:my-6 lg:h-[860px] lg:max-h-[calc(100dvh-48px)] lg:w-[400px] lg:rounded-[56px] lg:border-[12px] lg:border-deep lg:shadow-[0_50px_100px_-30px_rgba(10,46,44,.55)]">
        <div className="pointer-events-none absolute top-2.5 left-1/2 z-[60] hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-deep lg:block" />
        <div id="phone" className="relative flex h-full flex-col">
          <div className="thin-scroll no-scroll min-h-0 flex-1 overflow-y-auto pb-24">
            {hydrated ? (
              <motion.div key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                {children}
              </motion.div>
            ) : (
              <div className="space-y-3 p-5 pt-16">
                <div className="shimmer h-40 rounded-3xl" />
                <div className="shimmer h-20 rounded-3xl" />
                <div className="shimmer h-56 rounded-3xl" />
              </div>
            )}
          </div>
          {!hideTabs && (
            <nav className="absolute inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/85 pb-[max(env(safe-area-inset-bottom),10px)] backdrop-blur-xl lg:pb-4" aria-label="Doctor app">
              <ul className="grid grid-cols-5">
                {TABS.map((t) => {
                  const active = t.href === "/doctor" ? path === "/doctor" || path.startsWith("/doctor/documents") : path.startsWith(t.href);
                  return (
                    <li key={t.href}>
                      <Link href={t.href} className={cn("relative flex flex-col items-center gap-1 pt-2.5 pb-1 text-[11px] font-semibold transition-colors", active ? "text-teal-brand" : "text-slate-400 hover:text-slate-600")}>
                        <span className="relative">
                          <t.Icon className="size-[22px]" strokeWidth={active ? 2.4 : 2} />
                          {t.label === "Shifts" && hydrated && pending > 0 && <span className="absolute -top-1 -right-2 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] text-white">{pending}</span>}
                        </span>
                        {t.label}
                        {active && <motion.span layoutId="tab-dot" className="absolute top-0 h-[3px] w-8 rounded-b-full bg-teal-brand" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>

      <aside className="hidden lg:block" />
    </div>
  );
}
