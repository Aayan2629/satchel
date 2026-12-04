"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Activity, Ambulance, MessageCircle, BedDouble, Car, Check, ChevronLeft, ChevronRight, Clock, Loader2, Mic, Plane, ShieldCheck, Sparkles, Square, Users, Wand2, Wrench } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DEMO_TRANSCRIPT, type StructuredTicket } from "@/lib/ai-mock";
import { km } from "@/lib/logic";
import { PATIENTS, fmtMins, planTransfer, type Patient } from "@/lib/patients";
import { useStore } from "@/lib/store";
import { TICKET_STEPS, type TransferTicket } from "@/lib/types";

type SR = { start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; continuous: boolean; interimResults: boolean; lang: string };

export default function TransferPage() {
  const { me, doctors, hospitals, wards, tickets, checklists, createTicket } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const myHospitals = hospitals.filter((h) => PATIENTS.some((p) => p.hospitalId === h.id) || doctor.workedAt.includes(h.id) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === h.id));
  const [fromId, setFromId] = useState(myHospitals.find((h) => h.id === "bourke")?.id ?? myHospitals[0]?.id ?? "bourke");
  const [stage, setStage] = useState<"list" | "patient" | "track" | "record" | "thinking" | "review">("list");
  const [trackId, setTrackId] = useState<string | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [pickId, setPickId] = useState("");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [ticket, setTicket] = useState<StructuredTicket | null>(null);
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

  async function structure() {
    rec.current?.stop();
    setStage("thinking");
    const started = Date.now();
    const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "structure", transcript: text }) });
    const out: StructuredTicket = await res.json();
    await new Promise((r) => setTimeout(r, Math.max(0, 1400 - (Date.now() - started))));
    setTicket(out);
    const dest = destinations(out.bedType);
    setToId(dest[0]?.h.id ?? "");
    setStage("review");
  }

  function destinations(bedType: TransferTicket["bedType"]) {
    return hospitals
      .filter((h) => h.id !== fromId)
      .map((h) => ({ h, free: wards.filter((w) => w.hospitalId === h.id && w.bedType === bedType).reduce((a, w) => a + w.free, 0), dist: km(from, h) }))
      .filter((x) => x.free > 0)
      .sort((a, b) => (a.h.id === from.referralId ? -1 : b.h.id === from.referralId ? 1 : a.dist - b.dist));
  }

  return (
    <div className="px-4 pt-12 lg:pt-14">
      {stage === "list" && (
        <>
          <div className="px-1">
            <h1 className="text-[28px] font-semibold tracking-tight">Transfer a patient</h1>
            <p className="text-[14px] text-muted">One tap instead of 5 to 8 phone calls.</p>
          </div>
          <Steps at={0} />
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {myHospitals.map((h) => (
              <button key={h.id} onClick={() => setFromId(h.id)} className={cn("flex shrink-0 cursor-pointer items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold ring-1 transition", h.id === fromId ? "bg-deep text-white ring-deep" : "bg-white ring-line")}>
                <Crest name={h.name} short={h.short} hue={h.hue} size={24} /> {h.short}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-[28px] bg-white p-2 shadow-soft">
            <div className="flex items-center justify-between px-3 pt-2 pb-1">
              <p className="text-[13px] font-bold tracking-wide text-muted uppercase">Patients at {from.short} now</p>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600"><span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> Live from {from.short}&rsquo;s system</span>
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
                  <span className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl text-[11px] leading-tight font-bold", p.urgency === "Immediate" ? "bg-red-50 text-red-700" : p.urgency === "Urgent" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600")}>
                    <span className="text-[15px]">{p.initials}</span>{p.age}{p.sex}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{p.condition}</span>
                    <span className="block truncate text-[13px] text-muted">{p.bed} · since {p.arrived}</span>
                    <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", sent ? "bg-teal-mist text-teal-brand" : "bg-red-50 text-red-700")}>
                      {sent ? <><Check className="size-3" strokeWidth={3} /> Transfer {TICKET_STEPS[sent.step].toLowerCase()}</> : <><Wrench className="size-3" /> Needs {p.needService.toLowerCase()}</>}
                    </span>
                  </span>
                  <ChevronRight className="size-5 text-slate-300" />
                </motion.button>
              );
            })}
          </div>
          <button onClick={() => { setText(""); setStage("record"); }} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 py-2 text-[13px] font-semibold text-teal-brand">
            <Mic className="size-4" /> Patient not listed? Say the handover instead
          </button>

          {mine.length > 0 && <p className="mt-4 mb-2 px-1 text-[13px] font-bold tracking-wide text-muted uppercase">Your transfers</p>}
          <div className="space-y-3 pb-6">
            {mine.length === 0 && (
              <div className="mt-2 rounded-[28px] bg-white shadow-soft">
                <Empty icon={<Ambulance className="size-6" />} title="No transfers yet" text="Tap a patient above. One tap replaces 5 to 8 phone calls." />
              </div>
            )}
            {mine.map((t) => (
              <button key={t.id} onClick={() => { setTrackId(t.id); setStage("track"); }} className="block w-full cursor-pointer text-left">
                <TicketCard t={t} />
              </button>
            ))}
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
          onSend={(plan) => {
            const id = createTicket({
              fromHospitalId: fromId, toHospitalId: plan.h.id, doctorId: doctor.id, urgency: patient.urgency,
              ageRange: `${patient.age}${patient.sex}`, problem: patient.condition, needs: [patient.needService],
              bedType: patient.bedType, transport: plan.mode === "Plane" ? "Aeromedical retrieval" : "Road ambulance", redactions: ["Name", "MRN", "Date of birth", "Address"],
              patientId: patient.id, patientLabel: `${patient.age}${patient.sex} · ${patient.bed}`, reason: patient.reason, vitals: patient.vitals, findings: patient.findings,
              team: patient.team.map((role) => ({ role, ready: false })), mode: plan.mode, etaMins: plan.eta, windowMins: patient.windowMins,
            });
            toast(`Sent to ${plan.h.short}. ${patient.team.length} people notified at once`);
            setTrackId(id);
            setStage("track");
          }}
        />
      )}

      {stage === "track" && trackId && <Tracker id={trackId} onDone={() => setStage("list")} />}

      {stage !== "list" && stage !== "patient" && stage !== "track" && (
        <button onClick={() => { rec.current?.stop(); setStage("list"); }} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-teal-brand">
          <ChevronLeft className="size-5" /> Transfers
        </button>
      )}

      {stage === "record" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
          <h1 className="text-[28px] font-bold tracking-tightest">Transfer a patient</h1>
          <label className="mt-3 block">
            <span className="text-xs font-semibold text-muted">Sending from</span>
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 font-medium">
              {myHospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </label>
          <div className="mt-6 flex flex-col items-center">
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => (listening ? (rec.current?.stop(), setListening(false)) : startMic())}
              aria-label={listening ? "Stop recording" : "Start recording"}
              className={cn("relative flex size-28 cursor-pointer items-center justify-center rounded-full text-white shadow-lift transition-colors", listening ? "bg-red-500" : "bg-teal-brand")}
            >
              {listening && <span className="pulse-ring absolute inset-0 rounded-full text-red-400" />}
              <span className="relative">{listening ? <Square className="size-9 fill-white" /> : <Mic className="size-11" />}</span>
            </motion.button>
            <p className="mt-3 text-sm font-semibold">{listening ? "Listening…" : "Tap and say the handover once"}</p>
            <button onClick={demoType} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-teal-brand"><Wand2 className="size-3.5" /> Use the demo handover</button>
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="Your words appear here. You can edit them." className="mt-5 w-full rounded-3xl border border-line bg-white p-4 text-[15px] leading-relaxed shadow-soft outline-none focus:border-teal-brand" />
          <p className="mt-2 flex items-start gap-2 text-xs text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-brand" /> AI removes names, birth dates and ID numbers before anything is sent. Records stay in your hospital&rsquo;s own system.</p>
          <Button size="lg" className="mt-4 w-full" disabled={text.trim().length < 15} onClick={structure}>
            <Sparkles className="size-4" /> Make the ticket
          </Button>
        </motion.div>
      )}

      {stage === "thinking" && (
        <div className="mt-16 flex flex-col items-center text-center">
          <Loader2 className="size-10 animate-spin text-teal-brand" />
          <p className="mt-4 font-semibold">Writing one handover for everyone</p>
          <p className="mt-1 text-sm text-muted">Removing identifying details</p>
        </div>
      )}

      {stage === "review" && ticket && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 space-y-4">
          <h1 className="text-[28px] font-bold tracking-tightest">Check the ticket</h1>
          <div className="rounded-[28px] bg-white p-5 shadow-lift">
            <div className="flex items-center gap-2">
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", ticket.urgency === "Immediate" ? "bg-red-600 text-white" : ticket.urgency === "Urgent" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700")}>{ticket.urgency}</span>
              <span className="text-xs font-semibold text-muted">Age {ticket.ageRange}</span>
            </div>
            <p className="mt-3 text-xl leading-tight font-bold tracking-tight">{ticket.problem}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ticket.needs.map((n) => (
                <span key={n} className="rounded-full bg-teal-mist px-2.5 py-1 text-xs font-semibold text-teal-brand">{n}</span>
              ))}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-2xl bg-slate-50 p-3"><dt className="text-xs text-muted">Bed needed</dt><dd className="font-bold">{ticket.bedType}</dd></div>
              <div className="rounded-2xl bg-slate-50 p-3"><dt className="text-xs text-muted">Transport</dt><dd className="font-bold">{ticket.transport}</dd></div>
            </dl>
            {ticket.redactions.length > 0 && (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800"><ShieldCheck className="size-4" /> Removed before sending</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ticket.redactions.map((r) => (
                    <span key={r} className="rounded-md bg-white px-2 py-1 text-xs text-slate-500 line-through">{r}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">Send to</p>
            <div className="space-y-2">
              {destinations(ticket.bedType).slice(0, 4).map(({ h, free, dist }) => (
                <button key={h.id} onClick={() => setToId(h.id)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-3xl bg-white p-4 text-left shadow-soft ring-2 transition", toId === h.id ? "ring-teal-brand" : "ring-transparent")}>
                  <span className={cn("flex size-6 items-center justify-center rounded-full border-2", toId === h.id ? "border-teal-brand bg-teal-brand text-white" : "border-slate-300")}>{toId === h.id && <Check className="size-3.5" strokeWidth={3} />}</span>
                  <Crest name={h.name} short={h.short} hue={h.hue} size={40} />
                  <div className="flex-1">
                    <p className="font-semibold">{h.name}{h.id === from.referralId && <span className="ml-1.5 rounded-full bg-teal-mist px-2 py-0.5 text-[10px] font-bold text-teal-brand">Referral</span>}</p>
                    <p className="text-xs text-muted">{dist} km · {h.retrieval}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-bold text-emerald-600"><BedDouble className="size-4" /> {free}</span>
                </button>
              ))}
              {destinations(ticket.bedType).length === 0 && <p className="rounded-3xl bg-amber-50 p-4 text-sm">No {ticket.bedType.toLowerCase()} beds free nearby. The ticket will go to the referral hospital to find one.</p>}
            </div>
          </div>
          <p className="px-1 text-xs text-muted">Goes at once to the specialist on call, the retrieval team and the nurses at the receiving hospital.</p>
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              const to = toId || from.referralId || "dubbo";
              const id = createTicket({ fromHospitalId: fromId, toHospitalId: to, doctorId: doctor.id, urgency: ticket.urgency, ageRange: ticket.ageRange, problem: ticket.problem, needs: ticket.needs, bedType: ticket.bedType, transport: ticket.transport, redactions: ticket.redactions });
              toast("Ticket sent. Everyone has it at once");
              setStage("list");
            }}
          >
            <Ambulance className="size-5" /> Send transfer ticket
          </Button>
        </motion.div>
      )}
    </div>
  );
}

function TicketCard({ t }: { t: TransferTicket }) {
  const hospitals = useStore((s) => s.hospitals);
  const to = hospitals.find((h) => h.id === t.toHospitalId)!;
  return (
    <motion.div layout className="rounded-[28px] bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted">{t.ref}</span>
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", t.closed ? "bg-slate-100 text-slate-500" : "bg-red-50 text-red-700")}>{t.closed ? "Closed" : t.urgency}</span>
      </div>
      <p className="mt-2 text-lg leading-tight font-bold tracking-tight">{t.problem}</p>
      <p className="text-sm text-muted">{t.patientLabel ? `${t.patientLabel} · ` : ""}To {to.name}{t.mode && ` by ${t.mode === "Plane" ? "plane" : "road"}`}{t.declinedBy.length > 0 && ` · moved on from ${t.declinedBy.length} full hospital${t.declinedBy.length > 1 ? "s" : ""}`}</p>
      {t.team && !t.closed && (
        <div className="mt-3 rounded-2xl bg-slate-50 p-3">
          <p className="flex items-center justify-between text-[12px] font-bold">
            <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {to.short} team</span>
            <span className={t.team.every((m) => m.ready) ? "text-emerald-600" : "text-muted"}>{t.team.filter((m) => m.ready).length} of {t.team.length} ready</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {t.team.map((m) => (
              <span key={m.role} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition", m.ready ? "bg-emerald-500 text-white" : "bg-white text-muted ring-1 ring-line")}>
                {m.ready && <Check className="size-3" strokeWidth={3} />} {m.role}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4 flex gap-1">
        {TICKET_STEPS.slice(0, 6).map((s, i) => (
          <motion.span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= t.step ? "bg-teal-brand" : "bg-slate-200")} initial={false} animate={{ opacity: 1 }} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={t.step} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-teal-brand">
          <Check className="size-4" strokeWidth={3} /> {TICKET_STEPS[t.step]}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}

type Plan = ReturnType<typeof planTransfer>[number];

function PatientPlan({ p, fromId, pickId, setPickId, onBack, onSend }: { p: Patient; fromId: string; pickId: string; setPickId: (v: string) => void; onBack: () => void; onSend: (plan: Plan) => void }) {
  const { hospitals, wards, tickets } = useStore();
  const from = hospitals.find((h) => h.id === fromId)!;
  const plans = planTransfer(p, from, hospitals, wards);
  const best = plans.find((x) => x.h.id === pickId) ?? plans[0];
  const sent = tickets.find((t) => t.patientId === p.id && !t.closed);
  const GapIcon = p.gap === "No beds" ? BedDouble : p.gap === "Specialist" ? Users : Wrench;

  return (
    <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 pb-8">
      <button onClick={onBack} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-teal-brand">
        <ChevronLeft className="size-5" /> Patients
      </button>
      <Steps at={1} />

      {/* patient header */}
      <div className="overflow-hidden rounded-[28px] bg-white shadow-lift">
        <div className={cn("bg-gradient-to-br p-5 text-white", p.urgency === "Immediate" ? "from-[#ef4444] to-[#9f1239]" : p.urgency === "Urgent" ? "from-[#f59e0b] to-[#c2410c]" : "from-[#14b8a6] to-[#0e7490]")}>
          <div className="flex items-center gap-2 text-[12px] font-bold">
            <span className="rounded-full bg-white/25 px-2.5 py-1">{p.urgency}</span>
            <span className="opacity-90">{p.bed} · {from.short} · since {p.arrived}</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/20 text-[12px] leading-tight font-bold backdrop-blur"><span className="text-lg">{p.initials}</span>{p.age}{p.sex}</span>
            <div>
              <h1 className="text-[24px] leading-tight font-bold tracking-tightest">{p.condition}</h1>
              <p className="text-[13.5px] text-white/90">{p.summary}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 divide-x divide-line border-b border-line">
          {p.vitals.map((v) => (
            <div key={v.label} className="py-3 text-center">
              <p className="text-[11px] font-semibold text-muted">{v.label}</p>
              <p className={cn("text-[16px] font-bold", v.flag && "text-red-600")}>{v.value}</p>
            </div>
          ))}
        </div>
        <ul className="space-y-1.5 p-4 text-[13.5px]">
          {p.findings.map((f) => (
            <li key={f} className="flex items-start gap-2"><Activity className="mt-0.5 size-4 shrink-0 text-teal-brand" /> {f}</li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 border-t border-line px-4 py-2.5 text-[11.5px] text-muted"><Sparkles className="size-3.5 text-teal-brand" /> Pulled from {from.short}&rsquo;s patient record. Nothing typed.</p>
      </div>

      {/* why */}
      <div className="flex items-start gap-3 rounded-[24px] bg-red-50 p-4 ring-1 ring-red-100">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500 text-white"><GapIcon className="size-5" /></span>
        <div>
          <p className="text-[12px] font-bold tracking-wide text-red-700 uppercase">Why {from.short} can&rsquo;t treat this</p>
          <p className="mt-0.5 text-[14.5px] font-semibold text-red-950">{p.reason}</p>
        </div>
      </div>

      {/* best hospital */}
      {best ? (
        <>
          <div>
            <p className="mb-2 flex items-center justify-between px-1 text-[13px] font-bold tracking-wide text-muted uppercase">
              Best place <span className="normal-case tracking-normal text-teal-brand">Picked by Satchel</span>
            </p>
            <div className="rounded-[28px] bg-white p-4 shadow-lift ring-2 ring-teal-brand">
              <div className="flex items-center gap-3">
                <Crest name={best.h.name} short={best.h.short} hue={best.h.hue} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold">{best.h.name}</p>
                  <p className="text-[12.5px] text-muted">{best.dist} km · {best.h.emergencyLevel}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[12px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700"><Check className="size-3.5" strokeWidth={3} /> Has {p.needService.toLowerCase()}</span>
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1", best.free > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}><BedDouble className="size-3.5" /> {best.free} {p.bedType.toLowerCase()} bed{best.free === 1 ? "" : "s"} free</span>
              </div>

              {/* transport */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {([["Road", best.road, Car], ["Plane", best.air, Plane]] as const).map(([m, mins, Icon]) => {
                  const on = best.mode === m;
                  const late = p.windowMins ? mins > p.windowMins : false;
                  return (
                    <div key={m} className={cn("rounded-2xl p-3 ring-1", on ? "bg-teal-mist ring-teal-brand" : "bg-slate-50 ring-transparent")}>
                      <p className={cn("flex items-center gap-1.5 text-[12px] font-bold", on ? "text-teal-brand" : "text-muted")}><Icon className="size-4" /> {m === "Plane" ? "Aeromedical" : "Road ambulance"}</p>
                      <p className={cn("mt-1 text-[20px] font-bold", late && !on && "text-red-600 line-through decoration-2")}>{fmtMins(mins)}</p>
                      <p className="text-[11px] text-muted">{on ? "Recommended" : late ? "Too slow for the window" : "Slower"}</p>
                    </div>
                  );
                })}
              </div>
              {p.windowMins && (
                <p className={cn("mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold", best.inWindow ? "text-emerald-700" : "text-red-700")}>
                  <Clock className="size-4" /> {best.inWindow ? `Arrives with ${fmtMins(p.windowMins - best.eta)} to spare in the ${fmtMins(p.windowMins)} window` : "Tight on time. Call the retrieval service as well."}
                </p>
              )}
            </div>
          </div>

          {/* team */}
          <div className="rounded-[24px] bg-white p-4 shadow-soft">
            <p className="flex items-center gap-1.5 text-[13px] font-bold"><Users className="size-4 text-teal-brand" /> Gets ready at {best.h.short} the moment you send</p>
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
                  <button key={x.h.id} onClick={() => setPickId(x.h.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-[22px] bg-white p-3 text-left shadow-soft">
                    <Crest name={x.h.name} short={x.h.short} hue={x.h.hue} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-semibold">{x.h.name}</p>
                      <p className="text-[12px] text-muted">{fmtMins(x.eta)} by {x.mode === "Plane" ? "plane" : "road"}</p>
                    </div>
                    <span className={cn("text-[12px] font-bold", x.free > 0 ? "text-emerald-600" : "text-red-600")}>{x.free > 0 ? `${x.free} beds` : "Full"}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button size="lg" className="w-full" disabled={!!sent} onClick={() => onSend(best)}>
            {sent ? <><Check className="size-5" /> Already sent</> : <><Ambulance className="size-5" /> Send to {best.h.short} now</>}
          </Button>
          <p className="flex items-start gap-2 px-1 text-[11.5px] text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-brand" /> Name, MRN and address stay in {from.short}&rsquo;s system. Clinical details are deleted when the transfer closes.</p>
        </>
      ) : (
        <p className="rounded-3xl bg-amber-50 p-4 text-sm">No hospital nearby has {p.needService.toLowerCase()}. Call the state retrieval service.</p>
      )}
    </motion.div>
  );
}

const STEP_LABELS = ["Pick patient", "Check plan", "Track"];

function Steps({ at }: { at: number }) {
  return (
    <ol className="mt-4 mb-1 flex items-center gap-2" aria-label="Transfer steps">
      {STEP_LABELS.map((l, i) => (
        <li key={l} className="flex flex-1 flex-col gap-1.5">
          <span className="relative h-1 overflow-hidden rounded-full bg-black/[.07]">
            <motion.span className="absolute inset-y-0 left-0 rounded-full bg-teal-brand" initial={false} animate={{ width: i <= at ? "100%" : "0%" }} transition={{ duration: 0.5, delay: i * 0.08 }} />
          </span>
          <span className={cn("text-[11.5px] font-semibold", i === at ? "text-deep" : i < at ? "text-teal-brand" : "text-muted/70")}>{i + 1}. {l}</span>
        </li>
      ))}
    </ol>
  );
}

function Tracker({ id, onDone }: { id: string; onDone: () => void }) {
  const { tickets, hospitals, threads } = useStore();
  const t = tickets.find((x) => x.id === id);
  if (!t) return null;
  const from = hospitals.find((h) => h.id === t.fromHospitalId)!;
  const to = hospitals.find((h) => h.id === t.toHospitalId)!;
  const thread = threads.find((x) => x.ticketId === id);
  const Mode = t.mode === "Plane" ? Plane : Ambulance;
  const ready = t.team?.filter((m) => m.ready).length ?? 0;
  const stepsShown = TICKET_STEPS.slice(0, 6);
  const at = (i: number) => t.timeline.find((x) => x.step === i)?.at;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pb-8">
      <button onClick={onDone} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-teal-brand">
        <ChevronLeft className="size-5" /> Transfers
      </button>
      <Steps at={2} />

      {/* live card */}
      <div className="overflow-hidden rounded-[26px] bg-[#0f2523] text-white shadow-[0_24px_50px_-24px_rgba(6,24,22,.8)]">
        <div className="p-5">
          <p className="flex items-center justify-between text-[12px] font-semibold text-white/60">
            <span>{t.ref} · {t.problem}</span>
            <span className="flex items-center gap-1.5 text-emerald-300"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Live</span>
          </p>
          <p className="mt-3 text-[13px] text-white/60">{t.step >= 5 ? "Arrived" : "Arrives in about"}</p>
          <p className="text-[40px] leading-none font-semibold tracking-tight">{t.step >= 5 ? to.short : fmtMins(t.etaMins ?? 90)}</p>
          <p className="mt-1 text-[13px] text-white/70">{t.mode === "Plane" ? "Aeromedical retrieval" : "Road ambulance"} · {TICKET_STEPS[t.step]}</p>

          {/* route */}
          <div className="mt-5 flex items-center gap-3">
            <Crest name={from.name} size={34} />
            <div className="relative h-8 flex-1">
              <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/25" />
              <motion.span className="absolute top-1/2 h-[2px] bg-gradient-to-r from-teal-bright to-emerald-300" style={{ left: 0 }} initial={false} animate={{ width: `${Math.min(100, (t.step / 5) * 100)}%` }} transition={{ duration: 0.8 }} />
              <motion.span className="absolute top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-deep shadow-lg" initial={false} animate={{ left: `${Math.min(100, (t.step / 5) * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                <Mode className="size-4" />
              </motion.span>
            </div>
            <Crest name={to.name} size={34} />
          </div>
          <p className="mt-2 flex justify-between text-[12px] text-white/60"><span>{from.short}</span><span>{to.short}</span></p>
        </div>
        {t.team && (
          <div className="border-t border-white/10 px-5 py-3.5">
            <p className="flex items-center justify-between text-[12.5px] font-semibold"><span className="flex items-center gap-1.5"><Users className="size-4 text-teal-bright" /> {to.short} team</span><span className={ready === t.team.length ? "text-emerald-300" : "text-white/60"}>{ready} of {t.team.length} ready</span></p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {t.team.map((m) => (
                <motion.span key={m.role} layout className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold", m.ready ? "bg-emerald-400 text-[#06231f]" : "bg-white/10 text-white/70")}>
                  {m.ready && <Check className="size-3" strokeWidth={3} />} {m.role}
                </motion.span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* timeline */}
      <ol className="rounded-[22px] bg-white p-4 ring-1 ring-black/[.05]">
        {stepsShown.map((st, i) => {
          const done = i <= t.step;
          const time = at(i);
          return (
            <li key={st} className="relative flex gap-3 pb-4 last:pb-0">
              {i < stepsShown.length - 1 && <span className={cn("absolute top-6 left-[11px] h-[calc(100%-16px)] w-[2px]", i < t.step ? "bg-teal-brand" : "bg-black/[.08]")} />}
              <span className={cn("relative mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full", done ? "bg-teal-brand text-white" : "bg-black/[.06] text-muted")}>
                {done ? <Check className="size-3.5" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
              </span>
              <span className="flex flex-1 items-baseline justify-between gap-2">
                <span className={cn("text-[14px]", done ? "font-semibold" : "text-muted")}>{st}</span>
                <span className="text-[11.5px] text-muted">{time ? new Date(time).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }) : i === t.step + 1 ? "Next" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {thread && (
        <Link href={`/doctor/messages?t=${thread.id}`} className="flex items-center gap-3 rounded-[22px] bg-white p-4 ring-1 ring-black/[.05]">
          <span className="flex size-10 items-center justify-center rounded-full bg-teal-mist text-teal-brand"><MessageCircle className="size-5" /></span>
          <span className="flex-1">
            <span className="block text-[14.5px] font-semibold">Message the {to.short} team</span>
            <span className="block text-[12.5px] text-muted">Updates from them land here too</span>
          </span>
          <ChevronRight className="size-4 text-slate-300" />
        </Link>
      )}
    </motion.div>
  );
}
