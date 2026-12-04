"use client";

import { motion } from "framer-motion";
import { Ambulance, ArrowUpRight, BedDouble, CalendarDays, Check, ChevronRight, ClipboardCheck, Plane, Users } from "lucide-react";
import Link from "next/link";
import { Avatar, Crest, cn } from "@/components/ui";
import { fmtDate, km } from "@/lib/logic";
import { fmtMins } from "@/lib/patients";
import { useStore } from "@/lib/store";

function ago(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

// colour by how close a ward is to full, not by which ward it is
function pressure(pct: number) {
  if (pct >= 90) return { bar: "bg-red-500", text: "text-red-600", label: "Near full" };
  if (pct >= 75) return { bar: "bg-amber-400", text: "text-amber-600", label: "Busy" };
  return { bar: "bg-emerald-500", text: "text-emerald-600", label: "OK" };
}

const box = "rounded-2xl bg-white ring-1 ring-black/[.06] shadow-[0_1px_2px_rgba(10,46,44,.04)]";
const rise = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.05, duration: 0.35, ease: [0.16, 1, 0.3, 1] as const } });

export default function Overview() {
  const { me, hospitals, doctors, shifts, requests, checklists, tickets, wards, notifications } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const myShifts = shifts.filter((s) => s.hospitalId === h.id).sort((a, b) => a.date.localeCompare(b.date));
  const open = myShifts.filter((s) => s.status === "open");
  const myWards = wards.filter((w) => w.hospitalId === h.id);
  const free = myWards.reduce((a, w) => a + w.free, 0);
  const total = myWards.reduce((a, w) => a + w.total, 0);
  const occ = total ? Math.round(((total - free) / total) * 100) : 0;
  const nearby = doctors.filter((x) => x.available && km(x, h) <= 600).sort((a, b) => km(a, h) - km(b, h));
  const toReview = checklists.filter((c) => c.hospitalId === h.id && c.submitted && !c.approved);
  const incoming = tickets.filter((t) => t.toHospitalId === h.id && !t.closed);
  const outgoing = tickets.filter((t) => t.fromHospitalId === h.id && !t.closed);
  const pendingFor = (sid: string) => requests.filter((r) => r.shiftId === sid && r.status === "pending").length;
  const feed = notifications.filter((n) => n.to === `hospital:${h.id}`).slice(0, 5);
  const nextEta = incoming.filter((t) => t.etaMins !== undefined).sort((a, b) => (a.etaMins ?? 0) - (b.etaMins ?? 0))[0];
  const today = new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });

  const kpis = [
    { href: "/hospital/requests", Icon: CalendarDays, label: "Open shifts", value: open.length, sub: open.length ? `${open.reduce((a, s) => a + pendingFor(s.id), 0)} doctors asked` : "All covered", good: open.length === 0 },
    { href: "/hospital/beds", Icon: BedDouble, label: "Beds free", value: free, sub: `${occ}% occupied · ${total} beds`, good: occ < 85 },
    { href: "/hospital/transfers", Icon: Ambulance, label: "Transfers in", value: incoming.length, sub: nextEta ? `Next lands in ${fmtMins(nextEta.etaMins!)}` : outgoing.length ? `${outgoing.length} going out` : "None on the way", good: incoming.length === 0 },
    { href: "/hospital/onboarding", Icon: ClipboardCheck, label: "Packs to review", value: toReview.length, sub: toReview.length ? "Pre-checked by Satchel" : "Nothing waiting", good: toReview.length === 0 },
  ];

  return (
    <div className="space-y-5">
      {/* hospital header */}
      <motion.section {...rise(0)} className={cn(box, "flex flex-wrap items-center gap-4 p-5")}>
        <Crest name={h.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-medium text-muted">{today}</p>
          <h2 className="text-[24px] leading-tight font-semibold tracking-tight">{h.name}</h2>
          <p className="text-[13px] text-muted">NSW Health · {h.district} LHD · {h.emergencyLevel}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/doctor" target="_blank" className="rounded-full bg-black/[.04] px-4 py-2 text-[13px] font-semibold hover:bg-black/[.07]">Doctor view</Link>
          <Link href="/hospital/find" className="btn-grad rounded-full px-4 py-2 text-[13px] font-semibold">Find a doctor</Link>
        </div>
      </motion.section>

      {/* four numbers */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} {...rise(i + 1)}>
            <Link href={k.href} className={cn(box, "group block p-4 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-16px_rgba(10,46,44,.35)]")}>
              <p className="flex items-center justify-between text-[13px] font-medium text-muted">
                <span className="flex items-center gap-1.5"><k.Icon className="size-4" /> {k.label}</span>
                <ArrowUpRight className="size-4 opacity-0 transition group-hover:opacity-100" />
              </p>
              <p className="mt-2 text-[34px] leading-none font-semibold tracking-tight tabular-nums">{k.value}</p>
              <p className={cn("mt-2 flex items-center gap-1.5 text-[12.5px]", k.good ? "text-emerald-700" : "text-amber-700")}>
                <span className={cn("size-1.5 rounded-full", k.good ? "bg-emerald-500" : "bg-amber-500")} /> {k.sub}
              </p>
            </Link>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* ward pressure */}
        <motion.div {...rise(5)} className={cn(box, "p-5")}>
          <div className="flex items-baseline justify-between">
            <h3 className="text-[15px] font-semibold">Ward pressure</h3>
            <Link href="/hospital/beds" className="text-[12.5px] font-semibold text-teal-brand">Bed board</Link>
          </div>
          <p className="text-[12.5px] text-muted">Coloured by how full each ward is.</p>
          <ul className="mt-4 space-y-3.5">
            {myWards.map((w) => {
              const pct = Math.round(((w.total - w.free) / w.total) * 100);
              const p = pressure(pct);
              return (
                <li key={w.id}>
                  <div className="flex items-baseline justify-between text-[13px]">
                    <span className="font-semibold">{w.name}</span>
                    <span className="text-muted"><b className={cn("font-semibold", p.text)}>{w.free} free</b> of {w.total} · {pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/[.06]">
                    <motion.div className={cn("h-full rounded-full", p.bar)} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex gap-4 text-[11.5px] text-muted">
            {[["bg-emerald-500", "Under 75%"], ["bg-amber-400", "75 to 90%"], ["bg-red-500", "Over 90%"]].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", c)} /> {l}</span>
            ))}
          </div>
        </motion.div>

        {/* transfers on the way */}
        <motion.div {...rise(6)} className={cn(box, "flex flex-col p-5")}>
          <div className="flex items-baseline justify-between">
            <h3 className="text-[15px] font-semibold">Transfers on the way</h3>
            <Link href="/hospital/transfers" className="text-[12.5px] font-semibold text-teal-brand">All</Link>
          </div>
          {incoming.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-black/[.04] text-muted"><Ambulance className="size-5" /></span>
              <p className="mt-2 text-[13.5px] font-semibold">Nothing coming in</p>
              <p className="text-[12.5px] text-muted">Rural doctors send tickets here in one tap.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {incoming.map((t) => {
                const from = hospitals.find((x) => x.id === t.fromHospitalId)!;
                const ready = t.team?.filter((m) => m.ready).length ?? 0;
                return (
                  <li key={t.id}>
                    <Link href="/hospital/transfers" className="block rounded-xl bg-black/[.025] p-3 transition hover:bg-black/[.045]">
                      <p className="flex items-center gap-2 text-[12px] font-semibold">
                        <span className={cn("size-2 rounded-full", t.urgency === "Immediate" ? "animate-pulse bg-red-500" : t.urgency === "Urgent" ? "bg-amber-500" : "bg-emerald-500")} />
                        {t.urgency} · from {from.short}
                        {t.etaMins !== undefined && <span className="ml-auto flex items-center gap-1 text-muted">{t.mode === "Plane" ? <Plane className="size-3.5" /> : <Ambulance className="size-3.5" />} {fmtMins(t.etaMins)}</span>}
                      </p>
                      <p className="mt-1 text-[14.5px] font-semibold">{t.problem}</p>
                      {t.team && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex flex-1 gap-0.5">{t.team.map((m) => <span key={m.role} className={cn("h-1 flex-1 rounded-full", m.ready ? "bg-emerald-500" : "bg-black/10")} />)}</div>
                          <span className="flex items-center gap-1 text-[11.5px] text-muted"><Users className="size-3.5" /> {ready}/{t.team.length} ready</span>
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* shifts */}
        <motion.div {...rise(7)} className={cn(box, "p-5")}>
          <div className="flex items-baseline justify-between">
            <h3 className="text-[15px] font-semibold">Shifts</h3>
            <Link href="/hospital/requests" className="text-[12.5px] font-semibold text-teal-brand">Manage</Link>
          </div>
          <ul className="mt-2 divide-y divide-black/[.05]">
            {myShifts.length === 0 && <li className="py-6 text-center text-[13px] text-muted">No shifts posted yet.</li>}
            {myShifts.slice(0, 5).map((s) => {
              const doc = doctors.find((x) => x.id === s.doctorId);
              const asked = pendingFor(s.id);
              return (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-black/[.035] py-1.5 text-center leading-tight">
                    <span className="text-[10.5px] font-semibold text-muted uppercase">{fmtDate(s.date, { month: "short" })}</span>
                    <span className="text-[17px] font-semibold">{fmtDate(s.date, { day: "numeric" })}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold">{s.specialty}{s.urgent && <span className="ml-2 rounded-full bg-red-50 px-1.5 py-0.5 text-[10.5px] font-bold text-red-600">Urgent</span>}</span>
                    <span className="block text-[12.5px] text-muted">{s.start} to {s.end} · ${s.rate}/h</span>
                  </span>
                  {doc ? (
                    <span className="flex items-center gap-2 text-[12.5px] font-semibold text-emerald-700"><Avatar name={doc.name} initials={doc.initials} hue={doc.hue} photo={doc.photo} size={26} /> {doc.name.replace("Dr ", "")}<Check className="size-3.5" strokeWidth={3} /></span>
                  ) : asked ? (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[12px] font-semibold text-amber-700">{asked} asked</span>
                  ) : (
                    <Link href="/hospital/find" className="rounded-full bg-teal-mist px-2.5 py-1 text-[12px] font-semibold text-teal-brand">Find doctor</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </motion.div>

        <div className="space-y-4">
          {/* doctors nearby */}
          <motion.div {...rise(8)} className={cn(box, "p-5")}>
            <div className="flex items-baseline justify-between">
              <h3 className="text-[15px] font-semibold">Open to shifts near you</h3>
              <Link href="/hospital/find" className="text-[12.5px] font-semibold text-teal-brand">Map</Link>
            </div>
            <div className="mt-3 flex -space-x-2">
              {nearby.slice(0, 7).map((x) => (
                <span key={x.id} className="rounded-full ring-2 ring-white"><Avatar name={x.name} initials={x.initials} hue={x.hue} photo={x.photo} size={36} /></span>
              ))}
            </div>
            <ul className="mt-3 space-y-2">
              {nearby.slice(0, 3).map((x) => (
                <li key={x.id} className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold">{x.name}</span>
                  <span className="text-muted">{x.specialty} · {km(x, h)} km</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* activity */}
          <motion.div {...rise(9)} className={cn(box, "p-5")}>
            <h3 className="text-[15px] font-semibold">Activity</h3>
            {feed.length === 0 ? (
              <p className="mt-2 text-[13px] text-muted">Requests, packs and transfers show up here as they happen.</p>
            ) : (
              <ul className="mt-2 space-y-2.5">
                {feed.map((n) => (
                  <li key={n.id}>
                    <Link href={n.href ?? "#"} className="group flex gap-2.5 text-[13px]">
                      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.read ? "bg-black/20" : "bg-teal-brand")} />
                      <span className="flex-1 leading-snug">{n.text}</span>
                      <span className="shrink-0 text-[11.5px] text-muted">{ago(n.at)}</span>
                      <ChevronRight className="mt-0.5 size-3.5 shrink-0 text-muted opacity-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
