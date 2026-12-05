"use client";

import { motion } from "framer-motion";
import { BriefcaseMedical, Hospital, House, MessageCircle, Monitor, RotateCcw, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlassTabBar } from "@/components/GlassTabBar";
import { Logo, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

// home leads with what needs the doctor today; the profile lives in its own tab
const TABS = [
  { href: "/doctor", label: "Home", Icon: House },
  { href: "/doctor/shifts", label: "Shifts", Icon: BriefcaseMedical },
  { href: "/doctor/hospitals", label: "Hospitals", Icon: Hospital },
  { href: "/doctor/messages", label: "Messages", Icon: MessageCircle },
  { href: "/doctor/profile", label: "Profile", Icon: UserRound },
];

function activeTab(path: string) {
  if (path === "/doctor" || path.startsWith("/doctor/transfer")) return 0;
  if (path.startsWith("/doctor/shifts") || path.startsWith("/doctor/calendar")) return 1;
  if (path.startsWith("/doctor/hospitals")) return 2;
  if (path.startsWith("/doctor/messages")) return 3;
  if (path.startsWith("/doctor/profile") || path.startsWith("/doctor/documents")) return 4;
  return -1;
}

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const { me, requests, threads, reset } = useStore();
  const unread = threads.filter((t) => t.doctorId === me.doctorId).reduce((a, t) => a + t.unreadDoctor, 0);
  const pending = requests.filter((r) => r.doctorId === me.doctorId && r.status === "pending").length;
  const hideTabs = path.startsWith("/doctor/onboarding");

  return (
    <div className="min-h-dvh bg-lavender-mist lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10 lg:px-8">
      {/* desktop side panel */}
      <aside className="hidden flex-col items-end gap-5 lg:flex">
        <div className="max-w-xs text-right">
          <Logo />
          <p className="mt-4 text-2xl font-bold tracking-tightest">Doctor app</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">This is the phone app doctors use. Open the hospital dashboard in another tab to see both sides update live.</p>
          <div className="mt-5 flex flex-col items-end gap-2">
            <Link href="/hospital" target="_blank" className="inline-flex items-center gap-2 rounded-full bg-night px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
              <Monitor className="size-4" /> Open hospital dashboard
            </Link>
            <Link href="/start?as=doctor" className="text-sm font-semibold text-violet-ink hover:underline">Switch doctor</Link>
            <button
              onClick={() => {
                reset();
                toast("Demo reset", "info");
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted hover:text-night"
            >
              <RotateCcw className="size-3.5" /> Reset demo
            </button>
          </div>
        </div>
      </aside>

      {/* phone */}
      <div className="app-bg relative mx-auto h-dvh w-full overflow-hidden lg:my-6 lg:h-[860px] lg:max-h-[calc(100dvh-48px)] lg:w-[400px] lg:rounded-[56px] lg:border-[12px] lg:border-night lg:shadow-[0_50px_100px_-30px_rgba(27,22,38,.55)]">
        <div className="pointer-events-none absolute top-2.5 left-1/2 z-[60] hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-night lg:block" />
        <div id="phone" className="relative flex h-full flex-col">
          <div className="thin-scroll no-scroll min-h-0 flex-1 overflow-y-auto pb-32">
            {hydrated ? (
              <motion.div key={path} initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}>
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
            <nav className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-3 pt-6 pb-[max(env(safe-area-inset-bottom),12px)] lg:pb-5" aria-label="Doctor app">
              <div className="pointer-events-auto">
                <GlassTabBar
                  tabs={TABS.map((t) => ({ ...t, badge: !hydrated ? 0 : t.label === "Shifts" ? pending : t.label === "Messages" ? unread : 0 }))}
                  active={activeTab(path)}
                />
              </div>
            </nav>
          )}
        </div>
      </div>

      <aside className="hidden lg:block" />
    </div>
  );
}
