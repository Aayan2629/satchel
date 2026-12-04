"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Ambulance, ArrowUp, BedDouble, CalendarDays, Check, ChevronLeft, Clock, FileCheck2, Home, MapPin, MoreHorizontal, Plane, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar, Crest, cn } from "@/components/ui";
import { checklistItems, fmtDate } from "@/lib/logic";
import { AUTO_REPLY, DOCTOR_QUICK, HOSPITAL_QUICK, type Message, type MsgCard, STAFF, type Thread } from "@/lib/messages";
import { fmtMins } from "@/lib/patients";
import { useStore } from "@/lib/store";

export type Side = "doctor" | "hospital";

export const timeAgo = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  if (m < 60 * 24) return `${Math.floor(m / 60)}h`;
  return `${Math.floor(m / 1440)}d`;
};

// who you see on the other side of a thread
export function ThreadFace({ thread, side, size = 48 }: { thread: Thread; side: Side; size?: number }) {
  const { hospitals, doctors } = useStore();
  if (side === "doctor") {
    const h = hospitals.find((x) => x.id === thread.hospitalId)!;
    return (
      <span className="relative inline-flex">
        <Crest name={h.name} short={h.short} hue={h.hue} size={size} />
        {thread.kind === "transfer" && <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-white ring-2 ring-white"><Ambulance className="size-3" /></span>}
      </span>
    );
  }
  const d = doctors.find((x) => x.id === thread.doctorId)!;
  return <Avatar name={d.name} initials={d.initials} hue={d.hue} photo={d.photo} size={size} />;
}

export function threadName(thread: Thread, side: Side, hospitals: { id: string; name: string; short: string }[], doctors: { id: string; name: string }[]) {
  if (side === "doctor") return thread.kind === "transfer" ? thread.title : hospitals.find((h) => h.id === thread.hospitalId)!.name;
  const d = doctors.find((x) => x.id === thread.doctorId)!;
  return thread.kind === "transfer" ? `${d.name} · transfer` : d.name;
}

export function lastLine(m?: Message) {
  if (!m) return "";
  if (m.text) return m.text;
  const c = m.card;
  if (!c) return "";
  return { shift: "Shift confirmed", pack: "Your onboarding pack", travel: "Flight booked", stay: "Accommodation sorted", firstday: "First-day guide", transfer: "Transfer ticket" }[c.kind];
}

function CardBody({ card, thread, side }: { card: MsgCard; thread: Thread; side: Side }) {
  const { shifts, hospitals, documents, tickets, doctors } = useStore();
  const h = hospitals.find((x) => x.id === thread.hospitalId)!;
  const packHref = side === "doctor" ? `/doctor/hospitals/${h.id}` : "/hospital/onboarding";
  if (card.kind === "shift") {
    const s = shifts.find((x) => x.id === card.shiftId);
    if (!s) return null;
    return (
      <div className="w-[260px] overflow-hidden rounded-[22px] bg-white shadow-[0_10px_30px_-14px_rgba(10,46,44,.35)] ring-1 ring-black/5">
        <div className="flex items-center gap-2.5 bg-gradient-to-br from-[#0d9488] via-[#0e7490] to-[#1e3a8a] p-3.5 text-white">
          <Crest name={h.name} short={h.short} hue={h.hue} size={36} />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wide text-white/75 uppercase">Shift confirmed</p>
            <p className="truncate text-[15px] font-bold">{s.specialty} · {h.short}</p>
          </div>
          <span className="ml-auto flex size-7 items-center justify-center rounded-full bg-white/20"><Check className="size-4" strokeWidth={3} /></span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line text-center text-[12px]">
          <p className="py-2.5"><CalendarDays className="mx-auto mb-0.5 size-4 text-teal-brand" />{fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })}</p>
          <p className="py-2.5"><Clock className="mx-auto mb-0.5 size-4 text-teal-brand" />{s.start} to {s.end}</p>
          <p className="py-2.5 font-bold"><span className="mx-auto mb-0.5 block text-[15px] leading-4 text-teal-brand">$</span>{s.rate}/h</p>
        </div>
      </div>
    );
  }
  if (card.kind === "pack") {
    const items = checklistItems(documents, thread.doctorId, h);
    const ok = items.filter((i) => i.state === "ok" || i.state === "expiring").length;
    return (
      <Link href={packHref} className="mt-1.5 block w-[250px] rounded-[20px] bg-white p-3.5 shadow-[0_10px_30px_-14px_rgba(10,46,44,.35)] ring-1 ring-black/5 transition hover:-translate-y-0.5">
        <p className="flex items-center gap-2 text-[13.5px] font-bold"><FileCheck2 className="size-4 text-teal-brand" /> {h.short} onboarding pack</p>
        <div className="mt-2.5 flex gap-1">
          {items.map((i, k) => <span key={k} className={cn("h-1.5 flex-1 rounded-full", i.state === "ok" || i.state === "expiring" ? "bg-teal-brand" : "bg-amber-400")} />)}
        </div>
        <p className="mt-2 flex items-center justify-between text-[12px] text-muted"><span><b className="text-deep">{ok} of {items.length}</b> ready{side === "doctor" ? " from your Satchel" : ""}</span><span className="font-bold text-teal-brand">Open</span></p>
      </Link>
    );
  }
  if (card.kind === "travel" || card.kind === "stay") {
    const Icon = card.kind === "travel" ? Plane : Home;
    return (
      <div className="flex w-[250px] items-start gap-3 rounded-[20px] bg-white p-3.5 shadow-[0_10px_30px_-14px_rgba(10,46,44,.35)] ring-1 ring-black/5">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl text-white", card.kind === "travel" ? "bg-gradient-to-br from-[#38bdf8] to-[#2563eb]" : "bg-gradient-to-br from-[#fbbf24] to-[#d97706]")}><Icon className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-[14px] font-bold">{card.title}</p>
          {card.lines.map((l) => <p key={l} className="text-[12px] leading-snug text-muted">{l}</p>)}
        </div>
      </div>
    );
  }
  if (card.kind === "firstday") {
    return (
      <Link href={packHref} className="mt-1.5 block w-[250px] rounded-[20px] bg-white p-3.5 shadow-[0_10px_30px_-14px_rgba(10,46,44,.35)] ring-1 ring-black/5">
        <p className="flex items-center gap-2 text-[13.5px] font-bold"><MapPin className="size-4 text-teal-brand" /> First day at {h.short}</p>
        <ul className="mt-2 space-y-1 text-[12px] text-muted">
          {h.firstDay.slice(0, 3).map((f) => <li key={f.label}><b className="text-deep">{f.label}:</b> {f.value}</li>)}
        </ul>
      </Link>
    );
  }
  if (card.kind === "transfer") {
    const t = tickets.find((x) => x.id === card.ticketId);
    if (!t) return null;
    const from = hospitals.find((x) => x.id === t.fromHospitalId)!;
    const doc = doctors.find((x) => x.id === t.doctorId);
    return (
      <div className="w-[270px] overflow-hidden rounded-[22px] bg-white shadow-[0_10px_30px_-14px_rgba(10,46,44,.35)] ring-1 ring-black/5">
        <div className={cn("p-3.5 text-white", t.closed ? "bg-slate-500" : t.urgency === "Immediate" ? "bg-gradient-to-br from-[#ef4444] to-[#9f1239]" : "bg-gradient-to-br from-[#f59e0b] to-[#c2410c]")}>
          <p className="text-[11px] font-bold tracking-wide text-white/80 uppercase">{t.closed ? "Closed" : t.urgency} · {t.ref}</p>
          <p className="text-[16px] leading-tight font-bold">{t.problem}</p>
          <p className="text-[12px] text-white/85">{t.patientLabel ?? t.ageRange} · from {from.short}{doc ? ` · ${doc.name}` : ""}</p>
        </div>
        <div className="space-y-1.5 p-3.5 text-[12.5px]">
          {t.reason && <p className="font-semibold">{t.reason}</p>}
          <p className="flex items-center gap-1.5 text-muted"><BedDouble className="size-4" /> {t.bedType} bed{t.etaMins !== undefined && <> · {t.mode === "Plane" ? <Plane className="size-4" /> : <Ambulance className="size-4" />} {fmtMins(t.etaMins)}</>}</p>
          {t.team && <p className="text-muted"><b className="text-deep">{t.team.filter((m) => m.ready).length} of {t.team.length}</b> of the team ready</p>}
        </div>
      </div>
    );
  }
  return null;
}

function Bubble({ m, thread, side, showFace, index }: { m: Message; thread: Thread; side: Side; showFace: boolean; index: number }) {
  const mine = m.from === side;
  if (m.from === "system" && !m.card) {
    return (
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 10) * 0.045 }} className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11.5px] font-semibold text-muted ring-1 ring-black/5">
        <ShieldCheck className="size-3.5 text-teal-brand" /> {m.text}
      </motion.p>
    );
  }
  const centre = m.from === "system";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.96, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ type: "spring", stiffness: 380, damping: 30, delay: Math.min(index, 10) * 0.05 }}
      className={cn("flex items-end gap-2", centre ? "justify-center" : mine ? "justify-end" : "justify-start")}
    >
      {!mine && !centre && <span className={cn("shrink-0", !showFace && "invisible")}><ThreadFace thread={thread} side={side} size={26} /></span>}
      <div className={cn("flex max-w-[82%] flex-col gap-1", mine ? "items-end" : "items-start")}>
        {m.text && (
          <p className={cn("rounded-[20px] px-4 py-2.5 text-[14.5px] leading-snug", mine ? "rounded-br-md bg-[#e6ecea] text-deep" : "rounded-bl-md bg-white text-deep shadow-[0_6px_18px_-10px_rgba(10,46,44,.28)]")}>{m.text}</p>
        )}
        {m.card && <CardBody card={m.card} thread={thread} side={side} />}
      </div>
    </motion.div>
  );
}

export function ThreadView({ thread, side, onBack, faceLayoutId }: { thread: Thread; side: Side; onBack?: () => void; faceLayoutId?: string }) {
  const { hospitals, doctors, sendMessage, readThread } = useStore();
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const h = hospitals.find((x) => x.id === thread.hospitalId)!;
  const staff = STAFF[thread.hospitalId];
  const quick = (side === "doctor" ? DOCTOR_QUICK : HOSPITAL_QUICK)[thread.kind];
  const name = threadName(thread, side, hospitals, doctors);
  const sub = side === "doctor" ? `${staff.name} · ${staff.role}` : thread.kind === "transfer" ? "Sending doctor" : `Shift at ${h.short}`;

  useEffect(() => {
    readThread(thread.id, side);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.id, thread.messages.length]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [thread.messages.length, typing]);

  function send(t: string) {
    const body = t.trim();
    if (!body) return;
    sendMessage(thread.id, side, body);
    setText("");
    const reply = side === "doctor" ? AUTO_REPLY[body] : undefined;
    if (reply) {
      setTimeout(() => setTyping(true), 500);
      setTimeout(() => {
        setTyping(false);
        sendMessage(thread.id, "hospital", reply);
      }, 1900);
    }
  }

  // group: show the face only on the last bubble in a run from the other side
  const msgs = thread.messages;

  return (
    <div className="flex h-full flex-col bg-[#f4f5f4]">
      <div className="relative z-10 flex items-center justify-between px-4 pt-12 pb-3 lg:pt-14">
        {onBack ? (
          <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label="Back" className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_6px_18px_-8px_rgba(10,46,44,.3)]">
            <ChevronLeft className="size-5" />
          </motion.button>
        ) : <span className="size-10" />}
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.span layoutId={faceLayoutId} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
            <ThreadFace thread={thread} side={side} size={40} />
          </motion.span>
          <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="min-w-0">
            <p className="truncate text-[15px] font-bold">{name}</p>
            <p className="flex items-center gap-1 truncate text-[11.5px] text-muted"><span className="size-1.5 rounded-full bg-emerald-500" />{sub}</p>
          </motion.div>
        </div>
        <button aria-label="More" className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_6px_18px_-8px_rgba(10,46,44,.3)]"><MoreHorizontal className="size-5" /></button>
      </div>

      <div ref={scroller} className="no-scroll min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 pt-2 pb-4">
        <p className="pb-1 text-center text-[11px] font-semibold text-muted/70">Today</p>
        {msgs.map((m, i) => (
          <Bubble key={m.id} m={m} thread={thread} side={side} index={i} showFace={!msgs[i + 1] || msgs[i + 1].from !== m.from} />
        ))}
        <AnimatePresence>
          {typing && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-end gap-2">
              <ThreadFace thread={thread} side={side} size={26} />
              <span className="flex gap-1 rounded-[20px] rounded-bl-md bg-white px-4 py-3.5 shadow-[0_6px_18px_-10px_rgba(10,46,44,.28)]">
                {[0, 1, 2].map((d) => <motion.span key={d} className="size-1.5 rounded-full bg-slate-400" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />)}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* pre-made replies */}
      <div className="no-scroll flex gap-2 overflow-x-auto px-4 pb-2">
        {quick.map((q, i) => (
          <motion.button
            key={q}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => send(q)}
            className="shrink-0 cursor-pointer rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-teal-brand shadow-[0_4px_14px_-8px_rgba(10,46,44,.35)] ring-1 ring-teal-brand/15 hover:bg-teal-mist"
          >
            {q}
          </motion.button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex items-center gap-2 px-3 pt-1 pb-5"
      >
        <div className="flex h-12 flex-1 items-center gap-2 rounded-full bg-white pr-2 pl-4 shadow-[0_8px_24px_-12px_rgba(10,46,44,.35)]">
          <Plus className="size-5 text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={side === "doctor" ? "Message " + staff.name.split(" ")[0] + "…" : "Write a reply…"} className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-muted/70" />
        </div>
        <motion.button whileTap={{ scale: 0.9 }} type="submit" aria-label="Send" disabled={!text.trim()} className={cn("flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition", text.trim() ? "btn-grad" : "bg-white text-muted shadow-[0_8px_24px_-12px_rgba(10,46,44,.35)]")}>
          <ArrowUp className="size-5" />
        </motion.button>
      </form>
    </div>
  );
}
