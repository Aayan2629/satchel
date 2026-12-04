"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Network, Play, Send, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ScoreRing } from "@/components/ScoreRing";
import { Avatar, Button, Card, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { fmtDate, galeShapley } from "@/lib/logic";
import { useStore } from "@/lib/store";

const DoctorMap = dynamic(() => import("@/components/DoctorMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

export default function MatchPage() {
  const { shifts, doctors, hospitals, documents, sendRequests, requests } = useStore();
  const open = shifts.filter((s) => s.status === "open" && !requests.some((r) => r.shiftId === s.id && r.status === "pending"));
  const [result, setResult] = useState<ReturnType<typeof galeShapley> | null>(null);
  const [running, setRunning] = useState(false);
  const [shown, setShown] = useState(0);
  const H = (id: string) => hospitals.find((h) => h.id === id)!;

  async function run() {
    setRunning(true);
    setShown(0);
    const r = galeShapley(open, doctors, hospitals, documents);
    setResult(r);
    for (let i = 1; i <= r.log.length; i++) {
      await new Promise((res) => setTimeout(res, 140));
      setShown(i);
    }
    setRunning(false);
  }

  const pins = result
    ? [
        ...[...new Set(result.pairs.map((p) => p.shift.hospitalId))].map((id) => ({ id, lat: H(id).lat, lng: H(id).lng, label: H(id).name, kind: "hospital" as const })),
        ...result.pairs.map((p) => ({ id: p.doctor.id, lat: p.doctor.lat, lng: p.doctor.lng, label: p.doctor.name, initials: p.doctor.initials, hue: p.doctor.hue, photo: p.doctor.photo, score: p.score, kind: "doctor" as const })),
      ]
    : open.map((s) => ({ id: s.id, lat: H(s.hospitalId).lat, lng: H(s.hospitalId).lng, label: `${H(s.hospitalId).name}: ${s.specialty}`, kind: "hospital" as const }));
  const lines = result && !running ? result.pairs.map((p) => [[p.doctor.lat, p.doctor.lng], [H(p.shift.hospitalId).lat, H(p.shift.hospitalId).lng]] as [number, number][]) : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Match the week</h1>
          <p className="max-w-2xl text-muted lg:hidden">Fill every open shift across the district at once with the Gale-Shapley stable matching algorithm, the economics behind the US medical residency match.</p>
        </div>
        <Button size="lg" onClick={run} disabled={running || open.length === 0}>
          <Play className="size-4 fill-white" /> {result ? "Run again" : "Run matching"}
        </Button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[13px] font-semibold tracking-wide text-muted uppercase">Open shifts ({open.length})</p>
            {open.length === 0 && <Empty icon={<Network className="size-6" />} title="Nothing to match" text="Every shift is filled or already has requests out." />}
            <div className="mt-3 space-y-2">
              {open.map((s) => {
                const pair = result?.pairs.find((p) => p.shift.id === s.id);
                const show = pair && !running;
                return (
                  <motion.div layout key={s.id} className={cn("flex items-center gap-3 rounded-2xl border p-3 transition", show ? "border-teal-brand/40 bg-teal-mist/50" : "border-line")}>
                    <Crest name={H(s.hospitalId).name} short={H(s.hospitalId).short} hue={H(s.hospitalId).hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{H(s.hospitalId).name}</p>
                      <p className="text-sm text-muted">{s.specialty} · {fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · ${s.rate}/h</p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-slate-300" />
                    <AnimatePresence mode="wait">
                      {show ? (
                        <motion.div key="p" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex w-56 items-center gap-2">
                          <Avatar name={pair.doctor.name} initials={pair.doctor.initials} hue={pair.doctor.hue} photo={pair.doctor.photo} size={36} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{pair.doctor.name}</p>
                            <p className="truncate text-xs text-muted">{pair.reason}</p>
                          </div>
                          <ScoreRing score={pair.score} size={38} />
                        </motion.div>
                      ) : (
                        <motion.span key="e" className="w-56 text-right text-sm text-muted">{result && !running ? "No stable match" : running ? "Matching…" : "Not matched yet"}</motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
            {result && !running && result.pairs.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-teal-brand" /> <span><span className="font-semibold">Stable:</span> no hospital and doctor would both rather swap. {result.proposals} proposals.</span></p>
                <Button
                  onClick={() => {
                    result.pairs.forEach((p) => sendRequests(p.shift.id, [{ doctorId: p.doctor.id, score: p.score, reason: p.reason }]));
                    toast(`Sent ${result.pairs.length} shift requests`);
                    setResult(null);
                  }}
                >
                  <Send className="size-4" /> Send all {result.pairs.length} requests
                </Button>
              </div>
            )}
          </Card>
          <Card className="p-5">
            <p className="text-[13px] font-semibold tracking-wide text-muted uppercase">How it works</p>
            <ol className="mt-3 space-y-2 text-sm text-deep/80">
              <li><span className="font-semibold text-deep">1.</span> Each shift ranks available doctors by match score (specialty, distance, availability, credentials).</li>
              <li><span className="font-semibold text-deep">2.</span> Each doctor ranks shifts by pay, travel and hospitals they know, and skips any under their minimum rate.</li>
              <li><span className="font-semibold text-deep">3.</span> Shifts propose in turn. A doctor holds their best offer so far and can swap up. Nobody is locked in until the end.</li>
            </ol>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="h-80 overflow-hidden rounded-card border border-line shadow-soft">
            <DoctorMap pins={pins} lines={lines} />
          </div>
          <Card className="p-5">
            <p className="text-[13px] font-semibold tracking-wide text-muted uppercase">Live proposals</p>
            <div className="thin-scroll mt-3 max-h-72 space-y-1.5 overflow-y-auto font-mono text-[12.5px]">
              {!result && <p className="font-sans text-sm text-muted">Run matching to watch the proposals happen.</p>}
              {result?.log.slice(0, shown).map((l, i) => (
                <motion.p key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className={cn("rounded-lg px-2 py-1", l.includes("held") ? "bg-emerald-50 text-emerald-800" : l.includes("swaps") ? "bg-teal-mist text-teal-brand" : "bg-slate-50 text-slate-500")}>
                  {l}
                </motion.p>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
