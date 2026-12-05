"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, MicOff, PhoneCall, PhoneOff, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "@/components/Toaster";
import { Button, cn } from "@/components/ui";
import { ACK_WITHIN, callScript, callTargets, mins, transferContacts } from "@/lib/flow";
import { useStore } from "@/lib/store";
import type { CallOutcome, CallTarget, Doctor, Hospital, TransferTicket } from "@/lib/types";

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
const OUTCOME: Record<CallOutcome, string> = { confirmed: "Confirmed", no: "Said no. You were alerted", clinical: "Asked a clinical question. You were alerted" };

function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return now;
}

/* FR-13: simulated follow-up calls to the bed manager or ward when they haven't acknowledged.
   Only after both doctors have approved. Logistics only: the AI never gives clinical advice or approves anything. */
export function FollowUpCalls({ t, from, to, doctor }: { t: TransferTicket; from: Hospital; to: Hospital; doctor: Pick<Doctor, "name"> }) {
  const now = useNow();
  const [calling, setCalling] = useState<CallTarget | null>(null);
  const due = callTargets(t, now);
  if (t.closed || (!due.length && !t.calls?.length && !calling)) return null;
  const c = transferContacts(to);
  const name = (k: CallTarget) => (k === "bedManager" ? c.bedManager.name : c.ward.name);

  return (
    <div className="mt-3 rounded-2xl bg-slate-50 p-3">
      <p className="flex items-center gap-1.5 text-[13px] font-bold"><Bot className="size-4 text-violet-ink" /> Follow-up calls</p>
      {!calling &&
        due.map((k) => (
          <div key={k} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-line">
            <p className="text-[13px] font-semibold">{`${name(k)} hasn't acknowledged after ${mins(ACK_WITHIN)}`}</p>
            <p className="mt-0.5 text-[12px] text-muted">Satchel can call them with the de-identified ticket and ask them to confirm. Logistics only.</p>
            <Button size="sm" className="mt-2" onClick={() => setCalling(k)}><PhoneCall className="size-3.5" /> Ask Satchel to call</Button>
          </div>
        ))}
      <AnimatePresence>{calling && <CallPanel key={calling} t={t} from={from} to={to} doctor={doctor} target={calling} onDone={() => setCalling(null)} />}</AnimatePresence>
      {!!t.calls?.length && (
        <ul className="mt-2 space-y-1">
          {t.calls.map((x) => (
            <li key={x.at} className="flex items-start gap-1.5 text-[12px]">
              <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", x.outcome === "confirmed" ? "bg-ok" : "bg-warn")} />
              <span><b>{time(x.at)}</b> {x.spokeTo}: {OUTCOME[x.outcome]}</span>
            </li>
          ))}
          <li className="flex items-center gap-1 pt-0.5 text-[11px] text-muted"><MicOff className="size-3" /> Calls are logged, never recorded</li>
        </ul>
      )}
    </div>
  );
}

function CallPanel({ t, from, to, doctor, target, onDone }: { t: TransferTicket; from: Hospital; to: Hospital; doctor: Pick<Doctor, "name">; target: CallTarget; onDone: () => void }) {
  const logCall = useStore((s) => s.logCall);
  const script = callScript(t, from, to, doctor, target);
  const [shown, setShown] = useState(1);
  const [reply, setReply] = useState<CallOutcome | null>(null);

  // the opening lines appear one at a time, as on a real call
  useEffect(() => {
    if (shown >= script.opening.length) return;
    const i = setTimeout(() => setShown((n) => n + 1), 1100);
    return () => clearTimeout(i);
  }, [shown, script.opening.length]);

  const lines = [...script.opening.slice(0, shown), ...(reply ? script.replies[reply] : [])];
  const waiting = shown >= script.opening.length && !reply;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2 overflow-hidden rounded-xl bg-night p-3 text-white">
      <p className="flex items-center gap-1.5 text-[12px] font-semibold text-white/70">
        <span className="size-2 animate-pulse rounded-full bg-ok" /> Demo call to {script.spokeTo} · not recorded
      </p>
      <ul className="mt-2 space-y-2">
        {lines.map((l, i) => (
          <motion.li key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2 text-[13px] leading-snug">
            {l.who === "satchel" ? <Bot className="mt-0.5 size-4 shrink-0 text-violet-200" /> : <User className="mt-0.5 size-4 shrink-0 text-white/60" />}
            <span className={l.who === "satchel" ? "" : "text-white/80 italic"}>{l.text}</span>
          </motion.li>
        ))}
      </ul>
      {waiting && (
        <div className="mt-3">
          <p className="text-[11.5px] text-white/60">Demo: pick how they answer</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(
              [
                ["confirmed", "Yes, ready"],
                ["no", "No bed"],
                ["clinical", "Asks a clinical question"],
              ] as const
            ).map(([k, l]) => (
              <button key={k} onClick={() => setReply(k)} className="cursor-pointer rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold ring-1 ring-white/20 hover:bg-white/20">{l}</button>
            ))}
          </div>
        </div>
      )}
      {reply && (
        <button
          onClick={() => {
            logCall(t.id, { to: target, outcome: reply, spokeTo: script.spokeTo });
            toast(reply === "confirmed" ? "Confirmed. Tracker updated" : "Call logged. Call them back now", reply === "confirmed" ? "ok" : "warn");
            onDone();
          }}
          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-semibold text-night"
        >
          {reply === "confirmed" ? <Check className="size-3.5" /> : <PhoneOff className="size-3.5" />} End call and log it
        </button>
      )}
    </motion.div>
  );
}
