"use client";

import { motion } from "framer-motion";
import { Ambulance, BriefcaseMedical, Hospital, MessageCircle, Monitor, RotateCcw, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FloatingTabBar } from "@/components/FloatingTabBar";
import { Logo, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

const TABS = [
  { href: "/doctor", label: "Profile", Icon: UserRound },
  { href: "/doctor/shifts", label: "Shifts", Icon: BriefcaseMedical },
  { href: "/doctor/messages", label: "Messages", Icon: MessageCircle },
  { href: "/doctor/hospitals", label: "Hospitals", Icon: Hospital },
];
const ACTION = { href: "/doctor/transfer", label: "Transfer a patient", Icon: Ambulance };

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const { me, requests, threads, tickets, reset } = useStore();
  const activeTransfers = tickets.filter((t) => t.doctorId === me.doctorId && !t.closed).length;
  const [compact, setCompact] = useState(false);
  const lastY = useRef(0);
  useEffect(() => setCompact(false), [path]);
  const unread = threads.filter((t) => t.doctorId === me.doctorId).reduce((a, t) => a + t.unreadDoctor, 0);
  const pending = requests.filter((r) => r.doctorId === me.doctorId && r.status === "pending").length;
  const hideTabs = path.startsWith("/doctor/onboarding");

  return (
    <div className="min-h-dvh bg-[#e9ece8] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10 lg:px-8">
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
      <div className="relative mx-auto h-dvh w-full overflow-hidden bg-[#f4f5f2] lg:my-6 lg:h-[860px] lg:max-h-[calc(100dvh-48px)] lg:w-[400px] lg:rounded-[56px] lg:border-[12px] lg:border-deep lg:shadow-[0_50px_100px_-30px_rgba(10,46,44,.55)]">
        <div className="pointer-events-none absolute top-2.5 left-1/2 z-[60] hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-deep lg:block" />
        <div id="phone" className="relative flex h-full flex-col">
          <div
            className="thin-scroll no-scroll min-h-0 flex-1 overflow-y-auto pb-32"
            onScroll={(e) => {
              const y = e.currentTarget.scrollTop;
              if (Math.abs(y - lastY.current) > 8) {
                setCompact(y > lastY.current && y > 80);
                lastY.current = y;
              }
            }}
          >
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
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),14px)] lg:pb-5">
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f4f5f2] via-[#f4f5f2]/80 to-transparent" />
              <div className="pointer-events-auto relative">
                <FloatingTabBar
                  compact={compact}
                  tabs={TABS.map((t) => ({ ...t, badge: !hydrated ? 0 : t.label === "Shifts" ? pending : t.label === "Messages" ? unread : 0 }))}
                  active={TABS.findIndex((t) => (t.href === "/doctor" ? path === "/doctor" || path.startsWith("/doctor/documents") : t.href === "/doctor/shifts" ? path.startsWith(t.href) || path.startsWith("/doctor/calendar") : path.startsWith(t.href)))}
                  action={{ ...ACTION, on: path.startsWith(ACTION.href), badge: hydrated ? activeTransfers : 0 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <aside className="hidden lg:block" />
    </div>
  );
}
