"use client";

import { motion } from "framer-motion";
import { Activity, AlertTriangle, Ambulance, BedDouble, Car, Check, ChevronLeft, ChevronRight, Clock, FileText, Loader2, Mic, Pill, Plane, ShieldCheck, Sparkles, Square, Users, Wand2, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { IsbarReview } from "@/components/Isbar";
import { FollowUpCalls } from "@/components/FollowUpCall";
import { AcceptedLine, BedsideHandover, ContactsCard, EscalationNudge, FlowChecklist, Tracker } from "@/components/TransferFlow";
import { currentStage } from "@/lib/flow";
import { Button, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DEMO_TRANSCRIPT, type StructuredTicket } from "@/lib/ai-mock";
import { ISBAR, ageRange, fillGap, identifyLines, redactionKinds, type RecordForHandover } from "@/lib/handover";
import { km, transferTargets } from "@/lib/logic";
import { PATIENTS, fmtMins, planTransfer, type Patient } from "@/lib/patients";
import { newRef, useStore } from "@/lib/store";
import { type HandoverGap, type Hospital, type Isbar, type TransferTicket } from "@/lib/types";

type Draft = { ticket: StructuredTicket; isbar: Isbar; gaps: HandoverGap[] };
type IsbarKey = (typeof ISBAR)[number]["key"];

// only the de-identified parts of the record leave the hospital
const recordOf = (p: Patient): RecordForHandover => ({
  ageRange: ageRange(p.age), sex: p.sex, condition: p.condition, summary: p.summary, vitals: p.vitals.map(({ label, value }) => ({ label, value })),
  obsAt: p.obsAt, findings: p.findings, meds: p.meds, allergies: p.allergies, weightKg: p.weightKg, reason: p.reason, needService: p.needService, child: p.age < 16,
});

type SR = { start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; continuous: boolean; interimResults: boolean; lang: string };

export default function TransferPage() {
  const { me, doctors, hospitals, wards, tickets, checklists, createTicket } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const myHospitals = hospitals.filter((h) => PATIENTS.some((p) => p.hospitalId === h.id) || doctor.workedAt.includes(h.id) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === h.id));
  const [fromId, setFromId] = useState(myHospitals.find((h) => h.id === "bourke")?.id ?? myHospitals[0]?.id ?? "bourke");
  const [stage, setStage] = useState<"list" | "patient" | "note" | "thinking" | "review">("list");
  // opened from a hospital's page: start at that hospital
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    if (from && myHospitals.some((h) => h.id === from)) setFromId(from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [pickId, setPickId] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [answered, setAnswered] = useState<Record<string, true>>({});
  const [seen, setSeen] = useState<Set<IsbarKey>>(new Set());
  const [ref, setRef] = useState("");
  const [toId, setToId] = useState<string>("");
  const rec = useRef<SR | null>(null);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);
  const mine = tickets.filter((t) => t.doctorId === doctor.id);
  const from = hospitals.find((h) => h.id === fromId)!;

  useEffect(() => () => { if (typing.current) clearInterval(typing.current); }, []);

  function startMic() {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) {
      toast("Voice not supported in this browser. Playing the demo handover", "info");
      demoType();
      return;
    }
    const r = new Ctor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-AU";
    r.onresult = (e) => setText(Array.from(e.results).map((x) => x[0].transcript).join(" "));
    r.onend = () => setListening(false);
    rec.current = r;
    r.start();
    setListening(true);
  }

  function demoType() {
    if (typing.current) clearInterval(typing.current);
    setText("");
    setListening(true);
    let i = 0;
    typing.current = setInterval(() => {
      i += 3;
      setText(DEMO_TRANSCRIPT.slice(0, i));
      if (i >= DEMO_TRANSCRIPT.length) {
        clearInterval(typing.current!);
        setListening(false);
      }
    }, 22);
  }

  async function draftHandover() {
    rec.current?.stop();
    setListening(false);
    setStage("thinking");
    const started = Date.now();
    const base: StructuredTicket | undefined =
      patient && plan
        ? { urgency: patient.urgency, ageRange: ageRange(patient.age), problem: patient.condition, needs: [patient.needService], bedType: patient.bedType, transport: plan.mode === "Plane" ? "Aeromedical retrieval" : "Road ambulance", redactions: ["Name", "MRN", "Date of birth", "Address"] }
        : undefined;
    const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "handover", record: patient ? recordOf(patient) : null, note: text, base }) });
    const out: Draft = await res.json();
    await new Promise((r) => setTimeout(r, Math.max(0, 1400 - (Date.now() - started))));
    setDraft(out);
    setAnswered({});
    setSeen(new Set());
    setRef(newRef(from));
    if (!patient) setToId(destinations(out.ticket.bedType)[0]?.h.id ?? "");
    setStage("review");
  }

  function approve() {
    if (!draft) return;
    const t = draft.ticket;
    const to = toId || from.referralId || "dubbo";
    createTicket({
      fromHospitalId: fromId, toHospitalId: to, doctorId: doctor.id, urgency: t.urgency, ageRange: t.ageRange, problem: t.problem, needs: t.needs, bedType: t.bedType, transport: t.transport, redactions: redactionKinds(t.redactions),
      ref, isbar: draft.isbar, approvedBy: doctor.name, approvedAt: new Date().toISOString(),
      ...(patient && plan
        ? { patientId: patient.id, patientLabel: `${ageRange(patient.age)} ${patient.sex} · ${patient.bed}`, reason: patient.reason, vitals: patient.vitals, obsAt: patient.obsAt, findings: patient.findings, meds: patient.meds, allergies: patient.allergies, team: patient.team.map((role) => ({ role, ready: false })), mode: plan.mode, etaMins: plan.eta, windowMins: patient.windowMins }
        : {}),
    });
    toast(`Approved and sent to ${hospitals.find((h) => h.id === to)?.short}. Everyone has the same handover`);
    setPatient(null);
    setPlan(null);
    setDraft(null);
    setStage("list");
  }

  function destinations(bedType: TransferTicket["bedType"]) {
    return transferTargets(from, hospitals)
      .map((h) => ({ h, free: wards.filter((w) => w.hospitalId === h.id && w.bedType === bedType).reduce((a, w) => a + w.free, 0), dist: km(from, h) }))
      .filter((x) => x.free > 0);
  }

  return (
    <div className={stage === "list" ? "min-w-0" : "mx-auto w-full max-w-3xl"}>
      {stage === "list" && (
        <>
          <div className="px-1">
            <h1 className="text-[30px] font-bold tracking-tightest">Transfers</h1>
            <p className="text-sm text-muted">Select a patient to review their transfer.</p>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {myHospitals.map((h) => (
              <button key={h.id} onClick={() => setFromId(h.id)} className={cn("flex shrink-0 cursor-pointer items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold ring-1 transition", h.id === fromId ? "bg-night text-white ring-night" : "bg-white ring-line")}>
                <Crest name={h.name} short={h.short} hue={h.hue} size={24} /> {h.short}
              </button>
            ))}
          </div>

          <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <div className="lg p-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 pt-2 pb-1">
                  <p className="text-[13px] font-bold tracking-wide text-muted uppercase">Patients at {from.short} now</p>
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ok"><span className="size-1.5 animate-pulse rounded-full bg-ok" /> Live from {from.short}&rsquo;s system</span>
                </div>
                {PATIENTS.filter((p) => p.hospitalId === fromId).length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No patients flagged for transfer here.</p>}
                {PATIENTS.filter((p) => p.hospitalId === fromId).map((p) => {
                  const sent = tickets.find((t) => t.patientId === p.id && !t.closed);
                  return (
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      key={p.id}
                      onClick={() => { setPatient(p); setPickId(""); setStage("patient"); }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-[22px] p-3 text-left transition hover:bg-slate-50"
                    >
                      <span className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl text-[11px] leading-tight font-bold", p.urgency === "Immediate" ? "bg-bad-fill text-bad" : p.urgency === "Urgent" ? "bg-warn-fill text-warn" : "bg-slate-100 text-slate-600")}>
                        <span className="text-[15px]">{p.initials}</span>{p.age}{p.sex}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{p.condition}</span>
                        <span className="block truncate text-[13px] text-muted">{p.bed} · since {p.arrived}</span>
                        <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", sent ? "bg-lavender-mist text-violet-ink" : "bg-bad-fill text-bad")}>
                          {sent ? <><Check className="size-3" strokeWidth={3} /> Transfer: {currentStage(sent).toLowerCase()}</> : <><Wrench className="size-3" /> Needs {p.needService.toLowerCase()}</>}
                        </span>
                      </span>
                      <ChevronRight className="size-5 text-slate-300" />
                    </motion.button>
                  );
                })}
              </div>
              <button onClick={() => { setPatient(null); setPlan(null); setText(""); setStage("note"); }} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 py-2 text-[13px] font-semibold text-violet-ink">
                <Mic className="size-4" /> Patient not listed? Say the handover instead
              </button>
            </div>

            <section className="min-w-0">
              <h2 className="mb-2 px-1 text-lg font-bold">Your transfers</h2>
              <div className="space-y-3 pb-6">
                {mine.length === 0 && (
                  <div className="lg mt-2">
                    <Empty icon={<Ambulance className="size-6" />} title="No transfers yet" text="Tap a patient above. One tap replaces 5 to 8 phone calls." />
                  </div>
                )}
                {mine.map((t) => (
                  <TicketCard key={t.id} t={t} />
                ))}
              </div>
            </section>
          </div>

        </>
      )}

      {stage === "patient" && patient && (
        <PatientPlan
          p={patient}
          fromId={fromId}
          pickId={pickId}
          setPickId={setPickId}
          onBack={() => setStage("list")}
          onNext={(pl) => {
            setPlan(pl);
            setToId(pl.h.id);
            setText("");
            setStage("note");
          }}
        />
      )}

      {stage !== "list" && stage !== "patient" && (
        <button
          onClick={() => {
            rec.current?.stop();
            setListening(false);
            setStage(stage === "review" ? "note" : patient ? "patient" : "list");
          }}
          className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-violet-ink"
        >
          <ChevronLeft className="size-5" /> {stage === "review" ? "Notes" : patient ? patient.condition : "Transfers"}
        </button>
      )}

      {stage === "note" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
          <h1 className="text-[28px] font-bold tracking-tightest">{patient ? "Add your notes" : "Transfer a patient"}</h1>
          {patient ? (
            <>
              <p className="text-sm text-muted">The record is already in. Say or type anything it doesn&rsquo;t have.</p>
              <RecordCard p={patient} from={from.short} />
            </>
          ) : (
            <label className="mt-3 block">
              <span className="text-xs font-semibold text-muted">Sending from</span>
              <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 font-medium">
                {myHospitals.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </label>
          )}
          <div className="mt-6 flex flex-col items-center">
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => (listening ? (rec.current?.stop(), setListening(false)) : startMic())}
              aria-label={listening ? "Stop recording" : "Start recording"}
              className={cn("relative flex size-28 cursor-pointer items-center justify-center rounded-full text-white shadow-lift transition-colors", listening ? "bg-bad" : "bg-violet")}
            >
              {listening && <span className="pulse-ring absolute inset-0 rounded-full text-bad" />}
              <span className="relative">{listening ? <Square className="size-9 fill-white" /> : <Mic className="size-11" />}</span>
            </motion.button>
            <p className="mt-3 text-sm font-semibold">{listening ? "Listening…" : patient ? "Tap to add a voice note (optional)" : "Tap and say the handover once"}</p>
            {!patient && <button onClick={demoType} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-violet-ink"><Wand2 className="size-3.5" /> Use the demo handover</button>}
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={patient ? 3 : 6} placeholder={patient ? "For example: family on the way, patient wants to go by road." : "Your words appear here. You can edit them."} className="mt-5 w-full rounded-3xl border border-line bg-white p-4 text-[15px] leading-relaxed shadow-soft outline-none focus:border-violet" />
          <p className="mt-2 flex items-start gap-2 text-xs text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-violet-ink" /> Names, birth dates and ID numbers are removed before anything is sent. Records stay in your hospital&rsquo;s own system.</p>
          <Button size="lg" className="mt-4 w-full" disabled={!patient && text.trim().length < 15} onClick={draftHandover}>
            <Sparkles className="size-4" /> Draft the handover
          </Button>
        </motion.div>
      )}

      {stage === "thinking" && (
        <div className="mt-16 flex flex-col items-center text-center">
          <Loader2 className="size-10 animate-spin text-violet-ink" />
          <p className="mt-4 font-semibold">Drafting the ISBAR handover</p>
          <p className="mt-1 text-sm text-muted">Checking for gaps and removing identifying details</p>
        </div>
      )}

      {stage === "review" && draft && (
        <HandoverReview
          draft={draft}
          setDraft={setDraft}
          answered={answered}
          setAnswered={setAnswered}
          seen={seen}
          setSeen={setSeen}
          identify={identifyLines({ from, to: hospitals.find((h) => h.id === (toId || from.referralId)), doctor, ref, urgency: draft.ticket.urgency })}
          destinations={patient ? null : destinations(draft.ticket.bedType)}
          toId={toId}
          setToId={(id) => {
            setToId(id);
            // the destination is part of Identify, so it needs reading again
            setSeen((x) => { const n = new Set(x); n.delete("identify"); return n; });
          }}
          referralId={from.referralId}
          onApprove={approve}
        />
      )}
    </div>
  );
}

function TicketCard({ t }: { t: TransferTicket }) {
  const { hospitals, doctors } = useStore();
  const to = hospitals.find((h) => h.id === t.toHospitalId)!;
  const from = hospitals.find((h) => h.id === t.fromHospitalId)!;
  const doctor = doctors.find((d) => d.id === t.doctorId);
  return (
    <motion.div layout className="lg p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted">{t.ref}</span>
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", t.closed ? "bg-slate-100 text-slate-500" : "bg-bad-fill text-bad")}>{t.closed ? "Closed" : t.urgency}</span>
      </div>
      <p className="mt-2 text-lg leading-tight font-bold tracking-tight">{t.problem}</p>
      <p className="text-sm text-muted">{t.patientLabel ? `${t.patientLabel} · ` : ""}To {to.name}{t.mode && ` by ${t.mode === "Plane" ? "plane" : "road"}`}{t.declinedBy.length > 0 && ` · moved on from ${t.declinedBy.length} full hospital${t.declinedBy.length > 1 ? "s" : ""}`}</p>
      {t.approvedBy && t.approvedAt && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-ok"><ShieldCheck className="size-3.5" /> ISBAR approved by {t.approvedBy} at {new Date(t.approvedAt).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}</p>
      )}
      <AcceptedLine t={t} to={to} />
      <EscalationNudge t={t} from={from} to={to} />
      {t.team && !t.closed && (
        <div className="mt-3 rounded-2xl bg-slate-50 p-3">
          <p className="flex items-center justify-between text-[12px] font-bold">
            <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {to.short} team</span>
            <span className={t.team.every((m) => m.ready) ? "text-ok" : "text-muted"}>{t.team.filter((m) => m.ready).length} of {t.team.length} ready</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {t.team.map((m) => (
              <span key={m.role} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition", m.ready ? "bg-ok text-white" : "bg-white text-muted ring-1 ring-line")}>
                {m.ready && <Check className="size-3" strokeWidth={3} />} {m.role}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4">
        <Tracker t={t} compact />
      </div>
      {!t.closed && doctor && (
        <>
          <div className="mt-3">
            <FlowChecklist t={t} from={from} to={to} doctor={doctor} />
          </div>
          <FollowUpCalls t={t} from={from} to={to} doctor={doctor} />
          <BedsideHandover t={t} doctor={doctor} />
          <ContactsCard to={to} className="mt-3 bg-slate-50 ring-0" />
        </>
      )}
    </motion.div>
  );
}

type Plan = ReturnType<typeof planTransfer>[number];

function PatientPlan({ p, fromId, pickId, setPickId, onBack, onNext }: { p: Patient; fromId: string; pickId: string; setPickId: (v: string) => void; onBack: () => void; onNext: (plan: Plan) => void }) {
  const { hospitals, wards, tickets } = useStore();
  const from = hospitals.find((h) => h.id === fromId)!;
  const plans = planTransfer(p, from, hospitals, wards);
  const best = plans.find((x) => x.h.id === pickId) ?? plans[0];
  const sent = tickets.find((t) => t.patientId === p.id && !t.closed);
  const GapIcon = p.gap === "No beds" ? BedDouble : p.gap === "Specialist" ? Users : Wrench;

  return (
    <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 pb-8">
      <button onClick={onBack} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-violet-ink">
        <ChevronLeft className="size-5" /> Patients
      </button>

      {/* patient header */}
      <div className="lg overflow-hidden">
        <div className="bg-lavender p-5 text-night">
          <div className="flex items-center gap-2 text-[12px] font-bold">
            <span className="rounded-full bg-white px-2.5 py-1">{p.urgency}</span>
            <span className="text-muted">{p.bed} · {from.short} · since {p.arrived}</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-[12px] leading-tight font-bold"><span className="text-lg">{p.initials}</span>{p.age}{p.sex}</span>
            <div>
              <h1 className="text-[24px] leading-tight font-bold tracking-tightest">{p.condition}</h1>
              <p className="text-[13.5px] text-muted">{p.summary}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 divide-x divide-line border-b border-line">
          {p.vitals.map((v) => (
            <div key={v.label} className="py-3 text-center">
              <p className="text-[11px] font-semibold text-muted">{v.label}</p>
              <p className={cn("text-[16px] font-bold", v.flag && "text-bad")}>{v.value}</p>
            </div>
          ))}
        </div>
        <ul className="space-y-1.5 p-4 text-[13.5px]">
          {p.findings.map((f) => (
            <li key={f} className="flex items-start gap-2"><Activity className="mt-0.5 size-4 shrink-0 text-violet-ink" /> {f}</li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 border-t border-line px-4 py-2.5 text-[11.5px] text-muted"><Sparkles className="size-3.5 text-violet-ink" /> Pulled from {from.short}&rsquo;s patient record. Nothing typed.</p>
      </div>

      {/* why */}
      <div className="flex items-start gap-3 rounded-[24px] bg-bad-fill p-4 ring-1 ring-bad/20">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-bad text-white"><GapIcon className="size-5" /></span>
        <div>
          <p className="text-[12px] font-bold tracking-wide text-bad uppercase">Why {from.short} can&rsquo;t treat this</p>
          <p className="mt-0.5 text-[14.5px] font-semibold text-bad">{p.reason}</p>
        </div>
      </div>

      {/* best hospital */}
      {best ? (
        <>
          <div>
            <p className="mb-2 flex items-center justify-between px-1 text-[13px] font-bold tracking-wide text-muted uppercase">
              Best place <span className="normal-case tracking-normal text-violet-ink">Picked by Satchel</span>
            </p>
            <div className="lg p-4 ring-2 ring-violet">
              <div className="flex items-center gap-3">
                <Crest name={best.h.name} short={best.h.short} hue={best.h.hue} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold">{best.h.name}</p>
                  <p className="text-[12.5px] text-muted">{best.dist} km · {best.h.emergencyLevel}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[12px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-full bg-ok-fill px-2.5 py-1 text-ok"><Check className="size-3.5" strokeWidth={3} /> Has {p.needService.toLowerCase()}</span>
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1", best.free > 0 ? "bg-ok-fill text-ok" : "bg-bad-fill text-bad")}><BedDouble className="size-3.5" /> {best.free} {p.bedType.toLowerCase()} bed{best.free === 1 ? "" : "s"} free</span>
              </div>

              {/* transport */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {([["Road", best.road, Car], ["Plane", best.air, Plane]] as const).map(([m, mins, Icon]) => {
                  const on = best.mode === m;
                  const late = p.windowMins ? mins > p.windowMins : false;
                  return (
                    <div key={m} className={cn("rounded-2xl p-3 ring-1", on ? "bg-lavender-mist ring-violet" : "bg-slate-50 ring-transparent")}>
                      <p className={cn("flex items-center gap-1.5 text-[12px] font-bold", on ? "text-violet-ink" : "text-muted")}><Icon className="size-4" /> {m === "Plane" ? "Aeromedical" : "Road ambulance"}</p>
                      <p className={cn("mt-1 text-[20px] font-bold", late && !on && "text-bad line-through decoration-2")}>{fmtMins(mins)}</p>
                      <p className="text-[11px] text-muted">{on ? "Recommended" : late ? "Too slow for the window" : "Slower"}</p>
                    </div>
                  );
                })}
              </div>
              {p.windowMins && (
                <p className={cn("mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold", best.inWindow ? "text-ok" : "text-bad")}>
                  <Clock className="size-4" /> {best.inWindow ? `Arrives with ${fmtMins(p.windowMins - best.eta)} to spare in the ${fmtMins(p.windowMins)} window` : "Tight on time. Call the retrieval service as well."}
                </p>
              )}
            </div>
          </div>

          {/* team */}
          <div className="lg p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-bold"><Users className="size-4 text-violet-ink" /> Gets ready at {best.h.short} the moment you send</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {p.team.map((r) => (
                <span key={r} className="rounded-xl bg-slate-50 px-3 py-2 text-[12.5px] font-semibold">{r}</span>
              ))}
            </div>
          </div>

          {plans.length > 1 && (
            <div>
              <p className="mb-2 px-1 text-[13px] font-bold tracking-wide text-muted uppercase">Other options</p>
              <div className="space-y-2">
                {plans.filter((x) => x.h.id !== best.h.id).map((x) => (
                  <button key={x.h.id} onClick={() => setPickId(x.h.id)} className="lg flex w-full cursor-pointer items-center gap-3 p-3 text-left">
                    <Crest name={x.h.name} short={x.h.short} hue={x.h.hue} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-semibold">{x.h.name}</p>
                      <p className="text-[12px] text-muted">{fmtMins(x.eta)} by {x.mode === "Plane" ? "plane" : "road"}</p>
                    </div>
                    <span className={cn("text-[12px] font-bold", x.free > 0 ? "text-ok" : "text-bad")}>{x.free > 0 ? `${x.free} beds` : "Full"}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button size="lg" className="w-full" disabled={!!sent} onClick={() => onNext(best)}>
            {sent ? <><Check className="size-5" /> Already sent</> : <><FileText className="size-5" /> Write the handover for {best.h.short}</>}
          </Button>
          <p className="flex items-start gap-2 px-1 text-[11.5px] text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-violet-ink" /> Name, MRN and address stay in {from.short}&rsquo;s system. Clinical details are deleted when the transfer closes.</p>
        </>
      ) : (
        <p className="rounded-3xl bg-warn-fill p-4 text-sm">No hospital nearby has {p.needService.toLowerCase()}. Call the state retrieval service.</p>
      )}
    </motion.div>
  );
}

// what the hospital's system already knows, shown before the doctor adds notes
function RecordCard({ p, from }: { p: Patient; from: string }) {
  return (
    <div className="lg mt-4 overflow-hidden">
      <div className="flex items-center gap-3 p-4">
        <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-2xl bg-lavender-mist text-[11px] leading-tight font-bold text-violet-ink"><span className="text-[14px]">{p.initials}</span>{p.age}{p.sex}</span>
        <div className="min-w-0">
          <p className="font-bold">{p.condition}</p>
          <p className="text-[12.5px] text-muted">{p.bed} · obs {p.obsAt ? `at ${p.obsAt}` : <span className="font-semibold text-warn">time not recorded</span>}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {p.vitals.map((v) => (
          <span key={v.label} className="rounded-lg bg-slate-50 px-2 py-1 text-[12px]"><span className="text-muted">{v.label}</span> <b className={cn(v.flag && "text-bad")}>{v.value}</b></span>
        ))}
      </div>
      <dl className="grid gap-2 border-t border-line p-4 text-[13px]">
        <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted"><Activity className="mr-1 inline size-3.5" />Findings</dt><dd>{p.findings.join(" · ")}</dd></div>
        <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted"><Pill className="mr-1 inline size-3.5" />Given</dt><dd>{p.meds.length ? p.meds.join(" · ") : "Nothing yet"}</dd></div>
        <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Allergies</dt><dd>{p.allergies ?? <span className="font-semibold text-warn">Not recorded</span>}</dd></div>
        {p.age < 16 && <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Weight</dt><dd>{p.weightKg ? `${p.weightKg} kg` : <span className="font-semibold text-warn">Not recorded</span>}</dd></div>}
      </dl>
      <p className="flex items-center gap-1.5 border-t border-line px-4 py-2.5 text-[11.5px] text-muted"><Sparkles className="size-3.5 text-violet-ink" /> From {from}&rsquo;s patient record. The name and MRN stay there.</p>
    </div>
  );
}

function GapRow({ gap, onAnswer }: { gap: HandoverGap; onAnswer: (v: string | null) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="rounded-2xl bg-white p-3">
      <p className="text-[13.5px] font-bold">{gap.label}</p>
      <div className="mt-2 flex gap-2">
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && v.trim() && onAnswer(v.trim())} placeholder={gap.prompt} className="field h-10 min-w-0 flex-1 !py-0 text-[14px]" />
        <Button size="sm" disabled={!v.trim()} onClick={() => onAnswer(v.trim())}>Add</Button>
      </div>
      <button onClick={() => onAnswer(null)} className="mt-1.5 cursor-pointer text-[12px] font-semibold text-muted underline-offset-2 hover:underline">Not known</button>
    </div>
  );
}

/* Read-then-approve: fill the gaps, open every ISBAR section, then one tap approves and sends. */
function HandoverReview(props: {
  draft: Draft;
  setDraft: (d: Draft) => void;
  answered: Record<string, true>;
  setAnswered: (a: Record<string, true>) => void;
  seen: Set<IsbarKey>;
  setSeen: (f: (s: Set<IsbarKey>) => Set<IsbarKey>) => void;
  identify: string[];
  destinations: { h: Hospital; free: number; dist: number }[] | null;
  toId: string;
  setToId: (id: string) => void;
  referralId?: string;
  onApprove: () => void;
}) {
  const { draft, setDraft, answered, setAnswered, seen, setSeen, identify, destinations, toId, setToId, referralId, onApprove } = props;
  const open = draft.gaps.filter((g) => !answered[g.id]);
  const toRead = ISBAR.length - seen.size;
  const ready = open.length === 0 && toRead === 0;
  const toShort = identify[1].replace(/^To /, "").split(" ")[0];
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 space-y-4 pb-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tightest">Read and approve</h1>
        <p className="text-sm text-muted">Open each part of the handover. Nothing is sent until you approve.</p>
      </div>

      {destinations && (
        <div>
          <p className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">Send to</p>
          <div className="space-y-2">
            {destinations.slice(0, 3).map(({ h, free, dist }) => (
              <button key={h.id} onClick={() => setToId(h.id)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-3xl bg-white p-3.5 text-left shadow-soft ring-2 transition", toId === h.id ? "ring-violet" : "ring-transparent")}>
                <span className={cn("flex size-6 items-center justify-center rounded-full border-2", toId === h.id ? "border-violet bg-violet text-white" : "border-slate-300")}>{toId === h.id && <Check className="size-3.5" strokeWidth={3} />}</span>
                <Crest name={h.name} short={h.short} hue={h.hue} size={36} />
                <div className="flex-1">
                  <p className="font-semibold">{h.name}{h.id === referralId && <span className="ml-1.5 rounded-full bg-lavender-mist px-2 py-0.5 text-[10px] font-bold text-violet-ink">Referral</span>}</p>
                  <p className="text-xs text-muted">{dist} km · {h.retrieval}</p>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold text-ok"><BedDouble className="size-4" /> {free}</span>
              </button>
            ))}
            {destinations.length === 0 && <p className="rounded-3xl bg-warn-fill p-4 text-sm">No {draft.ticket.bedType.toLowerCase()} beds free nearby. The ticket will go to the referral hospital to find one.</p>}
          </div>
        </div>
      )}

      {open.length > 0 && (
        <div className="rounded-[24px] bg-warn-fill p-4 ring-1 ring-warn/25">
          <p className="flex items-center gap-1.5 text-sm font-bold text-warn"><AlertTriangle className="size-4" /> {open.length === 1 ? "1 thing is" : `${open.length} things are`} missing from the handover</p>
          <p className="mt-0.5 text-[12.5px] text-warn">The receiving team will ask. Add it now, or mark it not known.</p>
          <div className="mt-3 space-y-2">
            {open.map((g) => (
              <GapRow
                key={g.id}
                gap={g}
                onAnswer={(v) => {
                  setDraft({ ...draft, isbar: fillGap(draft.isbar, g, v) });
                  setAnswered({ ...answered, [g.id]: true });
                }}
              />
            ))}
          </div>
        </div>
      )}

      <IsbarReview
        isbar={draft.isbar}
        identify={identify}
        seen={seen}
        onOpen={(k) => setSeen((s) => new Set(s).add(k))}
        onEdit={(k, v) => setDraft({ ...draft, isbar: { ...draft.isbar, [k]: v } })}
      />

      {draft.ticket.redactions.length > 0 && (
        <div className="rounded-2xl bg-ok-fill p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-ok"><ShieldCheck className="size-4" /> Kept out of the handover</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {draft.ticket.redactions.map((r) => (
              <span key={r} className="rounded-md bg-white px-2 py-1 text-xs text-slate-500 line-through">{r}</span>
            ))}
          </div>
        </div>
      )}

      <div>
        <Button size="lg" className="w-full" disabled={!ready} onClick={onApprove}>
          <ShieldCheck className="size-5" /> Approve and send to {toShort}
        </Button>
        <p className={cn("mt-2 text-center text-[12.5px] font-semibold", ready ? "text-ok" : "text-muted")}>
          {ready ? "Everything read. Your approval is recorded with the time." : [open.length > 0 && `${open.length} gap${open.length > 1 ? "s" : ""} to fill`, toRead > 0 && `${toRead} of ${ISBAR.length} sections still to read`].filter(Boolean).join(" · ")}
        </p>
      </div>
    </motion.div>
  );
}
