"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays, CheckCircle2, ChevronRight, Clock, MapPin, ShieldCheck, Zap,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DocIcon } from "@/components/IssuerTile";
import { NotificationBell } from "@/components/Notifications";
import { Avatar, Crest, cn } from "@/components/ui";
import { DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, km, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";

type Item = { key: string; tone: "red" | "amber" | "brand" | "blue"; lead: ReactNode; title: string; sub: string; cta: string; href: string; tag?: string };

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
  const { me, doctors, documents, requests, shifts, hospitals, checklists } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId);
  if (!doctor) return null;

  const prog = profileProgress(documents, doctor.id);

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
        tone: s.urgent ? "red" : "brand",
        lead: <Crest name={h.name} short={h.short} hue={h.hue} size={44} />,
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

  const order = { red: 0, amber: 1, brand: 2, blue: 3 };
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

  const pendingCount = requests.filter((r) => r.doctorId === doctor.id && r.status === "pending").length;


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

      {/* one simple card up top */}
      {next && nextH ? (
        <Link href={`/doctor/hospitals/${nextH.id}`} className="lg-deep flex items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white/70">Next shift</p>
            <p className="mt-1 text-[26px] leading-tight font-bold tracking-tightest">{fmtDate(next.date, { weekday: "long", day: "numeric", month: "short" })}</p>
            <p className="mt-1 truncate text-[14px] text-white/75">{nextH.name} · {next.start} to {next.end}</p>
          </div>
          <ChevronRight className="size-5 shrink-0 text-white/60" />
        </Link>
      ) : (
        <Link href="/doctor/shifts" className="lg-deep flex items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            {prog.reqDone === prog.reqTotal ? (
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-lilac"><ShieldCheck className="size-4" /> Ready to work</p>
            ) : (
              <p className="text-[13px] font-semibold text-coral">{prog.reqTotal - prog.reqDone} documents to fix</p>
            )}
            <p className="mt-1 text-[26px] leading-tight font-bold tracking-tightest">{pendingCount > 0 ? `${pendingCount} shift request${pendingCount === 1 ? "" : "s"}` : `${nearby.length} shifts near you`}</p>
            <p className="mt-1 text-[14px] text-white/75">{doctor.available ? "Hospitals can see you" : "Hidden from hospitals"}</p>
          </div>
          <ChevronRight className="size-5 shrink-0 text-white/60" />
        </Link>
      )}

      {/* needs you */}
      <section>
        <Heading count={items.length}>Needs you</Heading>
        <div className="lg overflow-hidden">
          {items.length === 0 ? (
            <div className="flex items-center gap-3 p-4">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-ok-fill text-ok"><CheckCircle2 className="size-6" /></span>
              <div>
                <p className="font-semibold">You&rsquo;re all caught up</p>
                <p className="text-[13px] text-muted">New shift requests and renewals will show up here.</p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-night/[.06]">
              <AnimatePresence initial={false}>
                {items.map((it, i) => (
                  <motion.li key={it.key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.08 + i * 0.05 } }} exit={{ opacity: 0, x: 40 }}>
                    <Link href={it.href} className="lg-row flex items-center gap-3 px-3.5 py-3">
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
          )}
        </div>
      </section>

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
                  {s.urgent && <span className="inline-flex w-fit items-center gap-0.5 rounded-full bg-bad-fill px-2 py-0.5 text-[10.5px] font-bold text-bad ring-1 ring-bad/20"><Zap className="size-3" /> Urgent</span>}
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

    </div>
  );
}
