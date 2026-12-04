"use client";

import { motion } from "framer-motion";
import { Bookmark, CalendarDays, Check, Clock, Plus, Send, X, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ScoreRing } from "@/components/ScoreRing";
import { ShiftForm } from "@/components/ShiftForm";
import { Avatar, Button, Card, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { fmtDate, scoreDoctor } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function RequestsPage() {
  const { me, hospitals, doctors, documents, shifts, shortlist, requests, checklists, weights, sendRequests, toggleShortlist } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const mine = shifts.filter((s) => s.hospitalId === h.id).sort((a, b) => (a.status === b.status ? a.date.localeCompare(b.date) : a.status === "open" ? -1 : 1));
  const [newShift, setNewShift] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Shifts and requests</h1>
          <p className="text-muted lg:hidden">Your shortlist for each shift, and who has said yes.</p>
        </div>
        <Button onClick={() => setNewShift(true)}><Plus className="size-4" /> New shift</Button>
      </div>

      {mine.length === 0 && (
        <Card><Empty icon={<CalendarDays className="size-6" />} title="No shifts yet" text="Create a shift to start finding doctors." /></Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {mine.map((s) => {
          const list = shortlist[s.id] ?? [];
          const reqs = requests.filter((r) => r.shiftId === s.id);
          const people = [...new Set([...list, ...reqs.map((r) => r.doctorId)])].map((id) => doctors.find((d) => d.id === id)!).filter(Boolean);
          const assigned = doctors.find((d) => d.id === s.doctorId);
          const chk = assigned && checklists.find((c) => c.doctorId === assigned.id && c.hospitalId === h.id);
          const unsent = list.filter((id) => !reqs.some((r) => r.doctorId === id));
          return (
            <motion.div layout key={s.id}>
              <Card className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-lg font-bold tracking-tight">
                      {s.specialty}
                      {s.urgent && <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700"><Zap className="size-3" /> Urgent</span>}
                    </p>
                    <p className="text-sm text-muted">{fmtDate(s.date, { weekday: "long", day: "numeric", month: "long" })} · {s.start} to {s.end} · ${s.rate}/h</p>
                    <p className="mt-1.5 text-sm">{s.reason}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-bold", s.status === "filled" ? "bg-emerald-50 text-emerald-700" : "bg-teal-mist text-teal-brand")}>{s.status === "filled" ? "Filled" : "Open"}</span>
                </div>

                {assigned && (
                  <div className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                    <Avatar name={assigned.name} initials={assigned.initials} hue={assigned.hue} photo={assigned.photo} size={40} />
                    <div className="flex-1">
                      <p className="font-semibold">{assigned.name} accepted</p>
                      <p className="text-xs text-emerald-800">{chk?.approved ? "Approved, ready to start" : chk?.submitted ? "Pack submitted, waiting for your review" : "Finishing their checklist"}</p>
                    </div>
                    <Link href="/hospital/onboarding"><Button size="sm" variant="soft">Onboarding</Button></Link>
                  </div>
                )}

                {s.status === "open" && (
                  <>
                    <p className="mt-5 mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">Pipeline</p>
                    {people.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted">
                        No one shortlisted yet. <Link href="/hospital/find" className="font-semibold text-teal-brand">Find a doctor</Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {people.map((d) => {
                          const r = reqs.find((x) => x.doctorId === d.id);
                          const m = scoreDoctor(d, s, h, documents, weights);
                          return (
                            <div key={d.id} className="flex items-center gap-3 rounded-2xl border border-line p-2.5 pr-3">
                              <Avatar name={d.name} initials={d.initials} hue={d.hue} photo={d.photo} size={40} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{d.name}</p>
                                <p className="truncate text-xs text-muted">{m.reason}</p>
                              </div>
                              <ScoreRing score={m.score} size={40} />
                              {r ? (
                                <span className={cn("inline-flex w-28 items-center justify-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", r.status === "accepted" ? "bg-emerald-50 text-emerald-700" : r.status === "pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500")}>
                                  {r.status === "accepted" ? <Check className="size-3" /> : r.status === "pending" ? <Clock className="size-3" /> : <X className="size-3" />}
                                  {r.status === "pending" ? "Waiting" : r.status}
                                </span>
                              ) : (
                                <button onClick={() => toggleShortlist(s.id, d.id)} className="inline-flex w-28 cursor-pointer items-center justify-center gap-1 rounded-full bg-teal-mist px-2.5 py-1 text-xs font-bold text-teal-brand" aria-label="Remove from shortlist">
                                  <Bookmark className="size-3" /> Shortlisted
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap justify-end gap-2">
                      {unsent.length > 0 && (
                        <Button
                          size="sm"
                          onClick={() => {
                            const picks = (s.urgent ? unsent.slice(0, 3) : unsent).map((id) => {
                              const m = scoreDoctor(doctors.find((d) => d.id === id)!, s, h, documents, weights);
                              return { doctorId: id, score: m.score, reason: m.reason };
                            });
                            sendRequests(s.id, picks);
                            toast(`Request sent to ${picks.length} doctor${picks.length > 1 ? "s" : ""}`);
                          }}
                        >
                          <Send className="size-4" /> {s.urgent ? `Send to top ${Math.min(3, unsent.length)} at once` : `Send to ${unsent.length} shortlisted`}
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
      <ShiftForm open={newShift} onClose={() => setNewShift(false)} />
    </div>
  );
}
