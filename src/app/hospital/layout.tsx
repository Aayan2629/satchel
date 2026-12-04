"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Ambulance, ArrowRight, BedDouble, Building2, ChevronsUpDown, ClipboardCheck, LayoutGrid, LogOut, MessageCircle, Network, Plus, RotateCcw, Search, Send, Smartphone, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { NotificationBell } from "@/components/Notifications";
import { ShiftForm } from "@/components/ShiftForm";
import { Button, Crest, Mark, cn, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/hospital", label: "Overview", Icon: LayoutGrid },
  { href: "/hospital/find", label: "Find a doctor", Icon: Search },
  { href: "/hospital/requests", label: "Shifts and requests", Icon: Send },
  { href: "/hospital/onboarding", label: "Onboarding", Icon: ClipboardCheck },
  { href: "/hospital/beds", label: "Bed board", Icon: BedDouble },
  { href: "/hospital/transfers", label: "Transfers", Icon: Ambulance },
  { href: "/hospital/messages", label: "Messages", Icon: MessageCircle },
  { href: "/hospital/match", label: "Match the week", Icon: Network },
  { href: "/hospital/profile", label: "Hospital profile", Icon: Building2 },
];

const TITLES: Record<string, [string, string]> = {
  "/hospital": ["Overview", "Today across your hospital."],
  "/hospital/find": ["Find a doctor", "Ranked for the shift, with the reason shown."],
  "/hospital/requests": ["Shifts and requests", "Your shortlist for each shift, and who said yes."],
  "/hospital/onboarding": ["Onboarding", "Packs arrive checked. Review only what's flagged."],
  "/hospital/beds": ["Bed board", "Free and taken beds, updated as you go."],
  "/hospital/transfers": ["Transfers", "One ticket instead of eight phone calls."],
  "/hospital/match": ["Match the week", "Fill every open shift at once."],
  "/hospital/messages": ["Messages", "Every doctor and transfer conversation in one place."],
  "/hospital/profile": ["Hospital profile", "What doctors see before they arrive."],
};

export default function HospitalLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const { me, hospitals, checklists, tickets, threads, setMe, reset } = useStore();
  const unread = threads.filter((t) => t.hospitalId === me.hospitalId).reduce((a, t) => a + t.unreadHospital, 0);
  const h = hospitals.find((x) => x.id === me.hospitalId);
  const toReview = checklists.filter((c) => c.hospitalId === me.hospitalId && c.submitted && !c.approved).length;
  const incoming = tickets.filter((t) => t.toHospitalId === me.hospitalId && !t.closed && t.step < 2).length;
  const [switcher, setSwitcher] = useState(false);
  const [wide, setWide] = useState(false);
  const [cmd, setCmd] = useState(false);
  const [newShift, setNewShift] = useState(false);
  const [title, sub] = TITLES[path] ?? ["Satchel", ""];

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmd((v) => !v);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <div className="hd-shell min-h-dvh text-deep lg:grid lg:grid-cols-[108px_1fr]">
      {/* sidebar: icons only, opens on hover (Tampkit staff app pattern) */}
      <aside className="sticky top-0 z-40 hidden h-dvh lg:block" onMouseEnter={() => setWide(true)} onMouseLeave={() => { setWide(false); setSwitcher(false); }} onFocus={() => setWide(true)}>
        <motion.div
          animate={{ width: wide ? 272 : 84 }}
          transition={{ type: "spring", stiffness: 260, damping: 30, mass: 0.9 }}
          className="glass-rail tkm-head absolute top-3 bottom-3 left-3 flex flex-col overflow-hidden rounded-[30px] p-3 text-deep"
          style={wide ? { background: "linear-gradient(180deg,rgba(255,255,255,.95),rgba(240,253,250,.93))", boxShadow: "0 30px 70px -24px rgba(10,46,44,.38), inset 0 1px 0 #fff" } : undefined}
        >
          {/* hospital switcher */}
          <div className="relative">
            <button onClick={() => setSwitcher((v) => !v)} className="chip-glass flex w-full cursor-pointer items-center gap-2.5 rounded-2xl p-2 text-left transition hover:bg-white" aria-haspopup="listbox" aria-expanded={switcher}>
              {hydrated && h ? <Crest name={h.name} short={h.short} hue={h.hue} size={38} /> : <span className="size-[38px]" />}
              <span className={cn("min-w-0 flex-1 transition-all duration-300", wide ? "opacity-100" : "-translate-x-2 opacity-0")}>
                <span className="block truncate text-[14px] font-bold whitespace-nowrap">{hydrated && h ? h.name : "\u00a0"}</span>
                <span className="block truncate text-[11px] whitespace-nowrap text-muted">{hydrated && h ? h.district : ""}</span>
              </span>
              <ChevronsUpDown className={cn("size-4 shrink-0 text-muted transition-opacity", wide ? "opacity-100" : "opacity-0")} />
            </button>
            <AnimatePresence>
              {switcher && wide && hydrated && (
                <motion.ul initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} role="listbox" className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white/95 p-1.5 shadow-lift ring-1 ring-black/5 backdrop-blur-xl">
                  {hospitals.map((x) => (
                    <li key={x.id}>
                      <button
                        onClick={() => {
                          setMe({ hospitalId: x.id });
                          setSwitcher(false);
                          toast(`Switched to ${x.name}`, "info");
                        }}
                        className={cn("flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-teal-mist", x.id === me.hospitalId && "bg-teal-mist")}
                      >
                        <Crest name={x.name} short={x.short} hue={x.hue} size={30} />
                        <span className="flex-1 truncate font-semibold">{x.name}</span>
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <nav className="mt-4 space-y-1" aria-label="Hospital dashboard">
            {NAV.map((n) => {
              const active = n.href === "/hospital" ? path === "/hospital" : path.startsWith(n.href);
              const badge = n.label === "Onboarding" ? toReview : n.label === "Transfers" ? incoming : n.label === "Messages" ? unread : 0;
              return (
                <Link key={n.href} href={n.href} title={n.label} className={cn("relative flex h-[46px] items-center gap-3.5 rounded-full px-[17px] text-[14.5px] transition-colors duration-200", active ? "font-bold text-deep" : "font-semibold text-deep/70 hover:bg-white/40 hover:text-deep")}>
                  {active && <motion.span layoutId="nav-pill" className="glass-pill absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.9 }} />}
                  <n.Icon className={cn("nav-ic relative size-[19px] shrink-0", active ? "scale-[1.08] text-teal-brand" : "text-muted")} strokeWidth={active ? 2.3 : 2} />
                  <span className={cn("relative flex-1 whitespace-nowrap transition-all duration-300", wide ? "translate-x-0 opacity-100" : "-translate-x-1.5 opacity-0")}>{n.label}</span>
                  {hydrated && badge > 0 && <span className={cn("absolute min-w-5 rounded-full bg-red-500 px-1.5 text-center text-[11px] leading-5 font-bold text-white transition-all", wide ? "right-3" : "top-1 right-1.5 scale-90")}>{badge}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3">
            <Link href="/doctor" target="_blank" title="Doctor view" className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-white/90 to-teal-mist/90 p-2 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(15,118,110,.12),0_12px_24px_-14px_rgba(15,118,110,.6)] transition hover:-translate-y-0.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5eead4] via-[#14b8a6] to-[#0e7490] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.5)]"><Smartphone className="size-5" /></span>
              <span className={cn("flex-1 whitespace-nowrap transition-all duration-300", wide ? "opacity-100" : "opacity-0")}>
                <span className="block text-[14px] font-bold">Doctor view</span>
                <span className="block text-[11px] text-muted">See the app doctors use</span>
              </span>
              <ArrowRight className={cn("size-4 shrink-0 text-teal-brand transition", wide ? "opacity-100 group-hover:translate-x-0.5" : "opacity-0")} />
            </Link>
            <button onClick={() => { reset(); toast("Demo reset", "info"); }} title="Reset demo" className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-full px-[19px] text-[13px] font-semibold text-muted hover:bg-white/40 hover:text-deep">
              <RotateCcw className="size-4 shrink-0" /> <span className={cn("whitespace-nowrap transition-opacity duration-300", wide ? "opacity-100" : "opacity-0")}>Reset demo</span>
            </button>
            <div className="flex items-center gap-2.5 border-t border-black/5 px-1.5 pt-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5eead4] to-[#0e7490] text-sm font-bold text-white">A</span>
              <span className={cn("flex-1 whitespace-nowrap transition-opacity duration-300", wide ? "opacity-100" : "opacity-0")}>
                <span className="block text-sm font-bold">Admin</span>
                <span className="block text-[11px] text-muted">Medical workforce</span>
              </span>
              <Link href="/start" aria-label="Sign out" className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-white/60 hover:text-deep", wide ? "opacity-100" : "pointer-events-none opacity-0")}><LogOut className="size-4" /></Link>
            </div>
          </div>
        </motion.div>
      </aside>

      <div className="min-w-0">
        <header className="tkm-head sticky top-0 z-30 bg-white/30 backdrop-blur-xl">
          <div className="flex h-[84px] items-center justify-between gap-4 px-5 lg:px-8">
            <div className="min-w-0">
              <div className="flex items-center gap-2 lg:hidden"><Mark className="size-7" /></div>
              <div className="hidden items-center gap-3 lg:flex">
                <h1 className="truncate text-[26px] leading-tight font-bold tracking-tightest">{title}</h1>
                <span className="chip-glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold">
                  <span className="pulse-ring relative flex size-1.5 text-emerald-500"><span className="relative size-1.5 rounded-full bg-emerald-500" /></span>
                  Live with doctors
                </span>
              </div>
              <p className="hidden truncate text-[13px] text-muted lg:block">{sub}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button onClick={() => setCmd(true)} className="glass hidden h-11 w-72 cursor-pointer items-center gap-2.5 rounded-full px-4 text-left text-sm text-muted transition hover:bg-white/80 md:flex">
                <Search className="size-4" /> <span className="flex-1">Search or jump to…</span>
                <kbd className="rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-black/5">Ctrl K</kbd>
              </button>
              {hydrated && <NotificationBell to={`hospital:${me.hospitalId}`} variant="drawer" />}
              <Button onClick={() => setNewShift(true)} className="hidden sm:inline-flex">
                <Plus className="size-4" /> New shift
              </Button>
            </div>
          </div>
          <nav className="no-scroll flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={cn("shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold", (n.href === "/hospital" ? path === "/hospital" : path.startsWith(n.href)) ? "glass-pill text-deep" : "chip-glass text-slate-500")}>{n.label}</Link>
            ))}
          </nav>
        </header>
        <main className="px-5 pt-4 pb-10 lg:px-8">
          {hydrated ? (
            <motion.div key={path + me.hospitalId} initial={{ opacity: 0, y: 26, scale: 0.985, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
              {children}
            </motion.div>
          ) : (
            <div className="space-y-4"><div className="glass h-44 rounded-[30px]" /><div className="glass h-96 rounded-[28px]" /></div>
          )}
        </main>
      </div>

      <ShiftForm open={newShift} onClose={() => setNewShift(false)} />
      <CommandPalette open={cmd} onClose={() => setCmd(false)} onNewShift={() => setNewShift(true)} />
    </div>
  );
}

function CommandPalette({ open, onClose, onNewShift }: { open: boolean; onClose: () => void; onNewShift: () => void }) {
  const router = useRouter();
  const { doctors, hospitals, setMe } = useStore();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQ("");
      setI(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo(() => {
    const all = [
      ...NAV.map((n) => ({ group: "Go to", label: n.label, Icon: n.Icon, run: () => router.push(n.href) })),
      { group: "Actions", label: "Create a new shift", Icon: Plus, run: onNewShift },
      ...doctors.filter((d) => d.available).map((d) => ({ group: "Doctors", label: `${d.name} · ${d.specialty}`, Icon: UserRound, run: () => router.push("/hospital/find") })),
      ...hospitals.map((h) => ({ group: "Switch hospital", label: h.name, Icon: Building2, run: () => setMe({ hospitalId: h.id }) })),
    ];
    const s = q.toLowerCase().trim();
    return s ? all.filter((x) => x.label.toLowerCase().includes(s)) : all;
  }, [q, doctors, hospitals, router, onNewShift, setMe]);

  const run = (n: number) => {
    items[n]?.run();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[70] bg-deep/40 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-label="Search"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12 } }}
            className="fixed top-[14vh] left-1/2 z-[71] w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-[24px] bg-white shadow-lift ring-1 ring-black/5"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => { setQ(e.target.value); setI(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(items.length - 1, v + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
                  if (e.key === "Enter") run(i);
                  if (e.key === "Escape") onClose();
                }}
                placeholder="Search pages, doctors, hospitals…"
                className="h-14 flex-1 bg-transparent text-[16px] outline-none"
              />
              <kbd className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">Esc</kbd>
            </div>
            <ul className="thin-scroll max-h-[50vh] overflow-y-auto p-2">
              {items.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No results</li>}
              {items.map((it, n) => (
                <li key={it.group + it.label}>
                  {(n === 0 || items[n - 1].group !== it.group) && <p className="px-3 pt-2 pb-1 text-[11px] font-bold tracking-wider text-muted uppercase">{it.group}</p>}
                  <button onMouseEnter={() => setI(n)} onClick={() => run(n)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14.5px] font-medium", i === n ? "bg-teal-mist text-teal-brand" : "text-deep")}>
                    <it.Icon className="size-4" /> {it.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
