"use client";

import { Ambulance, ArrowUpRight, BedDouble, CalendarPlus, ClipboardCheck, Clock, MapPin, Phone, Search, Send } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/HospitalUI";
import { Avatar, Button, Crest, cn } from "@/components/ui";
import { km } from "@/lib/logic";
import { useStore } from "@/lib/store";

const d = (n: number) => ({ "--d": `${n * 0.06}s` }) as React.CSSProperties;

export default function Overview() {
  const { me, hospitals, doctors, shifts, requests, checklists, tickets, wards } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const open = shifts.filter((s) => s.hospitalId === h.id && s.status === "open");
  const myWards = wards.filter((w) => w.hospitalId === h.id);
  const free = myWards.reduce((a, w) => a + w.free, 0);
  const nearby = doctors.filter((x) => x.available && km(x, h) <= 600).sort((a, b) => km(a, h) - km(b, h));
  const toReview = checklists.filter((c) => c.hospitalId === h.id && c.submitted && !c.approved);
  const incoming = tickets.filter((t) => t.toHospitalId === h.id && !t.closed);
  const pending = requests.filter((r) => r.status === "pending" && shifts.find((s) => s.id === r.shiftId)?.hospitalId === h.id);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          {/* hospital profile */}
          <section className="glass tkm-rise rounded-[30px] p-6 md:p-7" style={d(1)}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="tkm-pop" style={d(3)}><Crest name={h.name} short={h.short} hue={h.hue} size={60} /></span>
                <div>
                  <Eyebrow>On Satchel · {h.motto}</Eyebrow>
                  <p className="text-[26px] leading-tight font-bold tracking-tightest">{h.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/doctor" target="_blank"><Button variant="ghost" className="bg-white ring-1 ring-black/5">Show the doctor view</Button></Link>
                <Link href="/hospital/profile" className="text-acc px-2 text-[15px] font-bold hover:underline">Edit details</Link>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[14.5px] text-night/75">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-muted" /> {h.town} · {h.district}</span>
              <span className="inline-flex items-center gap-1.5"><Phone className="size-4 text-muted" /> Switch: dial 0</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-muted" /> Day 08:00 to 20:00 · Night 20:00 to 08:00</span>
            </div>

          </section>

          {/* needs you today */}
          <section className="grid gap-4 md:grid-cols-3">
            {[
              { n: toReview.length, l: "Onboarding packs ready", s: "Already checked. Review only the flags.", href: "/hospital/onboarding", Icon: ClipboardCheck },
              { n: pending.length, l: "Requests waiting", s: "Doctors deciding on your shifts.", href: "/hospital/requests", Icon: Send },
              { n: incoming.length, l: "Transfers coming in", s: "De-identified tickets to accept.", href: "/hospital/transfers", Icon: Ambulance },
            ].map((c, i) => (
              <Link key={c.l} href={c.href} className="glass tkm-rise group rounded-[26px] p-5 transition hover:-translate-y-0.5" style={d(i + 5)}>
                <div className="flex items-center justify-between">
                  <span className={cn("flex size-11 items-center justify-center rounded-2xl bg-lavender text-night")}><c.Icon className="size-5" /></span>
                  <ArrowUpRight className="size-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-ink" />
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
              <p className="text-[18px] font-bold tracking-tight">Today</p>
            </div>
            <ul className="mt-3 space-y-1">
              {[
                { n: open.length, l: open.length === 1 ? "open shift" : "open shifts", href: "/hospital/requests", Icon: CalendarPlus },
                { n: free, l: free === 1 ? "bed free" : "beds free", href: "/hospital/beds", Icon: BedDouble },
                { n: nearby.length, l: nearby.length === 1 ? "doctor nearby" : "doctors nearby", href: "/hospital/find", Icon: Search },
              ].map((x, i) => (
                <li key={x.href} className="tkm-sub" style={d(i + 3)}>
                  <Link href={x.href} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-white/70">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lavender-mist text-violet-ink"><x.Icon className="size-5" /></span>
                    <span className="flex-1 text-[14.5px]"><span className="text-[18px] font-bold">{x.n}</span> {x.l}</span>
                    <ArrowUpRight className="size-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="glass tkm-rise rounded-[28px] p-5" style={d(3)}>
            <div className="flex items-center justify-between">
              <p className="text-[18px] font-bold tracking-tight">Available near you</p>
              <Link href="/hospital/find" className="text-acc text-sm font-bold hover:underline">See all</Link>
            </div>
            <ul className="mt-3 space-y-1">
              {nearby.slice(0, 5).map((x, i) => (
                <li key={x.id} className="tkm-sub flex items-center gap-3 rounded-2xl p-2 hover:bg-white/70" style={d(i + 4)}>
                  <Avatar name={x.name} initials={x.initials} hue={x.hue} photo={x.photo} size={42} online />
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
