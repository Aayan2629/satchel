"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Ambulance, ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronRight, Clock, ClipboardCheck, FilePlus2, MapPin, Search, ShieldCheck, Sparkles, Zap,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThreadFace, lastLine, threadName } from "@/components/Chat";
import { DocIcon } from "@/components/IssuerTile";
import { NotificationBell } from "@/components/Notifications";
import { Avatar, Crest, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, km, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";

type Item = { key: string; tone: "red" | "amber" | "teal" | "blue"; lead: ReactNode; title: string; sub: string; cta: string; href: string; tag?: string };

const TONE = {
  red: { sub: "text-red-600", cta: "bg-red-500 text-white shadow-[0_6px_14px_-6px_rgba(239,68,68,.7)]", dot: "bg-red-500" },
  amber: { sub: "text-amber-700", cta: "bg-amber-500 text-white shadow-[0_6px_14px_-6px_rgba(245,158,11,.7)]", dot: "bg-amber-500" },
  teal: { sub: "text-teal-brand", cta: "btn-grad", dot: "bg-teal-bright" },
  blue: { sub: "text-sky-700", cta: "bg-sky-600 text-white shadow-[0_6px_14px_-6px_rgba(2,132,199,.7)]", dot: "bg-sky-500" },
};

const isoToday = () => new Date().toLocaleDateString("en-CA");

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Heading({ children, count, action }: { children: ReactNode; count?: number; action?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between px-1">
      <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight">
        {children}
        {!!count && <span className="rounded-full bg-deep px-2 py-0.5 text-[11px] font-bold text-white">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export default function DoctorHome() {
  const { me, doctors, documents, requests, shifts, hospitals, threads, checklists, notifications, setAvailable } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId);
  if (!doctor) return null;

  const first = doctor.name.replace(/^Dr\.?\s+/, "").split(" ")[0];
  const prog = profileProgress(documents, doctor.id);
  const ready = prog.reqDone === prog.reqTotal;

  /* everything that needs the doctor, most urgent first */
  const items: Item[] = [];

  requests
    .filter((r) => r.doctorId === doctor.id && r.status === "pending")
    .forEach((r) => {
      const s = shifts.find((x) => x.id === r.shiftId);
      const h = s && hospitals.find((x) => x.id === s.hospitalId);
      if (!s || !h) return;
      items.push({
        key: r.id,
        tone: s.urgent ? "red" : "teal",
        lead: <Crest name={h.name} short={h.short} hue={h.hue} size={44} />,
        title: `${h.short} wants you for a shift`,
        sub: `${s.specialty} · ${fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · $${s.rate}/h`,
        cta: "Review",
        href: "/doctor/shifts",
        tag: s.urgent ? "Urgent" : "New",
      });
    });

  DOC_TYPES.forEach((t) => {
    const doc = findDoc(documents, doctor.id, t.id);
    const s = docStatus(doc);
    if (s === "expired") items.push({ key: t.id, tone: "red", lead: <DocIcon typeId={t.id} size={44} />, title: `${t.short} has expired`, sub: `Expired ${fmtDate(doc!.expiry!)}. Hospitals can't book you until it's renewed.`, cta: "Renew", href: `/doctor/documents/${t.id}?return=/doctor` });
    else if (s === "expiring" && doc?.expiry && daysUntil(doc.expiry) <= 30)
      items.push({ key: t.id, tone: "amber", lead: <DocIcon typeId={t.id} size={44} />, title: `${t.short} expires in ${daysUntil(doc.expiry)} days`, sub: `Renew before ${fmtDate(doc.expiry)} to stay ready for shifts`, cta: "Renew", href: `/doctor/documents/${t.id}?return=/doctor` });
    else if (s === "missing" && t.required) items.push({ key: t.id, tone: "amber", lead: <DocIcon typeId={t.id} size={44} />, title: `Add your ${t.short.toLowerCase()}`, sub: "Required before any hospital can book you", cta: "Add", href: `/doctor/documents/${t.id}?return=/doctor` });
  });

  checklists
    .filter((c) => c.doctorId === doctor.id && !c.approved && !c.submitted)
    .forEach((c) => {
      const h = hospitals.find((x) => x.id === c.hospitalId);
      if (!h) return;
      items.push({ key: c.id, tone: "blue", lead: <Crest name={h.name} short={h.short} hue={h.hue} size={44} />, title: `Finish your ${h.short} checklist`, sub: `${c.acknowledged.length} of ${h.protocols.filter((p) => p.mustRead).length} protocols read`, cta: "Open", href: `/doctor/hospitals/${h.id}` });
    });

  threads
    .filter((t) => t.doctorId === doctor.id && t.unreadDoctor > 0)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .forEach((t) =>
      items.push({
        key: t.id,
        tone: "teal",
        lead: <ThreadFace thread={t} side="doctor" size={44} />,
        title: threadName(t, "doctor", hospitals, doctors),
        sub: lastLine(t.messages[t.messages.length - 1]),
        cta: "Reply",
        href: `/doctor/messages?t=${t.id}`,
        tag: `${t.unreadDoctor} new`,
      }),
    );

  const order = { red: 0, amber: 1, teal: 2, blue: 3 };
  items.sort((a, b) => order[a.tone] - order[b.tone]);

  const upcoming = requests
    .filter((r) => r.doctorId === doctor.id && r.status === "accepted")
    .map((r) => shifts.find((s) => s.id === r.shiftId)!)
    .filter((s) => s && s.date >= isoToday())
    .sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  const nextH = next && hospitals.find((h) => h.id === next.hospitalId);

  const asked = new Set(requests.filter((r) => r.doctorId === doctor.id).map((r) => r.shiftId));
  const nearby = shifts
    .filter((s) => s.status === "open" && !asked.has(s.id) && doctor.specialties.includes(s.specialty))
    .map((s) => ({ s, h: hospitals.find((h) => h.id === s.hospitalId)! }))
    .filter((x) => x.h)
    .sort((a, b) => Number(b.s.urgent) - Number(a.s.urgent) || km(doctor, a.h) - km(doctor, b.h));

  const updates = notifications.filter((n) => n.to === `doctor:${doctor.id}` && n.href !== "/doctor").slice(0, 3);

  const quick = [
    { href: "/doctor/profile?add=1", label: "Add a document", Icon: FilePlus2, hue: 172 },
    { href: "/doctor/calendar", label: "My availability", Icon: CalendarDays, hue: 210 },
    { href: "/doctor/transfer", label: "Patient transfer", Icon: Ambulance, hue: 350 },
    { href: "/doctor/hospitals", label: "Find hospitals", Icon: Search, hue: 250 },
  ];

  return (
    <div className="space-y-6 px-4 pt-12 pb-4 lg:pt-14">
      {/* header */}
      <header className="tkm-head flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{fmtDate(isoToday(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="truncate text-[27px] leading-tight font-bold tracking-tightest">
            {greeting()}, {first}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell to={`doctor:${doctor.id}`} />
          <Link href="/doctor/profile" aria-label="Your profile" className="rounded-full ring-2 ring-white shadow-[0_6px_14px_-6px_rgba(10,46,44,.5)]">
            <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={40} />
          </Link>
        </div>
      </header>

      {/* status hero */}
      <motion.section initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="lg-deep relative overflow-hidden p-5">
        <svg className="pointer-events-none absolute -top-6 -right-6 size-40 opacity-[.12]" viewBox="0 0 120 120" aria-hidden>
          <path d="M60 112 C60 112 22 74 22 48 a38 38 0 0 1 76 0 C98 74 60 112 60 112 Z" fill="#fff" />
        </svg>
        <div className="flex items-center justify-between">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold", ready ? "bg-emerald-400/20 text-emerald-100" : "bg-amber-400/25 text-amber-100")}>
            <span className={cn("relative size-2 rounded-full", ready ? "bg-emerald-300" : "bg-amber-300")}>
              <span className={cn("absolute inset-0 animate-ping rounded-full", ready ? "bg-emerald-300" : "bg-amber-300")} />
            </span>
            {ready ? "Ready to work" : "Not ready yet"}
          </span>
          <span className="flex items-center gap-1 text-[12px] font-semibold text-white/70"><ShieldCheck className="size-3.5" /> Verified</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[40px] leading-none font-bold tracking-tightest">
              {prog.reqDone}
              <span className="text-[22px] text-white/55">/{prog.reqTotal}</span>
            </p>
            <p className="mt-1 text-[13.5px] text-white/80">required documents verified</p>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: prog.reqTotal }).map((_, i) => (
              <motion.span key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.05, type: "spring", stiffness: 300, damping: 20 }} style={{ originY: 1 }} className={cn("h-8 w-2 rounded-full", i < prog.reqDone ? "bg-gradient-to-t from-teal-bright to-emerald-200" : "bg-white/20")} />
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold">Open to shifts</p>
            <p className="truncate text-[12.5px] text-white/70">{doctor.available ? `Hospitals within ${doctor.maxKm} km can find you` : "Hidden from hospitals"}</p>
          </div>
          <Switch
            label="Open to shifts"
            checked={doctor.available}
            onChange={(v) => {
              setAvailable(doctor.id, v);
              toast(v ? "You're open to shifts. Hospitals can find you" : "Hidden. Location sharing off", v ? "ok" : "info");
            }}
          />
        </div>

        {next && nextH ? (
          <Link href={`/doctor/hospitals/${nextH.id}`} className="mt-2.5 flex items-center gap-3 rounded-2xl bg-white p-3 text-deep shadow-[0_10px_24px_-14px_rgba(0,0,0,.6)]">
            <Crest name={nextH.name} short={nextH.short} hue={nextH.hue} size={40} />
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-bold tracking-wide text-teal-brand uppercase">Next shift</p>
              <p className="truncate text-[14px] font-semibold">{nextH.short} · {fmtDate(next.date, { weekday: "short", day: "numeric", month: "short" })} · {next.start}</p>
            </div>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-white/70"><CalendarDays className="size-3.5" /> No shifts booked yet. Requests from hospitals show up below.</p>
        )}
      </motion.section>

      {/* needs you */}
      <section>
        <Heading count={items.length}>Needs you</Heading>
        <div className="lg overflow-hidden">
          {items.length === 0 ? (
            <div className="flex items-center gap-3 p-4">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-6" /></span>
              <div>
                <p className="font-semibold">You&rsquo;re all caught up</p>
                <p className="text-[13px] text-muted">New shift requests and renewals will show up here.</p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-deep/[.06]">
              <AnimatePresence initial={false}>
                {items.map((it, i) => (
                  <motion.li key={it.key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.08 + i * 0.05 } }} exit={{ opacity: 0, x: 40 }}>
                    <Link href={it.href} className="lg-row flex items-center gap-3 px-3.5 py-3">
                      <span className="relative">
                        {it.lead}
                        <span className={cn("absolute -top-0.5 -left-0.5 size-2.5 rounded-full ring-2 ring-white", TONE[it.tone].dot)} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-[14.5px] leading-tight font-semibold">
                          <span className="truncate">{it.title}</span>
                          {it.tag && (
                            <span className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold", it.tag === "Urgent" ? "bg-red-50 text-red-600" : "bg-teal-mist text-teal-brand")}>
                              {it.tag === "Urgent" && <Zap className="size-2.5" />}
                              {it.tag}
                            </span>
                          )}
                        </p>
                        <p className={cn("mt-0.5 line-clamp-1 text-[12.5px]", it.tone === "teal" ? "text-muted" : TONE[it.tone].sub)}>{it.sub}</p>
                      </div>
                      <span className={cn("shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-bold", TONE[it.tone].cta)}>{it.cta}</span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </section>

      {/* quick actions */}
      <section className="grid grid-cols-4 gap-2.5">
        {quick.map((q, i) => (
          <motion.div key={q.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
            <Link href={q.href} className="lg flex flex-col items-center gap-2 px-1 py-3 text-center transition active:scale-95" style={{ borderRadius: 20 }}>
              <span
                className="flex size-10 items-center justify-center rounded-[14px]"
                style={{ color: `hsl(${q.hue} 65% 36%)`, background: `linear-gradient(160deg, hsl(${q.hue} 85% 96%), hsl(${q.hue} 70% 88%))`, boxShadow: `inset 0 1px 0 #fff, 0 6px 12px -8px hsl(${q.hue} 60% 30% / .6)` }}
              >
                <q.Icon className="size-[19px]" strokeWidth={2.1} />
              </span>
              <span className="text-[11px] leading-tight font-semibold text-deep/85">{q.label}</span>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* coming up */}
      {upcoming.length > 0 && (
        <section>
          <Heading action={<Link href="/doctor/calendar" className="text-[13px] font-semibold text-teal-brand">Calendar</Link>}>Coming up</Heading>
          <div className="lg divide-y divide-deep/[.06] overflow-hidden">
            {upcoming.map((s) => {
              const h = hospitals.find((x) => x.id === s.hospitalId)!;
              return (
                <Link key={s.id} href={`/doctor/hospitals/${h.id}`} className="lg-row flex items-center gap-3 px-3.5 py-3">
                  <div className="flex w-11 flex-col items-center rounded-xl bg-white py-1 shadow-[0_0_0_1px_rgba(10,46,44,.06)]">
                    <span className="text-[10px] font-bold text-red-500 uppercase">{fmtDate(s.date, { month: "short" })}</span>
                    <span className="text-[18px] leading-none font-bold">{fmtDate(s.date, { day: "numeric" })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-semibold">{h.name}</p>
                    <p className="text-[12.5px] text-muted">{s.specialty} · {s.start} to {s.end}</p>
                  </div>
                  <Crest name={h.name} short={h.short} hue={h.hue} size={32} />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* open shifts nearby */}
      {nearby.length > 0 && (
        <section>
          <Heading action={<Link href="/doctor/hospitals" className="flex items-center gap-0.5 text-[13px] font-semibold text-teal-brand">All hospitals <ChevronRight className="size-3.5" /></Link>}>Shifts near you</Heading>
          <div className="no-scroll -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
            {nearby.map(({ s, h }, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }} className="snap-start">
                <Link href={`/doctor/hospitals/${h.id}`} className="lg flex w-[232px] flex-col gap-3 p-4 transition active:scale-[.98]">
                  <div className="flex items-start justify-between">
                    <Crest name={h.name} short={h.short} hue={h.hue} size={42} />
                    {s.urgent ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-bold text-red-600 ring-1 ring-red-100"><Zap className="size-3" /> Urgent</span>
                    ) : (
                      <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-deep ring-1 ring-deep/5">${s.rate}/h</span>
                    )}
                  </div>
                  <div>
                    <p className="truncate text-[15px] leading-tight font-bold">{h.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[12px] text-muted"><MapPin className="size-3" /> {km(doctor, h)} km · {s.specialty}</p>
                  </div>
                  <div className="flex items-center gap-3 border-t border-deep/[.06] pt-2.5 text-[12px] font-semibold text-deep/80">
                    <span className="flex items-center gap-1"><CalendarDays className="size-3.5 text-teal-brand" /> {fmtDate(s.date, { weekday: "short", day: "numeric" })}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5 text-teal-brand" /> {s.start}</span>
                    {s.urgent && <span className="ml-auto">${s.rate}/h</span>}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* updates */}
      {updates.length > 0 && (
        <section>
          <Heading>Recent updates</Heading>
          <div className="lg divide-y divide-deep/[.06] overflow-hidden">
            {updates.map((n) => (
              <Link key={n.id} href={n.href ?? "#"} className="lg-row flex items-start gap-3 px-3.5 py-3">
                <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl", n.read ? "bg-slate-100 text-slate-500" : "bg-teal-mist text-teal-brand")}><Bell className="size-4" /></span>
                <p className="flex-1 text-[13.5px] leading-snug">{n.text}</p>
                <ArrowRight className="mt-1 size-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* profile nudge */}
      <Link href="/doctor/profile" className="lg flex items-center gap-3 p-3.5">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-bright to-teal-brand text-white"><Sparkles className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold">Your profile is {Math.round(((prog.reqDone + prog.optDone) / (prog.reqTotal + prog.optTotal)) * 100)}% complete</p>
          <p className="text-[12.5px] text-muted">A fuller profile gets more shift requests</p>
        </div>
        <ClipboardCheck className="size-5 text-teal-brand" />
      </Link>
    </div>
  );
}
