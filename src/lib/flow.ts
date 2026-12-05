import type { Doctor, FlowTask, Hospital, TransferTicket } from "./types";

/* The NSW urgent (Priority 2) transfer flow, as a checklist for the sending doctor.
   Satchel only lists the steps, numbers and text to copy. Every clinical call is made by the doctor. */

export type { FlowTask };

export interface Contact {
  role: string;
  name: string;
  phone: string;
}

// numbers are fictional (02 5550 range), except the ACC line from the PRD, which the demo never dials
export function transferContacts(to: Hospital): Record<"advice" | "acc" | "icu" | "bedManager" | "ward", Contact> {
  const n = (k: number) => `02 5550 ${String(1000 + ((to.hue * 37 + k * 211) % 9000)).padStart(4, "0")}`;
  return {
    advice: { role: "Critical care advice", name: `${to.district} critical care advice line`, phone: n(1) },
    acc: { role: "Aeromedical Control Centre", name: "NSW Aeromedical Control Centre", phone: "1800 650 004" },
    icu: { role: "ICU on call", name: `${to.short} ICU registrar on call`, phone: n(2) },
    bedManager: { role: "Bed manager", name: `${to.short} patient flow team`, phone: n(3) },
    ward: { role: "Nurse in charge", name: `${to.short} receiving ward nurse in charge`, phone: n(4) },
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
    { stage: "Accepted by ICU", at: atStep(1) },
    { stage: "ACC called", ...task("acc") },
    { stage: "Bed manager notified", ...task("bedManager") },
    { stage: "Portal submitted", ...task("portal") },
    { stage: "Family told", ...task("family") },
    { stage: "Handover signed", at: atStep(4) },
    { stage: "On the way", at: atStep(4) },
    { stage: "Arrived", at: atStep(5) },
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
    ...FLOW.filter((f) => t.done?.[f.id]).map((f) => `${f.doneLabel} at ${time(t.done![f.id]!.at)}.`),
  ];
  return lines.filter(Boolean).join("\n");
}
