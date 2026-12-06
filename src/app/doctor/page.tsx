"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Clock, FilePenLine, MapPin, ShieldCheck, Zap,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NotificationBell } from "@/components/Notifications";
import { Avatar, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, km, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { currentStage, overdue } from "@/lib/flow";

type Item = { key: string; tone: "red" | "amber" | "brand" | "blue"; title: string; sub: string; cta: string; href: string; tag?: string };

const TONE = {
  red: { sub: "text-bad", cta: "bg-bad text-white", dot: "bg-bad" },
  amber: { sub: "text-warn", cta: "bg-warn text-white", dot: "bg-warn" },
  brand: { sub: "text-violet-ink", cta: "btn-grad", dot: "bg-lilac" },
  blue: { sub: "text-violet-ink", cta: "btn-grad", dot: "bg-violet" },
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
        {!!count && <span className="rounded-full bg-night px-2 py-0.5 text-[11px] font-bold text-white">{count}</span>}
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
    <div className="space-y-6 px-4 pt-12 pb-4 lg:pt-14">
      {/* header */}
      <header className="tkm-head flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{fmtDate(isoToday(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="truncate text-[27px] leading-tight font-bold tracking-tightest">
            {greeting()}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell to={`doctor:${doctor.id}`} />
          <Link href="/doctor/profile" aria-label="Your profile" className="rounded-full ring-2 ring-white shadow-[0_6px_14px_-6px_rgba(27,22,38,.5)]">
            <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={40} />
          </Link>
        </div>
      </header>

      {/* the most important thing, first */}
      {top ? (
        <motion.section initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="lg-deep relative overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold tracking-wide text-white/70 uppercase">Do this first</span>
            {top.tag && (
              <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold", top.tag === "Urgent" ? "bg-bad text-white" : "bg-white/15 text-white")}>
                {top.tag === "Urgent" && <Zap className="size-3" />}
                {top.tag}
              </span>
            )}
          </div>
          <p className="mt-3 text-[24px] leading-tight font-bold tracking-tight">{top.title}</p>
          <p className="mt-1.5 text-[14px] text-white/80">{top.sub}</p>
          <Link href={top.href} className="mt-4 flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-white text-[15px] font-bold text-night transition active:scale-[.98]">
            {top.cta} <ArrowRight className="size-4" />
          </Link>
        </motion.section>
      ) : next && nextH ? (
        <Link href={`/doctor/hospitals/${nextH.id}`} className="lg-deep relative block overflow-hidden p-5">
          <span className="text-[12px] font-bold tracking-wide text-white/70 uppercase">Next shift</span>
          <p className="mt-3 text-[24px] leading-tight font-bold tracking-tight">{nextH.name}</p>
          <p className="mt-1.5 text-[14px] text-white/80">{fmtDate(next.date, { weekday: "long", day: "numeric", month: "long" })} · {next.start} to {next.end}</p>
        </Link>
      ) : nearby.length > 0 ? (
        <Link href="/doctor/shifts" className="lg-deep relative block overflow-hidden p-5">
          <span className="text-[12px] font-bold tracking-wide text-white/70 uppercase">Ready to work</span>
          <p className="mt-3 text-[28px] leading-tight font-bold tracking-tight">{nearby.length} {nearby.length === 1 ? "shift" : "shifts"} near you</p>
          <p className="mt-1.5 text-[14px] text-white/80">{doctor.available ? "Hospitals can see you" : "Hidden from hospitals"}</p>
        </Link>
      ) : (
        <section className="lg flex items-center gap-3 p-4">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-ok-fill text-ok"><CheckCircle2 className="size-6" /></span>
          <div>
            <p className="font-semibold">You&rsquo;re all caught up</p>
            <p className="text-[13px] text-muted">New shift requests and renewals will show up here.</p>
          </div>
        </section>
      )}

      <Link href="/doctor/forms" className="lg flex items-center gap-3 p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet/10 text-violet-ink">
          <FilePenLine className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-bold">Fill a new form</span>
          <span className="block text-[13px] text-muted">Reuse your saved credentials</span>
        </span>
        <ChevronRight className="size-5 text-muted" />
      </Link>

      {/* everything else that needs the doctor */}
      {rest.length > 0 && (
        <section>
          <Heading count={rest.length}>Also needs you</Heading>
          <div className="lg overflow-hidden">
            <ul className="divide-y divide-night/[.06]">
              <AnimatePresence initial={false}>
                {rest.map((it, i) => (
                  <motion.li key={it.key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.08 + i * 0.05 } }} exit={{ opacity: 0, x: 40 }}>
                    <Link href={it.href} className="lg-row flex items-center gap-3 px-3.5 py-3">
                      <span className={cn("size-2.5 shrink-0 rounded-full", TONE[it.tone].dot)} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-[14.5px] leading-tight font-semibold">
                          <span className="truncate">{it.title}</span>
                          {it.tag && (
                            <span className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold", it.tag === "Urgent" ? "bg-bad-fill text-bad" : "bg-lavender-mist text-violet-ink")}>
                              {it.tag === "Urgent" && <Zap className="size-2.5" />}
                              {it.tag}
                            </span>
                          )}
                        </p>
                        <p className={cn("mt-0.5 line-clamp-1 text-[12.5px]", it.tone === "brand" ? "text-muted" : TONE[it.tone].sub)}>{it.sub}</p>
                      </div>
                      <span className={cn("shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-bold", TONE[it.tone].cta)}>{it.cta}</span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </section>
      )}

      {/* coming up */}
      {upcoming.length > 0 && (
        <section>
          <Heading action={<Link href="/doctor/calendar" className="text-[13px] font-semibold text-violet-ink">Calendar</Link>}>Coming up</Heading>
          <div className="lg divide-y divide-night/[.06] overflow-hidden">
            {upcoming.map((s) => {
              const h = hospitals.find((x) => x.id === s.hospitalId)!;
              return (
                <Link key={s.id} href={`/doctor/hospitals/${h.id}`} className="lg-row flex items-center gap-3 px-3.5 py-3">
                  <div className="flex w-11 flex-col items-center rounded-xl bg-white py-1 shadow-[0_0_0_1px_rgba(27,22,38,.06)]">
                    <span className="text-[10px] font-bold text-bad uppercase">{fmtDate(s.date, { month: "short" })}</span>
                    <span className="text-[18px] leading-none font-bold">{fmtDate(s.date, { day: "numeric" })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-semibold">{h.name}</p>
                    <p className="text-[12.5px] text-muted">{s.specialty} · {s.start} to {s.end}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* open shifts nearby */}
      {nearby.length > 0 && (
        <section>
          <Heading>Shifts near you</Heading>
          <div className="no-scroll flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-[24px] pb-2">
            {nearby.map(({ s, h }, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }} className="snap-start">
                <Link href={`/doctor/hospitals/${h.id}`} className="lg flex w-[232px] flex-col gap-3 p-4 transition active:scale-[.98]">
                  {s.urgent && (
                    <span className="inline-flex w-fit items-center gap-0.5 rounded-full bg-bad-fill px-2 py-0.5 text-[10.5px] font-bold text-bad ring-1 ring-bad/20"><Zap className="size-3" /> Urgent</span>
                  )}
                  <div>
                    <p className="truncate text-[15px] leading-tight font-bold">{h.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[12px] text-muted"><MapPin className="size-3" /> {km(doctor, h)} km · {s.specialty}</p>
                  </div>
                  <div className="flex items-center gap-3 border-t border-night/[.06] pt-2.5 text-[12px] font-semibold text-night/80">
                    <span className="flex items-center gap-1"><CalendarDays className="size-3.5 text-violet-ink" /> {fmtDate(s.date, { weekday: "short", day: "numeric" })}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5 text-violet-ink" /> {s.start}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* status, demoted: availability and documents */}
      <section className="lg divide-y divide-night/[.06] overflow-hidden">
        <div className="flex items-center gap-3 px-3.5 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold">Open to shifts</p>
            <p className="truncate text-[12.5px] text-muted">{doctor.available ? "Hospitals within 50 km can find you" : "Hidden from hospitals"}</p>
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
        <Link href="/doctor/profile" className="lg-row flex items-center gap-3 px-3.5 py-3">
          <ShieldCheck className={cn("size-5", prog.reqDone === prog.reqTotal ? "text-ok" : "text-warn")} />
          <p className="min-w-0 flex-1 text-[14px] font-semibold">{prog.reqDone} of {prog.reqTotal} required documents verified</p>
          <ChevronRight className="size-4 text-muted" />
        </Link>
      </section>
    </div>
  );
}
