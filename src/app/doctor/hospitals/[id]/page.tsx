"use client";

import { IssuerTile } from "@/components/IssuerTile";
import { AnimatePresence, motion } from "framer-motion";
import { Ambulance, BookOpen, Check, ChevronLeft, ChevronRight, CircleAlert, Clock, FileSearch, PartyPopper, Search, Send } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { Button, Crest, StatusBadge, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { searchProtocols } from "@/lib/ai-mock";
import { checklistItems, fmtDate } from "@/lib/logic";
import { PATIENTS } from "@/lib/patients";
import { useStore } from "@/lib/store";

export default function HospitalDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { me, doctors, hospitals, documents, checklists, shifts, acknowledge, submitChecklist, joinHospital } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const h = hospitals.find((x) => x.id === id)!;
  const chk = checklists.find((c) => c.doctorId === doctor.id && c.hospitalId === id);
  const approvedBefore = !chk && doctor.workedAt.includes(id);
  // the same hospitals the transfer page offers: where the doctor works, or whose patient list Satchel can read
  const worksHere = doctor.workedAt.includes(id) || !!chk || PATIENTS.some((p) => p.hospitalId === id);
  const [tab, setTab] = useState<"checklist" | "protocols" | "first">(approvedBefore || chk?.approved ? "protocols" : "checklist");
  const [reading, setReading] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<ReturnType<typeof searchProtocols> | "none" | null>(null);
  if (!h) return null;

  const shift = chk?.shiftId ? shifts.find((s) => s.id === chk.shiftId) : undefined;
  const items = checklistItems(documents, doctor.id, h, shift?.date);
  const mustRead = h.protocols.filter((p) => p.mustRead);
  const done = items.filter((i) => i.state === "ok" || i.state === "expiring").length;
  const acked = mustRead.filter((p) => chk?.acknowledged.includes(p.id)).length;
  const canSubmit = chk && !chk.submitted && done === items.length && acked === mustRead.length;
  const readingP = h.protocols.find((p) => p.id === reading);

  const ask = (text: string) => {
    setQ(text);
    const r = searchProtocols(h, text);
    setAnswer(r ?? "none");
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="rounded-3xl bg-night p-5 text-white sm:p-7">
        <button onClick={() => router.push("/doctor/hospitals")} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-white/85">
          <ChevronLeft className="size-5" /> Hospitals
        </button>
        <div className="mt-3 flex items-center gap-3">
          <Crest name={h.name} short={h.short} hue={h.hue} size={56} />
          <div className="min-w-0">
            <h1 className="text-[24px] leading-tight font-bold tracking-tightest">{h.name}</h1>
            <p className="text-[13px] text-white/75">{h.motto}</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-white/75">{h.type} · {h.emergencyLevel} · {h.beds} beds</p>
        {shift && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold"><Clock className="size-3.5" /> Shift {fmtDate(shift.date, { weekday: "short", day: "numeric", month: "short" })}, {shift.start} to {shift.end}</p>}
        {worksHere && (
          <Link href={`/doctor/transfer?from=${h.id}`} className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-bold text-night">
            <Ambulance className="size-5" /> Transfer a patient
          </Link>
        )}
      </div>

      <div className="my-4 max-w-xl">
        <div className="flex rounded-full bg-slate-200/70 p-1 text-[13px] font-semibold">
          {(
            [
              ["checklist", "Checklist"],
              ["protocols", "Protocols"],
              ["first", "First day"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={cn("relative flex-1 cursor-pointer rounded-full py-2", tab === k ? "text-night" : "text-muted")}>
              {tab === k && <motion.span layoutId="hosp-seg" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-w-0">
        {tab === "checklist" && (
          <div className="space-y-4">
            {(chk?.approved || approvedBefore) && (
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-3 rounded-3xl bg-ok p-4 text-white shadow-lift">
                <PartyPopper className="size-8" />
                <div>
                  <p className="font-bold">You&rsquo;re approved here</p>
                  <p className="text-sm text-white/85">Check the first-day guide before you go.</p>
                </div>
              </motion.div>
            )}
            {!chk && !approvedBefore && (
              <div className="lg p-5 text-center">
                <p className="font-semibold">Start your checklist for {h.short}</p>
                <p className="mt-1 text-sm text-muted">We&rsquo;ll tick off everything already in your Satchel.</p>
                <Button className="mt-4" onClick={() => joinHospital(doctor.id, h.id)}>Start checklist</Button>
              </div>
            )}
            {chk && !chk.approved && (
              <>
                <div className="lg p-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm text-muted">Ticked off from your Satchel</p>
                      <p className="text-3xl font-bold tracking-tightest">{done}<span className="text-lg text-muted"> of {items.length}</span></p>
                    </div>
                    <p className="text-sm font-semibold text-violet-ink">{acked} of {mustRead.length} protocols read</p>
                  </div>
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(15rem,1fr)]">
                  <div className="lg overflow-hidden">
                    {items.map((i, idx) => {
                      const bad = i.state === "missing" || i.state === "expired" || i.state === "expires-before-shift";
                      return (
                        <motion.div key={i.type.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.04 }} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                          <span className="relative">
                            <IssuerTile typeId={i.type.id} issuer={i.doc?.issuer} size={38} />
                            <span className={cn("absolute -right-1.5 -bottom-1.5 flex size-[18px] items-center justify-center rounded-full ring-2 ring-white", bad ? "bg-warn text-white" : "bg-ok text-white")}>
                              {bad ? <CircleAlert className="size-3" /> : <Check className="size-3" strokeWidth={3} />}
                            </span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-semibold">{i.type.name}</p>
                            {bad && <p className="text-xs text-warn">{i.state === "missing" ? "Not in your Satchel yet" : i.state === "expired" ? "Expired" : "Expires before your shift ends"}</p>}
                          </div>
                          {bad ? (
                            <Link href={`/doctor/documents/${i.type.id}?return=/doctor/hospitals/${h.id}`} className="inline-flex items-center rounded-full bg-violet px-3 py-1.5 text-xs font-bold text-white">Fix</Link>
                          ) : (
                            i.state === "expiring" && <StatusBadge status="expiring" small />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="min-w-0 space-y-4">
                    <div>
                      <p className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">Read before you start</p>
                      <div className="space-y-2">
                        {mustRead.map((p) => {
                          const ok = chk.acknowledged.includes(p.id);
                          return (
                            <button key={p.id} onClick={() => setReading(p.id)} className="lg flex w-full cursor-pointer items-center gap-3 p-4 text-left">
                              <span className={cn("flex size-9 items-center justify-center rounded-2xl", ok ? "bg-ok text-white" : "bg-lavender-mist text-violet-ink")}>{ok ? <Check className="size-4" strokeWidth={3} /> : <BookOpen className="size-4" />}</span>
                              <span className="flex-1 text-sm font-semibold">{p.title}</span>
                              <ChevronRight className="size-4 text-slate-300" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {chk.submitted ? (
                      <div className="flex items-center gap-3 rounded-3xl bg-warn-fill p-4 ring-1 ring-warn/25">
                        <Clock className="size-6 text-warn" />
                        <p className="text-sm"><span className="font-bold">Pack submitted.</span> {h.short} reviews only what&rsquo;s flagged, then the committee signs off.</p>
                      </div>
                    ) : (
                      <Button
                        size="lg"
                        className="w-full"
                        disabled={!canSubmit}
                        onClick={() => {
                          submitChecklist(chk.id);
                          toast(`Pack sent to ${h.short}`);
                        }}
                      >
                        <Send className="size-4" /> Submit my pack
                      </Button>
                    )}
                  </div>
                </div>

              </>
            )}
          </div>
        )}

        {tab === "protocols" && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(q);
              }}
              className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-soft ring-1 ring-line focus-within:ring-violet"
            >
              <Search className="size-4 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Ask ${h.short}'s protocols`} aria-label="Ask the protocols" className="h-9 min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
              <Button size="sm" type="submit">Ask</Button>
            </form>
            <div className="flex flex-wrap gap-2">
              {["Who do I call when a patient deteriorates?", "Needlestick injury", "Where is the spill kit?", "How do I transfer a patient?"].map((s) => (
                <button key={s} onClick={() => ask(s)} className="shrink-0 cursor-pointer rounded-full bg-white px-3.5 py-2 text-[13px] font-medium shadow-soft ring-1 ring-line hover:ring-violet/40">{s}</button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              {answer && (
                <motion.div key={q} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="lg p-4">
                  {answer === "none" ? (
                    <p className="flex items-start gap-2 text-sm"><FileSearch className="mt-0.5 size-4 shrink-0 text-muted" /> <span><span className="font-semibold">Not found in {h.short}&rsquo;s protocols.</span> Rather than guess, ask the nurse in charge.</span></p>
                  ) : (
                    <>
                      <p className="text-[15px] leading-relaxed">{answer.answer}</p>
                      <button onClick={() => setReading(answer.protocolId)} className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-lavender-mist px-3 py-1.5 text-xs font-bold text-violet-ink">
                        <BookOpen className="size-3.5" /> Source: {answer.title}, page {answer.page}
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="lg overflow-hidden">
              {h.protocols.map((p) => (
                <button key={p.id} onClick={() => setReading(p.id)} className="flex w-full cursor-pointer items-center gap-3 border-b border-line px-4 py-3.5 text-left last:border-0 hover:bg-slate-50">
                  <BookOpen className="size-4 text-violet-ink" />
                  <span className="flex-1 text-sm font-semibold">{p.title}</span>
                  <span className="text-xs text-muted">{p.pages.length} pages</span>
                </button>
              ))}
            </div>
            <p className="px-1 text-xs text-muted">Answers only come from this hospital&rsquo;s documents and always show the source page. Demo protocols are fictional.</p>
          </div>
        )}

        {tab === "first" && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div className="lg overflow-hidden">
              {h.firstDay.map((f) => (
                <div key={f.label} className="border-b border-line px-4 py-3 last:border-0">
                  <p className="text-xs font-semibold text-muted">{f.label}</p>
                  <p className="text-[14px] font-medium">{f.value}</p>
                </div>
              ))}
            </div>
            <div className="lg overflow-hidden">
              {h.contacts.map((c) => (
                <div key={c.role} className="flex justify-between gap-3 border-b border-line px-4 py-3 text-sm last:border-0">
                  <span className="text-muted">{c.role}</span>
                  <span className="text-right font-semibold">{c.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Sheet open={!!readingP} onClose={() => setReading(null)} title={readingP?.title}>
        {readingP && (
          <div className="space-y-4">
            {readingP.pages.map((pg) => (
              <div key={pg.page} className="rounded-2xl bg-slate-50 p-4">
                <p className="mb-1 text-[11px] font-bold tracking-wide text-muted uppercase">Page {pg.page}</p>
                <p className="text-[15px] leading-relaxed">{pg.text}</p>
              </div>
            ))}
            {chk && readingP.mustRead && !chk.acknowledged.includes(readingP.id) && (
              <Button
                className="w-full"
                onClick={() => {
                  acknowledge(chk.id, readingP.id);
                  toast("Marked as read");
                  setReading(null);
                }}
              >
                <Check className="size-4" /> I&rsquo;ve read this
              </Button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
