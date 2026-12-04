"use client";

import { motion } from "framer-motion";
import { BadgeCheck, ChevronRight, Clock, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crest, TownMap, cn } from "@/components/ui";
import { checklistItems, km } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function HospitalsPage() {
  const router = useRouter();
  const { me, doctors, hospitals, checklists, shifts, documents, joinHospital } = useStore();
  const [q, setQ] = useState("");
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const mine = hospitals.filter((h) => doctor.workedAt.includes(h.id) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === h.id));
  const others = hospitals
    .filter((h) => !mine.includes(h))
    .filter((h) => `${h.name} ${h.town}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => km(doctor, a) - km(doctor, b));
  const open = (hid: string) => shifts.filter((s) => s.hospitalId === hid && s.status === "open").length;

  const status = (hid: string) => {
    const c = checklists.find((x) => x.doctorId === doctor.id && x.hospitalId === hid);
    if (c?.approved || (!c && doctor.workedAt.includes(hid))) return { label: "Approved", tone: "text-emerald-700", Icon: BadgeCheck };
    if (c?.submitted) return { label: "Waiting for approval", tone: "text-amber-700", Icon: Clock };
    return { label: "Checklist in progress", tone: "text-teal-brand", Icon: Clock };
  };

  return (
    <div className="pt-12 lg:pt-14">
      <div className="px-5">
        <h1 className="text-[28px] font-semibold tracking-tight">Hospitals</h1>
        <p className="mt-0.5 text-[14px] text-muted">Where you&rsquo;re credentialled, and where you could be.</p>
      </div>

      <p className="mt-6 px-5 text-[13px] font-semibold text-muted">Your hospitals</p>
      <div className="no-scroll mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
        {mine.map((h, i) => {
          const s = status(h.id);
          const items = checklistItems(documents, doctor.id, h);
          const ok = items.filter((x) => x.state === "ok" || x.state === "expiring").length;
          return (
            <motion.div key={h.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="snap-start">
              <Link href={`/doctor/hospitals/${h.id}`} className="block w-[250px] overflow-hidden rounded-[22px] bg-white ring-1 ring-black/[.06] transition active:scale-[.98]">
                <span className="relative block">
                  <TownMap lat={h.lat} lng={h.lng} width={250} height={118} />
                  <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-white/95 py-1 pr-2.5 pl-1 text-[11px] font-semibold shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/nsw-waratah.png" alt="" className="size-4" /> NSW Health
                  </span>
                  {open(h.id) > 0 && <span className="absolute top-2.5 right-2.5 rounded-full bg-deep/85 px-2 py-1 text-[11px] font-semibold text-white">{open(h.id)} open shift{open(h.id) > 1 ? "s" : ""}</span>}
                </span>
                <span className="block p-3.5">
                  <span className="block truncate text-[15.5px] font-semibold">{h.name}</span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-muted">{h.town} · {h.emergencyLevel}</span>
                  <span className={cn("mt-2.5 flex items-center justify-between text-[12.5px] font-semibold", s.tone)}>
                    <span className="flex items-center gap-1"><s.Icon className="size-3.5" /> {s.label}</span>
                    <span className="text-muted">{ok}/{items.length} docs</span>
                  </span>
                  <span className="mt-1.5 flex gap-0.5">
                    {items.map((x, k) => <span key={k} className={cn("h-1 flex-1 rounded-full", x.state === "ok" || x.state === "expiring" ? "bg-teal-brand" : "bg-slate-200")} />)}
                  </span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 px-5">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-muted">Near you</p>
        </div>
        <label className="mt-2 flex h-10 items-center gap-2 rounded-xl bg-black/[.04] px-3">
          <Search className="size-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hospitals or towns" className="h-full flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted/70" />
        </label>
        <ul className="mt-2 divide-y divide-black/[.06] pb-4">
          {others.map((h, i) => (
            <motion.li key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.04 }}>
              <button
                onClick={() => {
                  joinHospital(doctor.id, h.id);
                  router.push(`/doctor/hospitals/${h.id}`);
                }}
                className="flex w-full cursor-pointer items-center gap-3.5 py-3 text-left"
              >
                <Crest name={h.name} size={54} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{h.name}</span>
                  <span className="block truncate text-[12.5px] text-muted">{km(doctor, h)} km · {h.type.replace(" hospital", "")}</span>
                  {open(h.id) > 0 ? (
                    <span className="mt-0.5 block text-[12.5px] font-semibold text-teal-brand">{open(h.id)} open shift{open(h.id) > 1 ? "s" : ""} · ${Math.max(...shifts.filter((s) => s.hospitalId === h.id && s.status === "open").map((s) => s.rate))}/h</span>
                  ) : (
                    <span className="mt-0.5 block text-[12.5px] text-muted">Get credentialled in about 2 min</span>
                  )}
                </span>
                <ChevronRight className="size-4 text-slate-300" />
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
