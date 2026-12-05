import type { CallOutcome, CallTarget, Doctor, FlowTask, Hospital, TransferTicket } from "./types";

/* The NSW urgent (Priority 2) transfer flow, as a checklist for the sending doctor.
   Satchel only lists the steps, numbers and text to copy. Every clinical call is made by the doctor. */

export type { FlowTask };

export interface Contact {
  role: string;
  name: string;
  phone: string;
}

// numbers are fictional (02 5550 range), except the ACC line from the PRD, which the demo never dials
export function transferContacts(to: Hospital): Record<"advice" | "acc" | "icu" | "bedManager" | "ward" | "escalation", Contact> {
  const n = (k: number) => `02 5550 ${String(1000 + ((to.hue * 37 + k * 211) % 9000)).padStart(4, "0")}`;
  return {
    advice: { role: "Critical care advice", name: `${to.district} critical care advice line`, phone: n(1) },
    acc: { role: "Aeromedical Control Centre", name: "NSW Aeromedical Control Centre", phone: "1800 650 004" },
    icu: { role: "ICU on call", name: `${to.short} ICU registrar on call`, phone: n(2) },
    bedManager: { role: "Bed manager", name: `${to.short} patient flow team`, phone: n(3) },
    ward: { role: "Nurse in charge", name: `${to.short} receiving ward nurse in charge`, phone: n(4) },
    escalation: { role: "Escalation", name: `${to.short} ICU director on call`, phone: n(5) },
  };
}

export interface FlowItem {
  id: FlowTask;
  title: string;
  detail: string;
  action: "call" | "message" | "copy" | "remind";
  contact?: keyof ReturnType<typeof transferContacts>;
  doneLabel: string;
}

export const FLOW: FlowItem[] = [
  { id: "advice", title: "Get critical care advice", detail: "The advice line has the link to the ticket. Call if you need to talk it through.", action: "call", contact: "advice", doneLabel: "Advice sought" },
  { id: "acc", title: "Call the Aeromedical Control Centre", detail: "The handover is written, so it's about a 2-minute call. You can ask for a conference call with the ICU and the retrieval consultant.", action: "call", contact: "acc", doneLabel: "ACC called" },
  { id: "bedManager", title: "Tell the bed manager", detail: "Sends the bed manager a message with the link to the ticket.", action: "message", contact: "bedManager", doneLabel: "Bed manager notified" },
  { id: "portal", title: "Submit in the Patient Flow Portal", detail: "Copy the fields below into the Portal's inter-hospital transfer request, check them and submit there.", action: "copy", doneLabel: "Portal submitted" },
  { id: "family", title: "Tell the patient's family", detail: "Satchel stores nothing about the family.", action: "remind", doneLabel: "Family told" },
];

// the patient can't leave until the Portal request is in and the family has been told
export const BEFORE_LEAVING: FlowTask[] = ["portal", "family"];
export const stillToDo = (t: Pick<TransferTicket, "done">) => FLOW.filter((f) => BEFORE_LEAVING.includes(f.id) && !t.done?.[f.id]);

// FR-11.5: the shared tracker everyone sees
export const STAGES = [
  "Drafted",
  "Approved",
  "Advice sought",
  "Accepted by ICU",
  "ACC called",
  "Bed manager notified",
  "Portal submitted",
  "Family told",
  "Handover signed",
  "On the way",
  "Arrived",
  "Closed",
] as const;
export type Stage = (typeof STAGES)[number];

export function tracker(t: TransferTicket): { stage: Stage; at?: string; by?: string }[] {
  const atStep = (s: number) => t.timeline.find((x) => x.step === s)?.at ?? (t.step >= s ? t.createdAt : undefined);
  const task = (k: FlowTask) => t.done?.[k];
  return [
    { stage: "Drafted", at: t.createdAt },
    { stage: "Approved", at: t.approvedAt ?? t.createdAt, by: t.approvedBy },
    { stage: "Advice sought", ...task("advice") },
    { stage: "Accepted by ICU", at: t.accepted?.at ?? atStep(1), by: t.accepted?.by },
    { stage: "ACC called", ...task("acc") },
    { stage: "Bed manager notified", ...task("bedManager") },
    { stage: "Portal submitted", ...task("portal") },
    { stage: "Family told", ...task("family") },
    { stage: "Handover signed", at: t.handover?.sending && t.handover.retrieval ? [t.handover.sending.at, t.handover.retrieval.at].sort()[1] : atStep(4) },
    { stage: "On the way", at: atStep(4) },
    { stage: "Arrived", at: t.arrived?.at ?? atStep(5), by: t.arrived?.by },
    { stage: "Closed", at: t.closed ? atStep(6) : undefined },
  ];
}

// the latest stage reached, for one-line summaries
export function currentStage(t: TransferTicket): Stage {
  const done = tracker(t).filter((s) => s.at);
  return done[done.length - 1].stage;
}

const time = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }) : "");

// pre-filled fields for the Patient Flow Portal's inter-hospital transfer request
export function portalFields(t: TransferTicket, from: Hospital, to: Hospital, doctor?: Pick<Doctor, "name">): { label: string; value: string }[] {
  return [
    { label: "Sending facility", value: from.name },
    { label: "Receiving facility", value: to.name },
    { label: "Referring doctor", value: doctor?.name ?? "" },
    { label: "Sending reference", value: t.ref },
    { label: "Urgency", value: t.urgency },
    { label: "Age range", value: t.ageRange },
    { label: "Main problem", value: t.problem },
    { label: "Bed type", value: t.bedType },
    { label: "Needs", value: t.needs.join(", ") },
    { label: "Transport", value: t.transport },
  ];
}

// a note ready to paste into the medical record
export function recordNote(t: TransferTicket, from: Hospital, to: Hospital): string {
  const lines = [
    `Inter-hospital transfer ${t.ref}: ${from.name} to ${to.name}. ${t.urgency}.`,
    t.approvedBy ? `ISBAR handover approved by ${t.approvedBy} at ${time(t.approvedAt)}.` : "",
    t.accepted ? `Accepted by ${t.accepted.by} at ${to.short} at ${time(t.accepted.at)}. Agreed to transfer within ${mins(t.accepted.withinMins)}.` : "",
    ...FLOW.filter((f) => t.done?.[f.id]).map((f) => `${f.doneLabel} at ${time(t.done![f.id]!.at)}.`),
    t.handover?.sending ? `Bedside handover signed by ${t.handover.sending.by} (sending team) at ${time(t.handover.sending.at)}.` : "",
    t.handover?.retrieval ? `Bedside handover signed by ${t.handover.retrieval.by} (retrieval team) at ${time(t.handover.retrieval.at)}.` : "",
    t.arrived ? `Arrived at ${to.short}, confirmed by ${t.arrived.by} at ${time(t.arrived.at)}.` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

export const mins = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`);

// timeframes the receiving ICU doctor can agree to
export const TIMEFRAMES = [30, 60, 120, 240];

// how long to wait for the ICU to accept before nudging. Short so the demo shows the nudge
export const ACCEPT_WITHIN: Record<TransferTicket["urgency"], number> = { Immediate: 2, Urgent: 5, "Semi-urgent": 15 };

// FR-11.6: what is overdue, if anything
export function overdue(t: TransferTicket, nowMs: number): { kind: "accept" | "timeframe"; late: number } | null {
  if (t.closed) return null;
  const since = (iso: string) => Math.floor((nowMs - new Date(iso).getTime()) / 60000);
  if (t.step === 0) {
    const waited = since(t.movedAt ?? t.approvedAt ?? t.createdAt);
    return waited >= ACCEPT_WITHIN[t.urgency] ? { kind: "accept", late: waited } : null;
  }
  if (t.accepted && t.step < 4) {
    const waited = since(t.accepted.at);
    return waited >= t.accepted.withinMins ? { kind: "timeframe", late: waited - t.accepted.withinMins } : null;
  }
  return null;
}

// how long the bed manager or ward has to acknowledge before Satchel offers a follow-up call. Short for the demo
export const ACK_WITHIN = 1;

// NFR-12: no AI call until both doctors have approved, and only to the bed manager or ward (never the advice line, ICU or ACC)
export function callTargets(t: TransferTicket, nowMs: number): CallTarget[] {
  if (t.closed || !t.approvedAt || !t.accepted) return [];
  const since = { bedManager: t.done?.bedManager?.at, ward: t.accepted.at };
  return (["bedManager", "ward"] as const).filter((k) => {
    const at = since[k];
    if (!at || t.ack?.[k]) return false;
    const answered = t.calls?.some((c) => c.to === k && c.outcome !== "confirmed");
    return !answered && (nowMs - new Date(at).getTime()) / 60000 >= ACK_WITHIN;
  });
}

type Line = { who: "satchel" | "them"; text: string };

// FR-13.0, 13.2, 13.4: says it's automated first, reads only the de-identified ticket, never answers clinical questions
export function callScript(t: TransferTicket, from: Hospital, to: Hospital, doctor: Pick<Doctor, "name">, target: CallTarget): { spokeTo: string; opening: Line[]; replies: Record<CallOutcome, Line[]> } {
  const c = transferContacts(to);
  const spokeTo = target === "bedManager" ? c.bedManager.name : c.ward.name;
  const bed = `${/^[AEIOU]/.test(t.bedType) ? "an" : "a"} ${t.bedType.toLowerCase()} bed`;
  const ask = target === "bedManager" ? `Can you confirm you've seen the ticket and have ${bed} for this patient?` : `Can you confirm the ward has seen the ticket and is ready to receive this patient?`;
  return {
    spokeTo,
    opening: [
      { who: "satchel", text: `Hello, this is an automated call from Satchel, on behalf of ${doctor.name} at ${from.name}. This call is not recorded.` },
      { who: "satchel", text: `It's about transfer ${t.ref} to ${to.name}. ${t.urgency}. A patient aged ${t.ageRange} with ${t.problem.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())}, needing ${bed}.${t.accepted ? ` Your ICU agreed to transfer within ${mins(t.accepted.withinMins)}.` : ""}` },
      { who: "satchel", text: ask },
    ],
    replies: {
      confirmed: [
        { who: "them", text: target === "bedManager" ? "Yes, we've got the bed. It's ready." : "Yes, we've seen it. We're ready." },
        { who: "satchel", text: `Thank you. I've updated the tracker and let ${doctor.name} know. Goodbye.` },
      ],
      no: [
        { who: "them", text: "No, we don't have a bed right now." },
        { who: "satchel", text: `Thank you. I'll tell ${doctor.name} straight away so they can call you. Goodbye.` },
      ],
      clinical: [
        { who: "them", text: "What are the latest obs? Do they need anything before they come?" },
        { who: "satchel", text: `I can't answer clinical questions. ${doctor.name} will call you back shortly. Goodbye.` },
      ],
    },
  };
}
