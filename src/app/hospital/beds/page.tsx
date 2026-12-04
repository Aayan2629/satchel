"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BedDouble, Minus, Plug, Plus } from "lucide-react";
import { Card, Crest, cn } from "@/components/ui";
import { km } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function BedsPage() {
  const { me, hospitals, wards, adjustWard } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const mine = wards.filter((w) => w.hospitalId === h.id);
  const nearby = hospitals.filter((x) => x.id !== h.id).sort((a, b) => km(h, a) - km(h, b));
  const types = [...new Set(wards.map((w) => w.bedType))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Bed board</h1>
        <p className="text-muted lg:hidden">Tap plus when a bed frees up, minus when one is taken. Confirming a transfer takes a bed automatically.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {mine.map((w) => {
          const pct = w.free / w.total;
          return (
            <Card key={w.id} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-lg font-bold tracking-tight">{w.name}</p>
                  <p className="text-sm text-muted">{w.bedType} beds</p>
                </div>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", w.free === 0 ? "bg-red-50 text-red-700" : pct < 0.25 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700")}>{w.free === 0 ? "Full" : pct < 0.25 ? "Nearly full" : "Space"}</span>
              </div>
              <div className="mt-5 flex items-end gap-2">
                <AnimatePresence mode="popLayout">
                  <motion.span key={w.free} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} className="text-5xl font-bold tracking-tightest">
                    {w.free}
                  </motion.span>
                </AnimatePresence>
                <span className="pb-1.5 text-muted">of {w.total} free</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {Array.from({ length: w.total }).map((_, i) => (
                  <span key={i} className={cn("h-3 w-3 rounded-[3px] transition-colors", i < w.total - w.free ? "bg-slate-300" : "bg-emerald-500")} />
                ))}
              </div>
              <div className="mt-5 flex gap-2">
                <button onClick={() => adjustWard(w.id, -1)} disabled={w.free === 0} aria-label={`${w.name}: one bed taken`} className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-slate-100 font-semibold transition hover:bg-slate-200 active:scale-95 disabled:opacity-40">
                  <Minus className="size-4" /> Taken
                </button>
                <button onClick={() => adjustWard(w.id, 1)} disabled={w.free === w.total} aria-label={`${w.name}: one bed free`} className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-teal-brand font-semibold text-white transition hover:bg-[#0c625b] active:scale-95 disabled:opacity-40">
                  <Plus className="size-4" /> Freed
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-x-auto">
        <div className="flex items-center gap-2 px-5 pt-5">
          <BedDouble className="size-5 text-teal-brand" />
          <p className="text-lg font-bold tracking-tight">Free beds nearby</p>
        </div>
        <table className="mt-3 w-full min-w-[640px] text-sm">
          <thead className="border-y border-line bg-slate-50/70 text-xs font-semibold tracking-wide text-muted uppercase">
            <tr>
              <th className="px-5 py-2.5 text-left">Hospital</th>
              <th className="px-3 py-2.5 text-left">Distance</th>
              {types.map((t) => (
                <th key={t} className="px-3 py-2.5 text-center">{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {nearby.map((x) => (
              <tr key={x.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-semibold"><span className="inline-flex items-center gap-2.5"><Crest name={x.name} short={x.short} hue={x.hue} size={30} />{x.name}</span>{x.id === h.referralId && <span className="ml-1.5 rounded-full bg-teal-mist px-2 py-0.5 text-[10px] font-bold text-teal-brand">Referral</span>}</td>
                <td className="px-3 py-3 text-muted">{km(h, x)} km</td>
                {types.map((t) => {
                  const ws = wards.filter((w) => w.hospitalId === x.id && w.bedType === t);
                  const free = ws.reduce((a, w) => a + w.free, 0);
                  return (
                    <td key={t} className="px-3 py-3 text-center">
                      {ws.length === 0 ? <span className="text-slate-300">·</span> : <span className={cn("inline-flex min-w-8 justify-center rounded-full px-2 py-0.5 font-bold", free ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>{free}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="flex items-start gap-3 rounded-card border border-dashed border-line bg-white/60 p-5 text-sm">
        <Plug className="mt-0.5 size-5 shrink-0 text-teal-brand" />
        <p className="text-muted">
          <span className="font-semibold text-deep">Later: no manual counting.</span> Satchel can read bed counts from the systems hospitals already use, like the Patient Flow Portal in NSW, SystemView in Queensland, Kyra Flow, Alcidion or TeleTracking, following the IHE Bed Management profile. We only need counts per ward, never patient details.
        </p>
      </div>
    </div>
  );
}
