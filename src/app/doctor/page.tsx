"use client";

import {
  ArrowRight, AlertCircle, CalendarDays, CheckCircle2, ChevronRight, Clock, FilePenLine, MapPin, ShieldCheck, Zap,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NotificationBell } from "@/components/Notifications";
import { Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, km, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { currentStage, overdue } from "@/lib/flow";

type Item = { key: string; tone: "red" | "amber" | "brand" | "blue"; title: string; sub: string; cta: string; href: string; tag?: string };

const DOT = { red: "bg-bad", amber: "bg-warn", brand: "bg-violet", blue: "bg-lilac" };
const panel = "overflow-hidden rounded-2xl border border-night/10 bg-white shadow-sm";
const row = "flex items-center gap-3 px-4 py-4 transition-colors hover:bg-violet/[.04] md:px-5";

const isoToday = () => new Date().toLocaleDateString("en-CA");

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Heading({ children, count, action }: { children: ReactNode; count?: number; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-[18px] font-bold tracking-tight md:text-xl">
        {children}
        {!!count && <span className="rounded-full bg-violet/10 px-2 py-0.5 text-xs font-bold text-violet-ink">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export default function DoctorHome() {
  const { me, doctors, documents, requests, shifts, hospitals, checklists, tickets, setAvailable } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId);
  if (!doctor) return null;

  const prog = profileProgress(documents, doctor.id);

  /* everything that needs the doctor, most urgent first */
  const items: Item[] = [];

  // transfers under way come before shift requests of the same tone
  tickets
    .filter((t) => t.doctorId === doctor.id && !t.closed)
    .forEach((t) => {
      const to = hospitals.find((h) => h.id === t.toHospitalId);
      const late = overdue(t, Date.now());
      items.push({ key: t.id, tone: late ? "red" : "brand", title: `Transfer ${t.ref} to ${to?.short ?? "hospital"}`, sub: late ? (late.kind === "accept" ? "ICU hasn't accepted yet. Escalate" : "Past the agreed timeframe. Escalate") : currentStage(t), cta: "Open", href: "/doctor/transfer", tag: late ? "Urgent" : undefined });
    });

  requests
    .filter((r) => r.doctorId === doctor.id && r.status === "pending")
    .map((r) => ({ r, s: shifts.find((x) => x.id === r.shiftId) }))
    .sort((a, b) => Number(!!b.s?.urgent) - Number(!!a.s?.urgent) || (a.s?.date ?? "").localeCompare(b.s?.date ?? ""))
    .forEach(({ r, s }) => {
      const h = s && hospitals.find((x) => x.id === s.hospitalId);
      if (!s || !h) return;
      items.push({
        key: r.id,
        tone: s.urgent ? "red" : "brand",
       
        title: `${h.short} wants you for a shift`,
        sub: `${s.specialty} · ${fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })}`,
        cta: "Review",
        href: "/doctor/shifts",
        tag: s.urgent ? "Urgent" : "New",
      });
    });

  DOC_TYPES.forEach((t) => {
    const doc = findDoc(documents, doctor.id, t.id);
    const s = docStatus(doc);
    if (s === "expired") items.push({ key: t.id, tone: "red", title: `${t.short} has expired`, sub: `Expired ${fmtDate(doc!.expiry!)}. Hospitals can't book you until it's renewed.`, cta: "Renew", href: `/doctor/documents/${t.id}?return=/doctor` });
    else if (s === "expiring" && doc?.expiry && daysUntil(doc.expiry) <= 30)
      items.push({ key: t.id, tone: "amber", title: `${t.short} expires in ${daysUntil(doc.expiry)} days`, sub: `Renew before ${fmtDate(doc.expiry)} to stay ready for shifts`, cta: "Renew", href: `/doctor/documents/${t.id}?return=/doctor` });
    else if (s === "missing" && t.required) items.push({ key: t.id, tone: "amber", title: `Add your ${t.short.toLowerCase()}`, sub: "Required before any hospital can book you", cta: "Add", href: `/doctor/documents/${t.id}?return=/doctor` });
  });

  checklists
    .filter((c) => c.doctorId === doctor.id && !c.approved && !c.submitted)
    .forEach((c) => {
      const h = hospitals.find((x) => x.id === c.hospitalId);
      if (!h) return;
      items.push({ key: c.id, tone: "blue", title: `Finish your ${h.short} checklist`, sub: `${c.acknowledged.length} of ${h.protocols.filter((p) => p.mustRead).length} protocols read`, cta: "Open", href: `/doctor/hospitals/${h.id}` });
    });

  const order = { red: 0, amber: 1, brand: 2, blue: 3 };
  items.sort((a, b) => order[a.tone] - order[b.tone]);
  const [top, ...rest] = items;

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


  return (
    <div className="min-w-0 space-y-6 lg:space-y-8">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 text-sm font-medium text-muted">{fmtDate(isoToday(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="text-3xl leading-tight font-bold tracking-tightest md:text-4xl">{greeting()}</h1>
        </div>
        <NotificationBell to={`doctor:${doctor.id}`} />
      </header>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)] lg:items-start lg:gap-7">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
          {top ? (
            <section className="relative isolate overflow-hidden rounded-2xl bg-night p-5 text-white sm:p-7">
              <div aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-36 -z-10 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(115,82,206,0.48),transparent)]" />
              <div className="flex items-center gap-2 text-sm font-semibold">
                <AlertCircle className="size-4 text-[#d6c8ff]" /> Priority task
                {top.tag && <span className="rounded-full bg-white/15 px-2 text-xs">{top.tag}</span>}
              </div>
              <h2 className="mt-4 text-2xl leading-tight font-bold tracking-tight sm:text-[30px]">{top.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{top.sub}</p>
              <Link href={top.href} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-night hover:bg-lavender-mist">
                {top.cta} <ArrowRight className="size-4" />
              </Link>
            </section>
          ) : next && nextH ? (
            <Link href={`/doctor/hospitals/${nextH.id}`} className="block rounded-2xl bg-night p-6 text-white">
              <p className="text-sm font-semibold text-white/75">Next shift</p>
              <p className="mt-2 text-2xl font-bold">{nextH.name}</p>
              <p className="mt-2 text-sm">{fmtDate(next.date, { weekday: "long", day: "numeric", month: "long" })} · {next.start} to {next.end}</p>
            </Link>
          ) : nearby.length > 0 ? (
            <Link href="/doctor/shifts" className="block rounded-2xl bg-night p-6 text-white">
              <p className="text-sm font-semibold text-white/75">Shift availability</p>
              <p className="mt-2 text-2xl font-bold">{nearby.length} {nearby.length === 1 ? "shift" : "shifts"} near you</p>
              <p className="mt-2 text-sm">{doctor.available ? "Hospitals can see you" : "Hidden from hospitals"}</p>
            </Link>
          ) : (
            <section className={cn(panel, "flex items-center gap-3 p-5")}>
              <CheckCircle2 className="size-6 shrink-0 text-ok" />
              <div>
                <p className="font-bold">You&rsquo;re all caught up</p>
                <p className="mt-1 text-sm text-muted">New shift requests and renewals will show up here.</p>
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section className="order-2">
              <Heading count={rest.length}>Also needs you</Heading>
              <ul className={cn(panel, "divide-y divide-night/[.07]")}>
                {rest.map(it => (
                  <li key={it.key}>
                    <Link href={it.href} className={row}>
                      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[it.tone])} />
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-semibold">{it.title}</span>
                        {it.tag && <span className={cn("ml-1.5 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold", it.tag === "Urgent" ? "bg-bad-fill text-bad" : "bg-lavender-mist text-violet-ink")}>{it.tag}</span>}
                        <p className="mt-1 text-xs text-muted">{it.sub}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center text-xs font-bold text-violet-ink">{it.cta}<ChevronRight className="size-4" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {nearby.length > 0 && (
            <section className="order-5 min-w-0">
              <Heading>Shifts near you</Heading>
              <div className="grid gap-3 sm:grid-cols-2">
                {nearby.map(({ s, h }) => (
                  <Link key={s.id} href={`/doctor/hospitals/${h.id}`} className={cn(panel, "flex flex-col items-start gap-2 p-4 hover:border-violet/40")}>
                    <span className="font-bold leading-snug">{h.name}</span>
                    <span className="flex items-center gap-1 text-xs text-muted"><MapPin className="size-3" /> {km(doctor, h)} km · {s.specialty}</span>
                    <span className="mt-auto flex w-full flex-wrap items-center gap-x-2 gap-y-1 border-t border-night/[.07] pt-2 text-xs font-semibold">
                      <CalendarDays className="size-3.5 text-violet-ink" /> {fmtDate(s.date, { weekday: "short", day: "numeric" })}
                      <Clock className="size-3.5 text-violet-ink" /> {s.start}
                      {s.urgent && <span className="inline-flex items-center gap-0.5 rounded-full bg-bad-fill px-1.5 py-0.5 text-bad"><Zap className="size-3" /> Urgent</span>}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
          <section className="order-1 lg:order-2">
            <Heading>Your Satchel</Heading>
            <div className={cn(panel, "divide-y divide-night/[.07]")}>
              <Link href="/doctor/forms" className={row}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lavender-mist text-violet-ink"><FilePenLine className="size-5" /></span>
                <span className="flex-1"><span className="block text-sm font-bold">Fill a new form</span><span className="block text-xs text-muted">Reuse your saved credentials</span></span>
                <ChevronRight className="size-4 text-muted" />
              </Link>
              <Link href="/doctor/profile" className={row}>
                <ShieldCheck className={cn("size-5 shrink-0", prog.reqDone === prog.reqTotal ? "text-ok" : "text-warn")} />
                <span className="flex-1 text-sm font-semibold">{prog.reqDone} of {prog.reqTotal} required documents verified</span>
                <ChevronRight className="size-4 text-muted" />
              </Link>
            </div>
          </section>

          <section className="order-3 lg:order-1">
            <Heading action={<Link href="/doctor/calendar" className="text-sm font-semibold text-violet-ink hover:underline">Calendar</Link>}>Coming up</Heading>
            <div className={cn(panel, "divide-y divide-night/[.07]")}>
              {upcoming.map(s => {
                const h = hospitals.find(x => x.id === s.hospitalId)!;
                return (
                  <Link key={s.id} href={`/doctor/hospitals/${h.id}`} className={row}>
                    <span className="flex min-h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-lavender-mist text-violet-ink">
                      <span className="text-[10px] font-bold uppercase">{fmtDate(s.date, { month: "short" })}</span>
                      <span className="text-lg leading-none font-bold">{fmtDate(s.date, { day: "numeric" })}</span>
                    </span>
                    <span className="flex-1"><span className="block text-sm font-semibold">{h.name}</span><span className="text-xs text-muted">{s.specialty} · {s.start} to {s.end}</span></span>
                    <ChevronRight className="size-4 shrink-0 text-muted" />
                  </Link>
                );
              })}
              {upcoming.length === 0 && <p className="p-4 text-sm text-muted">No upcoming shifts.</p>}
              <div className="flex items-center justify-between gap-3 bg-slate-50/70 px-4 py-4 md:px-5">
                <div className="min-w-0"><p className="text-sm font-bold">Open to shifts</p><p className="mt-1 text-xs text-muted">{doctor.available ? "Hospitals within 50 km can find you" : "Hidden from hospitals"}</p></div>
                <Switch label="Open to shifts" checked={doctor.available} onChange={v => {
                  setAvailable(doctor.id, v);
                  toast(v ? "You're open to shifts. Hospitals can find you" : "Hidden. Location sharing off", v ? "ok" : "info");
                }} />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
