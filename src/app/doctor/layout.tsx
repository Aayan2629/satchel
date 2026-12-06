"use client";

import { BriefcaseMedical, ChevronDown, ExternalLink, Hospital, House, LoaderCircle, RotateCcw, UserRound } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Avatar, cn, Logo, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

const tabs = [
  { href: "/doctor", label: "Home", Icon: House },
  { href: "/doctor/shifts", label: "Shifts", Icon: BriefcaseMedical },
  { href: "/doctor/hospitals", label: "Hospitals", Icon: Hospital },
  { href: "/doctor/profile", label: "Profile", Icon: UserRound },
];

function TabIcon({ Icon, label, active }: { Icon: typeof House; label: string; active: boolean }) {
  const { pending } = useLinkStatus();
  return <>
    {pending
      ? <LoaderCircle aria-hidden data-loading className="size-5 motion-safe:animate-spin md:size-[18px]" />
      : <Icon aria-hidden className="size-5 md:size-[18px]" strokeWidth={active ? 2.2 : 1.8} />}
    <span role="status" className="sr-only">{pending ? `Opening ${label}…` : ""}</span>
  </>;
}

function section(path: string) {
  if (path.startsWith("/doctor/calendar")) return "/doctor/shifts";
  if (path.startsWith("/doctor/documents") || path.startsWith("/doctor/onboarding")) return "/doctor/profile";
  return tabs.find(t => t.href !== "/doctor" && path.startsWith(t.href))?.href ?? "/doctor";
}

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const { me, doctors, requests, reset } = useStore();
  const doctor = hydrated && doctors.find(d => d.id === me.doctorId);
  const pending = hydrated ? requests.filter(r => r.doctorId === me.doctorId && r.status === "pending").length : 0;
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // Next disables automatic Link prefetching in dev. Compile the other tabs
    // one at a time, without downloading their HTML or mounting their pages.
    if (process.env.NODE_ENV !== "development") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      for (const { href } of tabs) {
        if (controller.signal.aborted) return;
        if (href === window.location.pathname) continue;
        try {
          await fetch(href, { method: "HEAD", priority: "low", signal: controller.signal });
        } catch {
          return; // Navigation still works if the dev server is restarting.
        }
      }
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
    function closeOutside(e: PointerEvent) {
      if (menu.current?.open && !menu.current.contains(e.target as Node)) menu.current.open = false;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [path]);

  const links = tabs.map(({ href, label, Icon }) => {
    const active = section(path) === href;
    return <Link key={href} href={href} prefetch aria-label={label} aria-current={active ? "page" : undefined}
      className={cn("group flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-semibold active:bg-violet/15 has-[[data-loading]]:bg-violet/10 has-[[data-loading]]:text-violet-ink md:min-h-10 md:flex-row md:gap-2 md:px-3 md:text-sm lg:px-5",
        active ? "bg-violet/10 text-violet-ink" : "text-muted hover:bg-slate-100 hover:text-night")}>
      <span className="relative"><TabIcon Icon={Icon} label={label} active={active} />
        {label === "Shifts" && pending > 0 && <span className="absolute -right-3 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bad px-1 text-[9px] text-white md:hidden">{pending}</span>}
      </span>{label}
      {label === "Shifts" && pending > 0 && <span className="hidden rounded-full bg-violet/10 px-1.5 text-xs text-violet-ink md:inline">{pending}</span>}
    </Link>;
  });
  const mobileNav = !path.startsWith("/doctor/onboarding") && path !== "/doctor/forms";

  return <div className="doctor-workspace min-h-dvh bg-[#f7f6fa] text-night">
    <a href="#doctor-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
    <header className="relative z-30 md:sticky md:top-0 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 md:h-[76px] lg:px-10">
        <Link aria-label="Satchel home" href="/doctor" className="inline-flex rounded-lg"><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Doctor navigation">{links}</nav>
        <details ref={menu} className="group relative">
          <summary aria-label="Account options" className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-1.5 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            {doctor ? <>
              <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={32} />
              <span className="hidden max-w-44 truncate text-sm font-semibold lg:block">{doctor.name}</span>
            </> : <UserRound className="size-6" />}
            <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-line bg-white p-1.5 text-sm shadow-lift">
            <Link href="/doctor/profile" onClick={() => { if (menu.current) menu.current.open = false; }} className="flex items-center gap-2 rounded-lg p-3 hover:bg-slate-50"><UserRound size={16} /> My profile</Link>
            <Link href="/hospital" target="_blank" rel="noopener" className="flex items-center gap-2 rounded-lg p-3 hover:bg-slate-50"><ExternalLink size={16} /> Hospital dashboard</Link>
            <button className="flex w-full items-center gap-2 rounded-lg p-3 hover:bg-slate-50" onClick={() => {
              if (menu.current) menu.current.open = false;
              if (window.confirm("Reset this browser’s demo data? Your saved changes will be cleared.")) { reset(); toast("Demo reset", "info"); }
            }}><RotateCcw size={16} /> Reset demo data</button>
          </div>
        </details>
      </div>
    </header>
    <div role="region" aria-label="Doctor workspace" id="doctor-content" tabIndex={-1} className={cn("mx-auto max-w-[1280px] px-4 pt-6 outline-none sm:px-6 md:pt-9 lg:px-10", mobileNav ? "pb-28 md:pb-12" : "pb-12")}>
      {hydrated ? children : <div aria-label="Loading workspace" className="shimmer h-40 rounded-2xl" />}
    </div>
    {mobileNav && <nav aria-label="Doctor navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-2 pt-1.5 pb-[max(.375rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">{links}</div>
    </nav>}
  </div>;
}
