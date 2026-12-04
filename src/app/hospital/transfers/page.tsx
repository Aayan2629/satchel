"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Ambulance, ArrowRight, BedDouble, Check, Eye, ShieldCheck, Trash2, XCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button, Card, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";
import { TICKET_STEPS, type TransferTicket } from "@/lib/types";

const DoctorMap = dynamic(() => import("@/components/DoctorMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

const NEXT_ACTION = ["Accept transfer", "Confirm bed", "Transport booked", "Patient on the way", "Patient arrived", "Close and delete details"];

export default function TransfersPage() {
  const { me, tickets, hospitals } = useStore();
  const [tab, setTab] = useState<"in" | "out">("in");
  const incoming = tickets.filter((t) => t.toHospitalId === me.hospitalId);
  const outgoing = tickets.filter((t) => t.fromHospitalId === me.hospitalId);
  const list = tab === "in" ? incoming : outgoing;
  const h = hospitals.find((x) => x.id === me.hospitalId)!;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Transfers</h1>
          <p className="text-muted lg:hidden">One ticket for the specialist, retrieval team and nurses. No patient records are stored.</p>
        </div>
        <div className="flex rounded-full bg-slate-200/70 p-1 text-sm font-semibold">
          {(
            [
              ["in", `Incoming (${incoming.filter((t) => !t.closed).length})`],
              ["out", `Outgoing (${outgoing.filter((t) => !t.closed).length})`],
            ] as const
          ).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={cn("relative cursor-pointer rounded-full px-4 py-2", tab === k ? "text-deep" : "text-muted")}>
              {tab === k && <motion.span layoutId="tr-seg" className="absolute inset-0 rounded-full bg-white shadow-sm" />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 && (
        <Card>
          <Empty icon={<Ambulance className="size-6" />} title={tab === "in" ? `No transfers coming to ${h.short}` : `No transfers out of ${h.short}`} text={tab === "in" ? "When a rural doctor sends a ticket your way it lands here, already de-identified." : "Doctors at your hospital start transfers from their phone."} />
        </Card>
      )}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <TicketRow key={t.id} t={t} incoming={tab === "in"} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TicketRow({ t, incoming }: { t: TransferTicket; incoming: boolean }) {
  const { hospitals, doctors, wards, advanceTicket, noBed } = useStore();
  const from = hospitals.find((x) => x.id === t.fromHospitalId)!;
  const to = hospitals.find((x) => x.id === t.toHospitalId)!;
  const doc = doctors.find((x) => x.id === t.doctorId);
  const free = wards.filter((w) => w.hospitalId === to.id && w.bedType === t.bedType).reduce((a, w) => a + w.free, 0);
  const seen = (i: number) => t.step >= i;

  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-[1fr_340px]">
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", t.closed ? "bg-slate-100 text-slate-500" : t.urgency === "Immediate" ? "bg-red-600 text-white" : t.urgency === "Urgent" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700")}>{t.closed ? "Closed" : t.urgency}</span>
              <span className="text-xs font-bold text-muted">{t.ref}</span>
              <span className="text-xs text-muted">· {new Date(t.createdAt).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}</span>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
              <Crest name={from.name} short={from.short} hue={from.hue} size={26} /> {from.name} <ArrowRight className="size-4" /> <Crest name={to.name} short={to.short} hue={to.hue} size={26} /> <span className="text-deep">{to.name}</span>
            </p>
            <p className="mt-1 text-2xl leading-tight font-bold tracking-tight">{t.problem}</p>
            {!t.closed && (
              <>
                <p className="mt-1 text-sm text-muted">Age {t.ageRange} · from {doc?.name} · {t.transport}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.needs.map((n) => <span key={n} className="rounded-full bg-teal-mist px-2.5 py-1 text-xs font-semibold text-teal-brand">{n}</span>)}
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold"><BedDouble className="size-3.5" /> {t.bedType} bed · {free} free</span>
                </div>
              </>
            )}

            {/* tracker */}
            <ol className="mt-5 grid grid-cols-6 gap-1.5">
              {TICKET_STEPS.slice(0, 6).map((s, i) => (
                <li key={s}>
                  <motion.div className={cn("h-1.5 rounded-full", i <= t.step ? "bg-teal-brand" : "bg-slate-200")} initial={false} animate={{ scaleX: 1 }} />
                  <p className={cn("mt-1.5 text-[11px] leading-tight font-semibold", i <= t.step ? "text-deep" : "text-slate-400")}>{s}</p>
                </li>
              ))}
            </ol>

            {!t.closed && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-muted">
                {["Specialist on call", "Retrieval team", "Ward nurses"].map((r, i) => (
                  <span key={r} className="inline-flex items-center gap-1.5">
                    <span className={cn("flex size-5 items-center justify-center rounded-full", seen(i === 0 ? 0 : i) ? "bg-emerald-500 text-white" : "bg-slate-100")}>{seen(i === 0 ? 0 : i) ? <Check className="size-3" strokeWidth={3} /> : <Eye className="size-3" />}</span>
                    {r}
                  </span>
                ))}
              </div>
            )}

            {t.declinedBy.length > 0 && <p className="mt-3 text-xs text-muted">Moved on from {t.declinedBy.map((d) => hospitals.find((x) => x.id === d)?.short).join(", ")} (no bed).</p>}

            {incoming && !t.closed && (
              <div className="mt-5 flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    advanceTicket(t.id);
                    toast(t.step + 1 === 2 ? `Bed confirmed. ${to.short} ${t.bedType.toLowerCase()} count updated` : t.step + 1 >= 6 ? "Closed. Clinical details deleted" : TICKET_STEPS[t.step + 1]);
                  }}
                  variant={t.step === 5 ? "dark" : "primary"}
                >
                  {t.step === 5 ? <Trash2 className="size-4" /> : <Check className="size-4" />} {NEXT_ACTION[t.step]}
                </Button>
                {t.step < 2 && (
                  <Button
                    variant="ghost"
                    className="ring-1 ring-line"
                    onClick={() => {
                      noBed(t.id);
                      toast("Passed on to the next hospital with a free bed", "info");
                    }}
                  >
                    <XCircle className="size-4" /> No bed available
                  </Button>
                )}
              </div>
            )}
            {t.closed && <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><ShieldCheck className="size-4" /> Clinical details deleted. Only the timeline is kept for reporting.</p>}
          </div>
          <div className="h-56 border-t border-line lg:h-auto lg:border-t-0 lg:border-l">
            <DoctorMap
              pins={[
                { id: from.id, lat: from.lat, lng: from.lng, label: from.name, kind: "hospital" },
                { id: to.id, lat: to.lat, lng: to.lng, label: to.name, kind: "hospital" },
              ]}
              lines={[[[from.lat, from.lng], [to.lat, to.lng]]]}
            />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
