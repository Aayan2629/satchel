"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Activity, AlertTriangle, Ambulance, ArrowRight, BedDouble, Car, Check, Clock, Eye, HeartPulse, Pill, Plane, ShieldCheck, Trash2, Users, XCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { IsbarView } from "@/components/Isbar";
import { Button, Card, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { identifyLines } from "@/lib/handover";
import { km } from "@/lib/logic";
import { fmtMins } from "@/lib/patients";
import { useStore } from "@/lib/store";
import { TICKET_STEPS, type Hospital, type TransferTicket } from "@/lib/types";
import { AcceptPanel, AcceptedLine, ContactsCard, Tracker } from "@/components/TransferFlow";

import type { MapVehicle } from "@/components/DoctorMap";
import { roadRoute } from "@/lib/roadRoutes";

const DoctorMap = dynamic(() => import("@/components/DoctorMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

const isFlight = (t: TransferTicket) => t.mode === "Plane" || /aero|plane|air/i.test(t.transport);

const URGENCY_RANK: Record<TransferTicket["urgency"], number> = { Immediate: 0, Urgent: 1, "Semi-urgent": 2 };

const shortTime = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }) : "");

/* a point part way along a path, by distance, and the heading there */
function along(path: [number, number][], done: number) {
  const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], (p[1] - path[i][1]) * Math.cos((p[0] * Math.PI) / 180)));
  let left = seg.reduce((a, b) => a + b, 0) * done;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const f = seg[i] ? Math.min(1, left / seg[i]) : 0;
      const [a, b] = [path[i], path[i + 1]];
      const lat = a[0] + (b[0] - a[0]) * f;
      const lng = a[1] + (b[1] - a[1]) * f;
      const heading = (Math.atan2((b[1] - a[1]) * Math.cos((lat * Math.PI) / 180), b[0] - a[0]) * 180) / Math.PI;
      return { lat, lng, heading };
    }
    left -= seg[i];
  }
  return { lat: path[0][0], lng: path[0][1], heading: 0 };
}

/* Where the transport is, worked out from the time since its step; it never arrives until the
   ward marks the patient arrived. A retrieval plane flies out to collect the patient once
   transport is booked, then back with them. A road ambulance shows once the patient is on the
   way, driving the road route. */
function vehiclePosition(t: TransferTicket, from: Hospital, to: Hospital, road: ReturnType<typeof roadRoute>, now: number): MapVehicle | null {
  if (t.closed) return null;
  const flight = isFlight(t);
  if (flight ? t.step !== 3 && t.step !== 4 : t.step !== 4 || !road) return null;
  const since = t.timeline.find((e) => e.step === t.step)?.at;
  if (!since) return null;
  const tripMins = flight ? Math.max(15, Math.round((km(from, to) / 340) * 60)) : road!.mins;
  const done = Math.min(0.97, Math.max(0.03, (now - Date.parse(since)) / 60000 / tripMins));
  const left = Math.max(1, Math.round(tripMins * (1 - done)));
  if (!flight) return { kind: "ambulance", ...along(road!.path, done), label: `Ambulance on the way to ${to.short}, about ${fmtMins(left)} out` };
  const path: [number, number][] = t.step === 3 ? [[to.lat, to.lng], [from.lat, from.lng]] : [[from.lat, from.lng], [to.lat, to.lng]];
  const label = t.step === 3 ? `Retrieval plane flying to ${from.short}, about ${left} min out` : `Patient on board, landing at ${to.short} in about ${left} min`;
  return { kind: "plane", ...along(path, done), label };
}

const NEXT_ACTION = ["Accept transfer", "Confirm bed", "Transport booked", "Patient on the way", "Ward: patient arrived", "Close and delete details"];

export default function TransfersPage() {
  const { me, tickets, hospitals } = useStore();
  const [tab, setTab] = useState<"all" | "in" | "out">("all");
  const incoming = tickets.filter((t) => t.toHospitalId === me.hospitalId);
  const outgoing = tickets.filter((t) => t.fromHospitalId === me.hospitalId);
  const all = [...outgoing, ...incoming].sort(
    (a, b) => Number(a.closed) - Number(b.closed) || URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency],
  );
  const list = tab === "all" ? all : tab === "in" ? incoming : outgoing;
  const h = hospitals.find((x) => x.id === me.hospitalId)!;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Transfers</h1>
          <p className="text-muted lg:hidden">All-in-one vitals, medical assessment and critical health data shared across transferring, transport and inbound teams.</p>
        </div>
        <div className="flex rounded-full bg-slate-200/70 p-1 text-sm font-semibold">
          {(
            [
              ["all", `All (${all.filter((t) => !t.closed).length})`],
              ["in", `Incoming (${incoming.filter((t) => !t.closed).length})`],
              ["out", `Outgoing (${outgoing.filter((t) => !t.closed).length})`],
            ] as const
          ).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={cn("relative cursor-pointer rounded-full px-4 py-2", tab === k ? "text-night" : "text-muted")}>
              {tab === k && <motion.span layoutId="tr-seg" className="absolute inset-0 rounded-full bg-white shadow-sm" />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 && (
        <Card>
          <Empty
            icon={<Ambulance className="size-6" />}
            title={tab === "in" ? `No transfers coming to ${h.short}` : tab === "out" ? `No transfers out of ${h.short}` : `No active transfers for ${h.short}`}
            text={tab === "in" ? "When a rural hospital sends a transfer ticket your way it lands here, already de-identified." : "Clinicians start transfers from the mobile app, synced live across all three teams."}
          />
        </Card>
      )}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <TicketRow key={t.id} t={t} incoming={t.toHospitalId === me.hospitalId} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TicketRow({ t, incoming }: { t: TransferTicket; incoming: boolean }) {
  const { hospitals, doctors, wards, advanceTicket, noBed, teamReady, markArrived, ackTicket } = useStore();
  const from = hospitals.find((x) => x.id === t.fromHospitalId)!;
  const to = hospitals.find((x) => x.id === t.toHospitalId)!;
  const doc = doctors.find((x) => x.id === t.doctorId);
  const free = wards.filter((w) => w.hospitalId === to.id && w.bedType === t.bedType).reduce((a, w) => a + w.free, 0);
  const seen = (i: number) => t.step >= i;
  const [now, setNow] = useState<number | null>(null);
  const inFlight = !t.closed && (t.step === 3 || t.step === 4);
  useEffect(() => {
    if (!inFlight) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(id);
  }, [inFlight, t.step]);
  const road = isFlight(t) ? null : roadRoute(from.id, to.id);
  const vehicle = now ? vehiclePosition(t, from, to, road, now) : null;
  const readyCount = t.team ? t.team.filter((m) => m.ready).length : 0;

  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-[1fr_340px]">
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", t.closed ? "bg-slate-100 text-slate-500" : t.urgency === "Immediate" ? "bg-bad text-white" : t.urgency === "Urgent" ? "bg-bad-fill text-bad" : "bg-warn-fill text-warn")}>
                {t.closed ? "Closed" : t.urgency}
              </span>
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", incoming ? "bg-lavender-mist text-violet-ink" : "bg-night text-white")}>
                {incoming ? "Incoming" : "Outgoing"}
              </span>
              <span className="text-xs font-bold text-muted">{t.ref}</span>
              <span className="text-xs text-muted">· {shortTime(t.createdAt)}</span>
              {!t.closed && t.redactions.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ok-fill px-2.5 py-0.5 text-[11px] font-semibold text-ok">
                  <ShieldCheck className="size-3" /> De-identified ({t.redactions.length} identifiers kept local)
                </span>
              )}
            </div>

            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
              <Crest name={from.name} short={from.short} hue={from.hue} size={26} /> {from.name} <ArrowRight className="size-4" /> <Crest name={to.name} short={to.short} hue={to.hue} size={26} /> <span className="text-night">{to.name}</span>
            </p>
            <p className="mt-1 text-2xl leading-tight font-bold tracking-tight">{t.problem}</p>

            {!t.closed && (
              <>
                <p className="mt-1 text-sm text-muted">{t.patientLabel ?? `Age ${t.ageRange}`} · referring clinician: {doc?.name} · {t.transport}</p>
                <AcceptedLine t={t} to={to} />

                {/* all-in-one 3-team live overview */}
                <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-line">
                    <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Transferring hospital</p>
                    <p className="mt-1 text-sm font-bold">{from.short}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t.approvedBy ? `ISBAR signed by ${t.approvedBy} · ${shortTime(t.approvedAt)}` : "Handover drafted"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-line">
                    <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Transport team</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                      {isFlight(t) ? <Plane className="size-3.5 text-violet-ink" /> : <Car className="size-3.5 text-violet-ink" />}
                      {isFlight(t) ? "Aeromedical" : "Road ambulance"}
                      {t.etaMins !== undefined && ` · ${fmtMins(t.etaMins)}`}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t.handover?.sending && t.handover?.retrieval
                        ? `Bedside handover signed · ${t.windowMins ? `${fmtMins(t.windowMins)} window` : "En route"}`
                        : t.windowMins
                          ? `${fmtMins(t.windowMins)} clinical window`
                          : "Awaiting dispatch"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-line">
                    <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Inbound hospital</p>
                    <p className="mt-1 text-sm font-bold">{to.short} · {t.bedType}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t.accepted
                        ? `${t.team ? `${readyCount} of ${t.team.length} team ready · ` : ""}${free} ${t.bedType.toLowerCase()} bed${free === 1 ? "" : "s"} free`
                        : `Awaiting ICU acceptance · ${free} free`}
                    </p>
                  </div>
                </div>

                {/* patient vitals */}
                {t.vitals && (
                  <div className="mt-4 rounded-2xl bg-white/80 p-4 ring-1 ring-line">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted uppercase">
                        <HeartPulse className="size-4 text-bad" /> Patient vitals
                      </p>
                      {t.obsAt && <span className="text-xs font-semibold text-muted">Latest obs at {t.obsAt}</span>}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {t.vitals.map((v) => (
                        <div key={v.label} className={cn("rounded-xl px-3 py-2 text-center ring-1", v.flag ? "bg-bad-fill/60 ring-bad/20" : "bg-slate-50 ring-line")}>
                          <p className="text-[11px] font-semibold text-muted">{v.label}</p>
                          <p className={cn("mt-0.5 text-base font-bold", v.flag ? "text-bad" : "text-night")}>{v.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* critical health data: reason, clinical findings, treatments/meds, allergies */}
                {(t.reason || t.findings || t.meds || t.allergies) && (
                  <div className="mt-4 rounded-2xl bg-white/80 p-4 ring-1 ring-line">
                    <p className="text-xs font-bold tracking-wide text-muted uppercase">Critical health data</p>
                    {t.reason && (
                      <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-bad-fill px-3 py-2 text-sm font-semibold text-bad ring-1 ring-bad/20">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                        <span>{t.reason}</span>
                      </p>
                    )}
                    {t.findings && t.findings.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-muted">Key clinical findings</p>
                        <ul className="mt-1.5 space-y-1.5 text-sm">
                          {t.findings.map((f) => (
                            <li key={f} className="flex items-start gap-2">
                              <Activity className="mt-0.5 size-4 shrink-0 text-violet-ink" /> {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {t.meds && t.meds.length > 0 && (
                      <div className="mt-3 border-t border-line pt-3">
                        <p className="text-xs font-semibold text-muted">Treatments &amp; medications given</p>
                        <ul className="mt-1.5 space-y-1.5 text-sm">
                          {t.meds.map((m) => (
                            <li key={m} className="flex items-start gap-2">
                              <Pill className="mt-0.5 size-4 shrink-0 text-violet-ink" /> {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {t.allergies && (
                      <p className="mt-3 border-t border-line pt-2.5 text-sm">
                        <span className="font-semibold text-muted">Allergies:</span> <span className="font-semibold">{t.allergies}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* medical assessment (ISBAR) — before acceptance the incoming side reads it in the acceptance panel */}
                {t.isbar && !(incoming && t.step === 0) && (
                  <div className="mt-4 rounded-2xl bg-white/80 p-4 ring-1 ring-line">
                    <p className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
                      Medical assessment (ISBAR)
                      {t.approvedBy && t.approvedAt && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-ok-fill px-2.5 py-1 text-xs text-ok">
                          <ShieldCheck className="size-3.5" /> Approved by {t.approvedBy} at {shortTime(t.approvedAt)}
                        </span>
                      )}
                    </p>
                    <IsbarView isbar={t.isbar} identify={identifyLines({ from, to, doctor: doc, ref: t.ref, urgency: t.urgency })} />
                  </div>
                )}

                {t.etaMins !== undefined && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-night px-3.5 py-1.5 text-sm font-semibold text-white">
                    {t.mode === "Plane" ? <Plane className="size-4" /> : <Car className="size-4" />} Arrives in about {fmtMins(t.etaMins)} by {t.mode === "Plane" ? "plane" : "road"}
                    {t.windowMins && <span className="flex items-center gap-1 text-white/70"><Clock className="size-3.5" /> {fmtMins(t.windowMins)} window</span>}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.needs.map((n) => <span key={n} className="rounded-full bg-lavender-mist px-2.5 py-1 text-xs font-semibold text-violet-ink">{n}</span>)}
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold"><BedDouble className="size-3.5" /> {t.bedType} bed · {free} free at {to.short}</span>
                </div>
              </>
            )}

            {/* receiving team readiness: interactive for inbound hospital, live synced readout for transferring hospital */}
            {t.team && !t.closed && (
              <div className="mt-4 rounded-2xl bg-lavender-mist/60 p-4 ring-1 ring-violet/15">
                <p className="flex items-center justify-between text-sm font-bold">
                  <span className="flex items-center gap-1.5">
                    <Users className="size-4 text-violet-ink" />
                    {incoming ? "Get the team ready" : `${to.short} receiving team (live)`}
                  </span>
                  <span className={readyCount === t.team.length ? "text-ok" : "text-muted"}>{readyCount} of {t.team.length} ready</span>
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {t.team.map((m, i) =>
                    incoming ? (
                      <button
                        key={m.role}
                        type="button"
                        onClick={() => teamReady(t.id, i)}
                        className={cn("flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold ring-1 transition", m.ready ? "bg-ok text-white ring-ok" : "bg-white ring-line hover:ring-violet/40")}
                      >
                        <span className={cn("flex size-5 items-center justify-center rounded-md", m.ready ? "bg-white/25" : "ring-1 ring-slate-300")}>{m.ready && <Check className="size-3.5" strokeWidth={3} />}</span>
                        {m.role}
                        <span className="ml-auto text-[11px] font-medium opacity-80">{m.ready ? "Ready" : "Paged"}</span>
                      </button>
                    ) : (
                      <div key={m.role} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ring-1", m.ready ? "bg-ok-fill text-ok ring-ok/20" : "bg-white text-muted ring-line")}>
                        <span className={cn("flex size-5 items-center justify-center rounded-md", m.ready ? "bg-ok text-white" : "ring-1 ring-slate-300")}>{m.ready && <Check className="size-3.5" strokeWidth={3} />}</span>
                        {m.role}
                        <span className="ml-auto text-[11px] font-medium">{m.ready ? "Ready" : "Standby"}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* auditable timeline shared across all three teams */}
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold tracking-wide text-muted uppercase">Auditable transfer timeline</p>
              <Tracker t={t} />
            </div>
            {!t.closed && <ContactsCard to={to} className="mt-4" />}

            {!t.closed && !t.team && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-muted">
                {["Specialist on call", "Retrieval team", "Ward nurses"].map((r, i) => (
                  <span key={r} className="inline-flex items-center gap-1.5">
                    <span className={cn("flex size-5 items-center justify-center rounded-full", seen(i === 0 ? 0 : i) ? "bg-ok text-white" : "bg-slate-100")}>{seen(i === 0 ? 0 : i) ? <Check className="size-3" strokeWidth={3} /> : <Eye className="size-3" />}</span>
                    {r}
                  </span>
                ))}
              </div>
            )}

            {t.declinedBy.length > 0 && <p className="mt-3 text-xs text-muted">Moved on from {t.declinedBy.map((d) => hospitals.find((x) => x.id === d)?.short).join(", ")} (no bed).</p>}

            {incoming && !t.closed && t.step === 0 && <AcceptPanel t={t} from={from} to={to} doctor={doc} />}
            {incoming && !t.closed && (t.done?.bedManager || t.accepted) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  [
                    ["bedManager", "Bed manager", !!t.done?.bedManager],
                    ["ward", "Ward nurse in charge", !!t.accepted],
                  ] as const
                ).filter(([, , shown]) => shown).map(([k, label]) =>
                  t.ack?.[k] ? (
                    <span key={k} className="inline-flex items-center gap-1.5 rounded-full bg-ok-fill px-3 py-1.5 text-xs font-semibold text-ok"><Check className="size-3.5" /> {label}: seen ({t.ack[k]!.by})</span>
                  ) : (
                    <button key={k} type="button" onClick={() => { ackTicket(t.id, k, `${to.short} ${label.toLowerCase()}`); toast(`${label} acknowledged`); }} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-line hover:ring-violet/40">
                      <Eye className="size-3.5" /> {label}: acknowledge
                    </button>
                  ),
                )}
              </div>
            )}
            {incoming && !t.closed && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {t.step === 3 ? (
                  <p className="text-sm font-semibold text-muted">Waiting for the bedside handover. Both teams sign at {from.short}, then the patient is on the way.</p>
                ) : t.step > 0 && (
                  <Button
                    onClick={() => {
                      if (t.step === 4) markArrived(t.id, `${to.short} ward nurse in charge`);
                      else advanceTicket(t.id);
                      toast(t.step + 1 === 2 ? `Bed confirmed. ${to.short} ${t.bedType.toLowerCase()} count updated` : t.step + 1 >= 6 ? "Closed. Clinical details deleted" : TICKET_STEPS[t.step + 1]);
                    }}
                    variant={t.step === 5 ? "dark" : "primary"}
                  >
                    {t.step === 5 ? <Trash2 className="size-4" /> : <Check className="size-4" />} {NEXT_ACTION[t.step]}
                  </Button>
                )}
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
            {t.closed && <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-ok"><ShieldCheck className="size-4" /> Clinical details deleted. Only the timeline is kept for reporting.</p>}
          </div>
          <div className="h-56 border-t border-line lg:h-auto lg:border-t-0 lg:border-l">
            <DoctorMap
              pins={[
                { id: from.id, lat: from.lat, lng: from.lng, label: from.name, kind: "hospital" },
                { id: to.id, lat: to.lat, lng: to.lng, label: to.name, kind: "hospital" },
              ]}
              lines={[road ? road.path : [[from.lat, from.lng], [to.lat, to.lng]]]}
              vehicle={vehicle}
            />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
