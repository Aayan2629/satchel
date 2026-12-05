"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ClipboardCopy, MessageSquare, Phone, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/Toaster";
import { cn } from "@/components/ui";
import { FLOW, STAGES, currentStage, portalFields, recordNote, tracker, transferContacts, type Contact } from "@/lib/flow";
import { useStore } from "@/lib/store";
import type { Doctor, Hospital, TransferTicket } from "@/lib/types";

const time = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }) : "");

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(`${what} copied`);
  } catch {
    toast("Couldn't copy. Select the text instead", "info");
  }
}

// the demo never dials: it shows what would be called
function dial(c: Contact) {
  toast(`Demo: this would call ${c.name} on ${c.phone}`, "info");
}

/* FR-11.5: where the transfer is up to, the same for everyone. */
export function Tracker({ t, compact }: { t: TransferTicket; compact?: boolean }) {
  const stages = tracker(t);
  if (compact) {
    return (
      <div>
        <div className="flex gap-0.5">
          {stages.map((s) => <span key={s.stage} className={cn("h-1.5 flex-1 rounded-full transition-colors", s.at ? "bg-violet" : "bg-slate-200")} />)}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={currentStage(t)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-violet-ink">
            <Check className="size-4" strokeWidth={3} /> {currentStage(t)}
            <span className="ml-auto text-[12px] font-semibold text-muted">{stages.filter((s) => s.at).length} of {STAGES.length}</span>
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }
  return (
    <ol className="grid grid-cols-3 gap-x-2 gap-y-2.5 sm:grid-cols-4 xl:grid-cols-6">
      {stages.map((s) => (
        <li key={s.stage} className="flex items-start gap-1.5">
          <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full", s.at ? "bg-violet text-white" : "ring-1 ring-slate-300")}>{s.at && <Check className="size-2.5" strokeWidth={3.5} />}</span>
          <span className="min-w-0">
            <span className={cn("block text-[12px] leading-tight font-semibold", s.at ? "text-night" : "text-slate-400")}>{s.stage}</span>
            {s.at && <span className="block text-[11px] text-muted">{time(s.at)}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* FR-11.4a/b: the sending doctor's steps, with numbers to call and text to copy. */
export function FlowChecklist({ t, from, to, doctor }: { t: TransferTicket; from: Hospital; to: Hospital; doctor: Pick<Doctor, "name"> }) {
  const tickTask = useStore((s) => s.tickTask);
  const contacts = transferContacts(to);
  const [open, setOpen] = useState(true);
  const done = FLOW.filter((f) => t.done?.[f.id]).length;
  const fields = portalFields(t, from, to, doctor);

  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full cursor-pointer items-center gap-2 text-left text-[13px] font-bold">
        Your steps
        <span className={cn("ml-auto", done === FLOW.length ? "text-ok" : "text-muted")}>{done} of {FLOW.length} done</span>
        <ChevronDown className={cn("size-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            {FLOW.map((f) => {
              const d = t.done?.[f.id];
              const c = f.contact ? contacts[f.contact] : undefined;
              return (
                <li key={f.id} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-line">
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => tickTask(t.id, f.id, doctor.name)}
                      aria-label={d ? `Untick ${f.title}` : `Tick ${f.title}`}
                      className={cn("mt-0.5 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md transition", d ? "bg-ok text-white" : "ring-1 ring-slate-300")}
                    >
                      {d && <Check className="size-3.5" strokeWidth={3} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-[14px] leading-tight font-bold", d && "text-muted line-through decoration-1")}>{f.title}</p>
                      {d ? (
                        <p className="mt-0.5 text-[12px] font-semibold text-ok">{f.doneLabel} at {time(d.at)}</p>
                      ) : (
                        <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{f.detail}</p>
                      )}
                    </div>
                  </div>
                  {!d && c && (
                    <div className="mt-2.5 ml-7.5 flex flex-wrap items-center gap-2">
                      {f.action === "call" ? (
                        <button onClick={() => dial(c)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-night px-3 py-1.5 text-[12.5px] font-semibold text-white">
                          <Phone className="size-3.5" /> Call {c.phone}
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            tickTask(t.id, f.id, doctor.name);
                            toast(`Link sent to ${c.name}`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-night px-3 py-1.5 text-[12.5px] font-semibold text-white"
                        >
                          <MessageSquare className="size-3.5" /> Send the link
                        </button>
                      )}
                      <span className="text-[12px] text-muted">{c.name}</span>
                    </div>
                  )}
                  {!d && f.action === "copy" && (
                    <div className="mt-2.5 ml-7.5">
                      <dl className="divide-y divide-line rounded-xl bg-slate-50 text-[12.5px]">
                        {fields.map((x) => (
                          <div key={x.label} className="flex items-center gap-2 px-2.5 py-1.5">
                            <dt className="w-28 shrink-0 text-muted">{x.label}</dt>
                            <dd className="min-w-0 flex-1 truncate font-semibold">{x.value}</dd>
                            <button onClick={() => copy(x.value, x.label)} aria-label={`Copy ${x.label}`} className="cursor-pointer rounded-md p-1 text-slate-400 hover:text-violet-ink">
                              <ClipboardCopy className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </dl>
                      <button onClick={() => copy(fields.map((x) => `${x.label}: ${x.value}`).join("\n"), "Portal fields")} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-violet-ink">
                        <ClipboardCopy className="size-3.5" /> Copy all fields
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
            <li className="mt-2">
              <button onClick={() => copy(recordNote(t, from, to), "Note for the medical record")} className="inline-flex cursor-pointer items-center gap-1.5 px-1 text-[12.5px] font-semibold text-violet-ink">
                <ClipboardCopy className="size-3.5" /> Copy a note for the medical record
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* NFR-16: if anything fails, the normal phone process carries on. */
export function ContactsCard({ to, className }: { to: Hospital; className?: string }) {
  const contacts = Object.values(transferContacts(to));
  return (
    <div className={cn("rounded-2xl bg-white/70 p-3 ring-1 ring-line", className)}>
      <p className="flex items-center gap-1.5 text-[13px] font-bold"><Users className="size-4 text-violet-ink" /> Contacts</p>
      <ul className="mt-2 space-y-1.5">
        {contacts.map((c) => (
          <li key={c.role} className="flex items-center gap-2 text-[12.5px]">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{c.role}</span>
              <span className="block truncate text-muted">{c.name} · {c.phone}</span>
            </span>
            <button onClick={() => dial(c)} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold text-violet-ink ring-1 ring-line hover:ring-violet/40">
              <Phone className="size-3" /> Call manually
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
