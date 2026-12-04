"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Ambulance, BedDouble, Check, ChevronLeft, Loader2, Mic, Plus, ShieldCheck, Sparkles, Square, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DEMO_TRANSCRIPT, type StructuredTicket } from "@/lib/ai-mock";
import { km } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { TICKET_STEPS, type TransferTicket } from "@/lib/types";

type SR = { start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; continuous: boolean; interimResults: boolean; lang: string };

export default function TransferPage() {
  const { me, doctors, hospitals, wards, tickets, checklists, createTicket } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const myHospitals = hospitals.filter((h) => doctor.workedAt.includes(h.id) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === h.id));
  const [fromId, setFromId] = useState(myHospitals.find((h) => h.id === "bourke")?.id ?? myHospitals[0]?.id ?? "bourke");
  const [stage, setStage] = useState<"list" | "record" | "thinking" | "review">("list");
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
          <div className="flex items-end justify-between px-1">
            <div>
              <h1 className="text-[30px] font-bold tracking-tightest">Transfers</h1>
              <p className="text-sm text-muted">One voice note instead of 5 to 8 calls.</p>
            </div>
          </div>
          <Button size="lg" className="mt-5 w-full" onClick={() => { setText(""); setStage("record"); }}>
            <Plus className="size-5" /> Transfer a patient
          </Button>
          <div className="mt-5 space-y-3">
            {mine.length === 0 && (
              <div className="rounded-[28px] bg-white shadow-soft">
                <Empty icon={<Ambulance className="size-6" />} title="No transfers yet" text="When a patient needs a bigger hospital, record one summary and Satchel tells everyone at once." />
              </div>
            )}
            {mine.map((t) => (
              <TicketCard key={t.id} t={t} />
            ))}
          </div>
        </>
      )}

      {stage !== "list" && (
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
              createTicket({ fromHospitalId: fromId, toHospitalId: to, doctorId: doctor.id, urgency: ticket.urgency, ageRange: ticket.ageRange, problem: ticket.problem, needs: ticket.needs, bedType: ticket.bedType, transport: ticket.transport, redactions: ticket.redactions });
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
      <p className="text-sm text-muted">To {to.name}{t.declinedBy.length > 0 && ` · moved on from ${t.declinedBy.length} full hospital${t.declinedBy.length > 1 ? "s" : ""}`}</p>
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
