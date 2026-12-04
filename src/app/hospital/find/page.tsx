"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, BookmarkCheck, CalendarDays, Check, Clock, MapPin, Plus, Send, SlidersHorizontal, Sparkles, UserRound, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DoctorDrawer } from "@/components/DoctorDrawer";
import { ScoreRing } from "@/components/ScoreRing";
import { ShiftForm } from "@/components/ShiftForm";
import { Sheet } from "@/components/Sheet";
import { Avatar, Button, Card, Empty, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { addDays } from "@/lib/data";
import { DEFAULT_WEIGHTS, fmtDate, scoreDoctor, type Weights } from "@/lib/logic";
import { useStore } from "@/lib/store";

const DoctorMap = dynamic(() => import("@/components/DoctorMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

export default function FindDoctor() {
  const { me, hospitals, doctors, documents, shifts, shortlist, requests, weights, setWeights, toggleShortlist, sendRequests } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const myShifts = shifts.filter((s) => s.hospitalId === h.id && s.status === "open");
  const [shiftId, setShiftId] = useState(myShifts[0]?.id ?? "");
  const shift = shifts.find((s) => s.id === shiftId) ?? myShifts[0];
  const [maxKm, setMaxKm] = useState(900);
  const [readyOnly, setReadyOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [profile, setProfile] = useState<string | null>(null);
  const [newShift, setNewShift] = useState(false);
  const [tune, setTune] = useState(false);

  const results = useMemo(() => {
    if (!shift) return [];
    return doctors
      .filter((d) => d.available)
      .map((d) => scoreDoctor(d, shift, h, documents, weights))
      .filter((r) => r.distance <= maxKm && (!readyOnly || r.ready))
      .sort((a, b) => (a.free === "busy" ? 1 : 0) - (b.free === "busy" ? 1 : 0) || b.score - a.score);
  }, [doctors, shift, h, documents, weights, maxKm, readyOnly]);

  const list = shortlist[shift?.id ?? ""] ?? [];
  const reqFor = (docId: string) => requests.find((r) => r.shiftId === shift?.id && r.doctorId === docId);

  const pins = [
    { id: h.id, lat: h.lat, lng: h.lng, label: h.name, kind: "hospital" as const },
    ...results.map((r) => ({ id: r.doctor.id, lat: r.doctor.lat, lng: r.doctor.lng, label: `${r.doctor.name} · ${r.score}`, initials: r.doctor.initials, hue: r.doctor.hue, photo: r.doctor.photo, score: r.score, kind: "doctor" as const, active: selected === r.doctor.id })),
  ];

  const sendTop3 = () => {
    const top = results.filter((r) => r.free !== "busy").slice(0, 3);
    sendRequests(shift!.id, top.map((r) => ({ doctorId: r.doctor.id, score: r.score, reason: r.reason })));
    toast(`Sent to your top ${top.length}. First to accept gets the shift`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Find a doctor</h1>
          <p className="text-muted lg:hidden">Available doctors near {h.short}, ranked for the shift, with the reason shown.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" className="bg-white ring-1 ring-line" onClick={() => setTune(true)}>
            <SlidersHorizontal className="size-4" /> Weights
          </Button>
          <Button onClick={() => setNewShift(true)} className="lg:hidden">
            <Plus className="size-4" /> New shift
          </Button>
        </div>
      </div>

      {!shift ? (
        <Card>
          <Empty icon={<CalendarDays className="size-6" />} title="No open shifts" text="Create a shift and Satchel ranks every available doctor for it." />
        </Card>
      ) : (
        <>
          {/* shift picker */}
          <div className="no-scroll -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
            {myShifts.map((s) => (
              <button key={s.id} onClick={() => setShiftId(s.id)} className={cn("min-w-60 shrink-0 cursor-pointer rounded-2xl border bg-white p-3.5 text-left transition", shift.id === s.id ? "border-teal-brand shadow-lift ring-4 ring-teal-brand/10" : "border-line shadow-soft hover:border-teal-brand/40")}>
                <div className="flex items-center justify-between">
                  <span className="font-bold">{s.specialty}</span>
                  {s.urgent && <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700"><Zap className="size-3" /> Urgent</span>}
                </div>
                <p className="mt-1 text-sm text-muted">{fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · {s.start} to {s.end} · ${s.rate}/h</p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-soft">
            <label className="flex items-center gap-3 text-sm font-semibold">
              Within <span className="w-16 text-teal-brand">{maxKm} km</span>
              <input type="range" min={100} max={900} step={50} value={maxKm} onChange={(e) => setMaxKm(Number(e.target.value))} className="w-40 accent-teal-700" />
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <Switch checked={readyOnly} onChange={setReadyOnly} label="Ready to start only" /> Ready to start only
            </label>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted">{results.length} doctors · {list.length} shortlisted</span>
              {shift.urgent && (
                <Button size="sm" variant="danger" onClick={sendTop3}>
                  <Zap className="size-4" /> Send to top 3
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="h-[420px] overflow-hidden rounded-card border border-line shadow-soft xl:sticky xl:top-24 xl:h-[calc(100dvh-260px)] xl:min-h-[520px]">
              <DoctorMap pins={pins} onSelect={(id) => id !== h.id && setSelected(id)} />
            </div>

            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {results.map((r, i) => {
                  const req = reqFor(r.doctor.id);
                  const on = list.includes(r.doctor.id);
                  const strip = [-3, -2, -1, 0, 1, 2, 3].map((o) => {
                    const dt = new Date(shift.date + "T12:00:00");
                    dt.setDate(dt.getDate() + o);
                    const k = addDays(0, dt);
                    return { k, o, v: r.doctor.availability[k] };
                  });
                  return (
                    <motion.div
                      layout
                      key={r.doctor.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onMouseEnter={() => setSelected(r.doctor.id)}
                      className={cn("rounded-card border bg-white p-4 shadow-soft transition", selected === r.doctor.id ? "border-teal-brand/50 shadow-lift" : "border-line", r.free === "busy" && "opacity-60")}
                    >
                      <div className="flex items-start gap-4">
                        <Avatar name={r.doctor.name} initials={r.doctor.initials} hue={r.doctor.hue} photo={r.doctor.photo} size={56} online={r.doctor.available} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[17px] font-bold tracking-tight">{r.doctor.name}</p>
                            {i === 0 && r.free !== "busy" && <span className="inline-flex items-center gap-1 rounded-full bg-teal-brand px-2 py-0.5 text-[11px] font-bold text-white"><Sparkles className="size-3" /> Best match</span>}
                          </div>
                          <p className="text-sm text-muted">{r.doctor.title} · {r.doctor.years} yrs</p>
                          <p className="mt-2 text-[14px] leading-snug"><span className="font-semibold text-teal-brand">Why: </span>{r.reason}</p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1"><MapPin className="size-3" /> {r.distance} km</span>
                            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1", r.ready ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>{r.ready ? <Check className="size-3" strokeWidth={3} /> : <Clock className="size-3" />} {r.ready ? "Ready to start" : r.reason.includes("renewal") ? "Renewal due" : "Paperwork needed"}</span>
                            <span className="ml-1 flex items-center gap-0.5" aria-label="Availability around the shift">
                              {strip.map((s) => (
                                <span key={s.k} title={s.k} className={cn("h-5 w-3 rounded-[4px]", s.v === "free" ? "bg-emerald-500" : s.v === "busy" ? "bg-slate-300" : "bg-slate-100", s.o === 0 && "outline-2 outline-offset-1 outline-deep")} />
                              ))}
                            </span>
                          </div>
                        </div>
                        <ScoreRing score={r.score} />
                      </div>
                      <div className="mt-3 flex items-center justify-end gap-2 border-t border-line pt-3">
                        <Button size="sm" variant="ghost" onClick={() => setProfile(r.doctor.id)}>
                          <UserRound className="size-4" /> Profile
                        </Button>
                        <Button size="sm" variant={on ? "soft" : "ghost"} className={on ? "" : "ring-1 ring-line"} onClick={() => toggleShortlist(shift.id, r.doctor.id)}>
                          {on ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />} {on ? "Shortlisted" : "Shortlist"}
                        </Button>
                        {req ? (
                          <span className={cn("rounded-full px-3 py-2 text-sm font-semibold capitalize", req.status === "accepted" ? "bg-emerald-50 text-emerald-700" : req.status === "declined" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700")}>{req.status === "pending" ? "Request sent" : req.status}</span>
                        ) : (
                          <Button
                            size="sm"
                            disabled={r.free === "busy"}
                            onClick={() => {
                              sendRequests(shift.id, [{ doctorId: r.doctor.id, score: r.score, reason: r.reason }]);
                              toast(`Request sent to ${r.doctor.name}`);
                            }}
                          >
                            <Send className="size-4" /> Request
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {results.length === 0 && (
                <Card>
                  <Empty icon={<UserRound className="size-6" />} title="No doctors match" text="Widen the distance or turn off Ready to start only." />
                </Card>
              )}
              <p className="px-1 text-xs text-muted">Only doctors who have switched on Available appear here. Their location is shared only while it&rsquo;s on. <Link href="/hospital/requests" className="font-semibold text-teal-brand">See your shortlist and requests</Link></p>
            </div>
          </div>
        </>
      )}

      <ShiftForm open={newShift} onClose={() => setNewShift(false)} onCreated={(id) => setShiftId(id)} />
      <DoctorDrawer doctorId={profile} onClose={() => setProfile(null)} shiftDate={shift?.date} />
      <WeightsDialog open={tune} onClose={() => setTune(false)} weights={weights} onChange={setWeights} />
    </div>
  );
}

function WeightsDialog({ open, onClose, weights, onChange }: { open: boolean; onClose: () => void; weights: Weights; onChange: (w: Weights) => void }) {
  const rows: [keyof Weights, string][] = [
    ["specialty", "Specialty match"],
    ["distance", "Distance"],
    ["availability", "Free that day"],
    ["credentials", "Credentials ready"],
    ["history", "Worked here before"],
    ["training", "Our training done"],
  ];
  return (
    <Sheet open={open} onClose={onClose} variant="dialog" title="What matters most">
      <p className="mb-4 text-sm text-muted">The match score is a weighted sum. Turn distance up for urgent shifts. Matching is plain maths, not AI, so it&rsquo;s explainable.</p>
      <div className="space-y-4">
        {rows.map(([k, l]) => (
          <label key={k} className="grid grid-cols-[150px_1fr_32px] items-center gap-3 text-sm font-semibold">
            {l}
            <input type="range" min={0} max={40} value={weights[k]} onChange={(e) => onChange({ ...weights, [k]: Number(e.target.value) })} className="accent-teal-700" />
            <span className="text-right text-teal-brand">{weights[k]}</span>
          </label>
        ))}
      </div>
      <Button variant="ghost" className="mt-5 w-full" onClick={() => onChange(DEFAULT_WEIGHTS)}>Reset to default</Button>
    </Sheet>
  );
}
