"use client";

import { Ambulance, ArrowUpRight, BedDouble, BookOpen, CalendarPlus, Check, ClipboardCheck, ClipboardList, Clock, Hand, MapPin, Phone, Search, Send, Sparkles, UserCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Eyebrow } from "@/components/HospitalUI";
import { Avatar, Button, cn } from "@/components/ui";
import { DOC_TYPES } from "@/lib/data";
import { km } from "@/lib/logic";
import { useStore } from "@/lib/store";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function ago(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const d = (n: number) => ({ "--d": `${n * 0.06}s` }) as React.CSSProperties;

export default function Overview() {
  const { me, hospitals, doctors, shifts, requests, checklists, tickets, wards, notifications } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const [hideDone, setHideDone] = useState(false);
  const open = shifts.filter((s) => s.hospitalId === h.id && s.status === "open");
  const myWards = wards.filter((w) => w.hospitalId === h.id);
  const free = myWards.reduce((a, w) => a + w.free, 0);
  const total = myWards.reduce((a, w) => a + w.total, 0);
  const nearby = doctors.filter((x) => x.available && km(x, h) <= 600).sort((a, b) => km(a, h) - km(b, h));
  const toReview = checklists.filter((c) => c.hospitalId === h.id && c.submitted && !c.approved);
  const incoming = tickets.filter((t) => t.toHospitalId === h.id && !t.closed);
  const pending = requests.filter((r) => r.status === "pending" && shifts.find((s) => s.id === r.shiftId)?.hospitalId === h.id);
  const feed = notifications.filter((n) => n.to === `hospital:${h.id}`).slice(0, 6);
  const referral = hospitals.find((x) => x.id === h.referralId);

  const steps = [
    { done: h.requiredDocs.length > 0, title: "Set your requirements", text: "Pick what every doctor must give you.", cta: "Set up", href: "/hospital/profile", Icon: ClipboardList },
    { done: h.protocols.length > 0, title: "Upload protocols", text: "Doctors search them from their phone.", cta: "Upload", href: "/hospital/profile", Icon: BookOpen },
    { done: h.firstDay.length > 3, title: "First-day guide", text: "Logins, keys, parking, accommodation.", cta: "Write it", href: "/hospital/profile", Icon: Hand },
    { done: shifts.some((s) => s.hospitalId === h.id), title: "Post a shift", text: "Say when you need cover and why.", cta: "Post shift", href: "/hospital/requests", Icon: CalendarPlus },
    { done: requests.some((r) => shifts.find((s) => s.id === r.shiftId)?.hospitalId === h.id), title: "Request a doctor", text: "Ranked by fit, with the reason shown.", cta: "Find one", href: "/hospital/find", Icon: Search },
    { done: checklists.some((c) => c.hospitalId === h.id && c.approved), title: "Approve a doctor", text: "Review only what's flagged.", cta: "Review", href: "/hospital/onboarding", Icon: UserCheck },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;
  const today = new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });

  const tiles = [
    { href: "/hospital/onboarding", Icon: ClipboardList, k: "Doctors must give you", v: `${h.requiredDocs.length} documents`, s: `of ${DOC_TYPES.length} Satchel tracks`, tone: "from-[#5eead4] via-[#14b8a6] to-[#0f766e]" },
    { href: "/hospital/profile", Icon: BookOpen, k: "Protocols", v: `${h.protocols.length} on file`, s: `${h.protocols.filter((p) => p.mustRead).length} must-read for new doctors`, tone: "from-[#67e8f9] via-[#06b6d4] to-[#0e7490]" },
    { href: "/hospital/beds", Icon: BedDouble, k: "Bed board", v: `${free} of ${total} free`, s: `${myWards.length} wards`, tone: "from-[#93c5fd] via-[#3b82f6] to-[#1d4ed8]" },
    { href: "/hospital/transfers", Icon: Ambulance, k: "Referral hospital", v: referral?.short ?? "None set", s: h.retrieval, tone: "from-[#a5b4fc] via-[#6366f1] to-[#4338ca]" },
  ];

  return (
    <div className="space-y-5">
      {/* the overview banner: the glass card */}
      <section className="hero-glass tkm-rise relative overflow-hidden rounded-[30px] px-7 py-8 md:px-10 md:py-10">
        <div className="absolute -top-24 -left-16 size-80 rounded-full bg-[#2dd4bf]/35 blur-[80px]" aria-hidden />
        <div className="absolute -right-16 -bottom-32 size-96 rounded-full bg-[#60a5fa]/25 blur-[90px]" aria-hidden />
        <div className="relative flex flex-wrap items-end justify-between gap-8">
          <div className="min-w-0">
            <p className="text-acc text-[12.5px] font-bold tracking-[0.16em] uppercase">{today}</p>
            <h2 className="mt-3 text-[40px] leading-[1.02] font-bold tracking-tightest md:text-[56px]">
              {greeting()}, <span className="text-acc">{h.name}</span>
            </h2>
            <div className="mt-5 flex flex-wrap gap-2 text-[14px] font-medium">
              <span className="chip-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5"><span className="size-2 rounded-full bg-emerald-500" /> {h.emergencyLevel}</span>
              <span className="chip-glass rounded-full px-4 py-1.5">{open.length} open shift{open.length === 1 ? "" : "s"}</span>
              <span className="chip-glass rounded-full px-4 py-1.5">{free} beds free</span>
            </div>
          </div>
          <div className="flex gap-9 md:gap-14">
            {[
              [nearby.length, "doctors nearby"],
              [toReview.length, "packs to review"],
              [incoming.length, "transfers in"],
            ].map(([n, l], i) => (
              <div key={l as string} className="tkm-pop" style={d(i + 3)}>
                <p className="text-[64px] leading-none font-bold tracking-tightest">{n}</p>
                <p className="mt-1.5 text-[15px] text-muted">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          {/* hospital profile */}
          <section className="glass tkm-rise rounded-[30px] p-6 md:p-7" style={d(1)}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="tkm-pop flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5eead4] via-[#14b8a6] to-[#0e7490] text-xl font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.5),0_10px_22px_-10px_rgba(15,118,110,.6)]" style={d(3)}>{h.short[0]}</span>
                <div>
                  <Eyebrow>On Satchel</Eyebrow>
                  <p className="text-[26px] leading-tight font-bold tracking-tightest">{h.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/doctor" target="_blank"><Button variant="ghost" className="bg-white ring-1 ring-black/5">Show the doctor view</Button></Link>
                <Link href="/hospital/profile" className="text-acc px-2 text-[15px] font-bold hover:underline">Edit details</Link>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[14.5px] text-deep/75">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-muted" /> {h.town} · {h.district}</span>
              <span className="inline-flex items-center gap-1.5"><Phone className="size-4 text-muted" /> Switch: dial 0</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-muted" /> Day 08:00 to 20:00 · Night 20:00 to 08:00</span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              {tiles.map((t, i) => (
                <Link key={t.k} href={t.href} className="tkm-sub group relative flex items-center gap-3.5 rounded-[22px] bg-white p-4 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(10,46,44,.06),0_10px_24px_-18px_rgba(10,46,44,.35)] transition hover:-translate-y-0.5" style={d(i + 3)}>
                  <ArrowUpRight className="absolute top-3.5 right-3.5 size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-brand" />
                  <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_8px_18px_-10px_rgba(10,46,44,.5)]", t.tone)}><t.Icon className="size-6" /></span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] text-muted">{t.k}</p>
                    <p className="text-[21px] leading-tight font-bold tracking-tight">{t.v}</p>
                    <p className="truncate text-[12.5px] text-muted">{t.s}</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* get started, or the all-done banner */}
            {allDone ? (
              !hideDone && (
                <div className="done-banner tkm-rise mt-5 flex flex-wrap items-center gap-4 rounded-[22px] p-5">
                  <span className="tkm-pop flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-[#60a5fa] to-[#2563eb] text-white"><Sparkles className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] font-bold tracking-tight">You&rsquo;re all set up</p>
                    <p className="text-[14px] text-deep/70">Every step is done. You&rsquo;re ready to book doctors, so this checklist will tuck itself away.</p>
                  </div>
                  <button onClick={() => setHideDone(true)} className="h-11 cursor-pointer rounded-full bg-gradient-to-b from-[#3b82f6] to-[#2563eb] px-6 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_10px_22px_-10px_rgba(37,99,235,.8)] transition hover:-translate-y-0.5">Done</button>
                </div>
              )
            ) : (
              <div className="mt-5 rounded-[24px] bg-white p-5 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(10,46,44,.06)]">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[18px] font-bold tracking-tight">Get started on Satchel</p>
                    <p className="text-[14px] text-muted">{doneCount} of {steps.length} done · finish these and you&rsquo;re ready to book doctors</p>
                  </div>
                  <div className="flex gap-1.5" aria-hidden>
                    {steps.map((s, i) => <span key={i} className={cn("h-1.5 w-7 rounded-full transition-colors", s.done ? "bg-gradient-to-r from-[#14b8a6] to-[#0ea5e9]" : "bg-black/10")} />)}
                  </div>
                </div>
                <div className="no-scroll -mx-1 mt-4 flex gap-3 overflow-x-auto px-1 pb-1">
                  {steps.map((s, i) => (
                    <div key={s.title} className="tkm-sub flex w-[190px] shrink-0 flex-col items-center rounded-[20px] bg-[#f8fafb] p-4 text-center shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(10,46,44,.06)]" style={d(i + 4)}>
                      <span className={cn("tkm-pop relative flex size-14 items-center justify-center rounded-full", s.done ? "bg-gradient-to-br from-[#ccfbf1] to-[#e0f2fe] text-teal-brand" : "bg-gradient-to-br from-[#5eead4] to-[#0ea5e9] text-white")} style={d(i + 6)}>
                        <s.Icon className="size-6" />
                        {s.done && <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-teal-brand text-white ring-2 ring-white"><Check className="size-3" strokeWidth={3} /></span>}
                      </span>
                      <p className="mt-3 text-[15px] font-bold">{s.title}</p>
                      <p className="mt-1 flex-1 text-[12.5px] leading-snug text-muted">{s.text}</p>
                      {s.done ? (
                        <span className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1 rounded-full bg-white text-sm font-semibold text-muted ring-1 ring-black/5"><Check className="size-4" /> Done</span>
                      ) : (
                        <Link href={s.href} className="mt-3 w-full"><Button size="sm" className="w-full">{s.cta}</Button></Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <p className="chip-glass tkm-sub inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold" style={d(4)}>
            <span className="size-2 rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0ea5e9]" /> Starts at zero and fills in as doctors respond
          </p>

          {/* needs you today */}
          <section className="grid gap-4 md:grid-cols-3">
            {[
              { n: toReview.length, l: "Onboarding packs ready", s: "Already checked. Review only the flags.", href: "/hospital/onboarding", Icon: ClipboardCheck, tone: "from-[#5eead4] to-[#0f766e]" },
              { n: pending.length, l: "Requests waiting", s: "Doctors deciding on your shifts.", href: "/hospital/requests", Icon: Send, tone: "from-[#67e8f9] to-[#0e7490]" },
              { n: incoming.length, l: "Transfers coming in", s: "De-identified tickets to accept.", href: "/hospital/transfers", Icon: Ambulance, tone: "from-[#93c5fd] to-[#1d4ed8]" },
            ].map((c, i) => (
              <Link key={c.l} href={c.href} className="glass tkm-rise group rounded-[26px] p-5 transition hover:-translate-y-0.5" style={d(i + 5)}>
                <div className="flex items-center justify-between">
                  <span className={cn("flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-[inset_0_1px_0_rgba(255,255,255,.45)]", c.tone)}><c.Icon className="size-5" /></span>
                  <ArrowUpRight className="size-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-brand" />
                </div>
                <p className="mt-4 text-[40px] leading-none font-bold tracking-tightest">{c.n}</p>
                <p className="mt-1 font-semibold">{c.l}</p>
                <p className="text-[13px] text-muted">{c.s}</p>
              </Link>
            ))}
          </section>
        </div>

        <div className="space-y-5">
          <section className="glass tkm-rise rounded-[28px] p-5" style={d(2)}>
            <div className="flex items-center justify-between">
              <p className="text-[18px] font-bold tracking-tight">Live activity</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700"><span className="size-1.5 rounded-full bg-emerald-500" /> Live</span>
            </div>
            {feed.length === 0 ? (
              <p className="mt-6 mb-4 text-center text-sm text-muted">Starts quiet. Requests, packs and transfers show up here as doctors respond.</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {feed.map((n, i) => (
                  <li key={n.id} className="tkm-sub" style={d(i + 3)}>
                    <Link href={n.href ?? "#"} className="flex gap-3 rounded-2xl p-2.5 hover:bg-white/70">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0ea5e9]" />
                      <span className="min-w-0 flex-1 text-[13.5px] leading-snug">{n.text}</span>
                      <span className="shrink-0 text-[11px] text-muted">{ago(n.at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="glass tkm-rise rounded-[28px] p-5" style={d(3)}>
            <div className="flex items-center justify-between">
              <p className="text-[18px] font-bold tracking-tight">Available near you</p>
              <Link href="/hospital/find" className="text-acc text-sm font-bold hover:underline">See all</Link>
            </div>
            <ul className="mt-3 space-y-1">
              {nearby.slice(0, 5).map((x, i) => (
                <li key={x.id} className="tkm-sub flex items-center gap-3 rounded-2xl p-2 hover:bg-white/70" style={d(i + 4)}>
                  <Avatar name={x.name} initials={x.initials} hue={x.hue} size={42} online />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-semibold">{x.name}</p>
                    <p className="truncate text-xs text-muted">{x.specialty} · {km(x, h)} km</p>
                  </div>
                </li>
              ))}
              {nearby.length === 0 && <li className="py-4 text-center text-sm text-muted">No doctors available nearby right now.</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
