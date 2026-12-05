import type { StructuredTicket } from "./ai-mock";
import type { Doctor, HandoverGap, Hospital, Isbar, IsbarSection, TransferTicket } from "./types";

/* Builds the ISBAR handover for a transfer and checks it for gaps.
   Gaps are only things missing from the handover. Nothing here suggests treatment. */

export const ISBAR: { key: "identify" | IsbarSection; letter: string; title: string; hint: string }[] = [
  { key: "identify", letter: "I", title: "Identify", hint: "Who is sending, to whom, and the reference" },
  { key: "situation", letter: "S", title: "Situation", hint: "What is happening now" },
  { key: "background", letter: "B", title: "Background", hint: "History, medicines given, allergies" },
  { key: "assessment", letter: "A", title: "Assessment", hint: "Latest obs and findings" },
  { key: "recommendation", letter: "R", title: "Recommendation", hint: "What the patient needs and how fast" },
];

// the de-identified parts of a patient record that may leave the hospital
export interface RecordForHandover {
  ageRange: string;
  sex: "M" | "F";
  condition: string;
  summary: string;
  vitals: { label: string; value: string }[];
  obsAt?: string;
  findings: string[];
  meds: string[];
  allergies?: string;
  weightKg?: number;
  reason: string;
  needService: string;
  child: boolean;
}

export function ageRange(age: number) {
  if (age < 1) return "Infant";
  if (age < 16) return `Child, ${Math.floor(age / 5) * 5} to ${Math.floor(age / 5) * 5 + 4}`;
  return `${Math.floor(age / 10) * 10} to ${Math.floor(age / 10) * 10 + 9}`;
}

// Identify comes from the ticket, never from the patient
export function identifyLines(t: { from: Hospital; to?: Hospital; doctor?: Pick<Doctor, "name">; ref: string; urgency: TransferTicket["urgency"] }) {
  return [
    `From ${t.from.name}${t.doctor ? `, ${t.doctor.name}` : ""}`,
    `To ${t.to ? t.to.name : "the referral hospital"}`,
    `Reference ${t.ref} · ${t.urgency}`,
  ];
}

// lower-cases the first letter unless it starts an acronym (ICU, STEMI)
const lc = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const ageWords = (range: string) => (range === "Infant" ? "infant" : range.startsWith("Child, ") ? `child aged ${range.slice(7)}` : /^\d/.test(range) ? `aged ${range}` : range.toLowerCase());

// the ticket keeps only what kind of thing was removed, never the removed text itself
const KINDS = ["Name", "MRN", "Date of birth", "Address", "Medicare number", "ID number"];
export function redactionKinds(removed: string[]): string[] {
  const kinds = removed.map((r) =>
    KINDS.includes(r) ? r : /medicare/i.test(r) ? "Medicare number" : /\bMRN\b/i.test(r) ? "MRN" : /born|\d{1,2}\/\d{1,2}\/\d{2,4}|\b(19|20)\d{2}\b/i.test(r) ? "Date of birth" : /\d{4,}/.test(r) ? "ID number" : "Name",
  );
  return [...new Set(kinds)];
}

const sentence = (s: string) => (s ? s.trim().replace(/\s+/g, " ").replace(/([^.!?])$/, "$1.") : "");

export function buildHandover(ticket: StructuredTicket, record: RecordForHandover | null, note: string): Isbar {
  if (record) {
    const sex = record.sex === "M" ? "Male" : "Female";
    const obs = record.vitals.map((v) => `${v.label} ${v.value}`).join(", ");
    return {
      situation: [`${sex} ${ageWords(record.ageRange)} with ${lc(record.condition)}.`, sentence(record.summary), note && `Doctor's note: ${sentence(note)}`].filter(Boolean).join(" "),
      background: [
        record.meds.length ? `Given so far: ${record.meds.join(", ")}.` : "No medicines given yet.",
        record.allergies ? `Allergies: ${record.allergies}.` : "",
        record.weightKg ? `Weight ${record.weightKg} kg.` : "",
      ].filter(Boolean).join(" "),
      assessment: [`Latest obs${record.obsAt ? ` at ${record.obsAt}` : ""}: ${obs}.`, record.findings.map(sentence).join(" ")].join(" "),
      recommendation: [sentence(record.reason), `Needs ${lc(record.needService)} and a${/^[AEIOU]/.test(ticket.bedType) ? "n" : ""} ${lc(ticket.bedType)} bed. ${ticket.transport}.`].join(" "),
    };
  }
  // from the doctor's words only
  return {
    situation: [`${ticket.problem}, ${ageWords(ticket.ageRange)}.`, sentence(note)].join(" "),
    background: "",
    assessment: "",
    recommendation: `Needs ${ticket.needs.map(lc).join(", ")} and a${/^[AEIOU]/.test(ticket.bedType) ? "n" : ""} ${lc(ticket.bedType)} bed. ${ticket.transport}.`,
  };
}

const OBS = /\b(hr|heart rate|pulse|bp|blood pressure|sats|spo2|o2|resp(iratory)? rate|rr|gcs|temp)\b[^.]*\d/i;
const MEDS = /\b(given|gave|started|commenced|loaded|on (?:oxygen|\d)|aspirin|heparin|fluids|antibiotic)/i;
const ALLERGY = /\b(allerg|nkda|nka|no known)/i;
const WEIGHT = /\b\d{1,3}\s?(kg|kilo)/i;

// the same rules run with or without the AI, so the demo always flags real gaps
export function findGaps(record: RecordForHandover | null, note: string, ticket: StructuredTicket): HandoverGap[] {
  const gaps: HandoverGap[] = [];
  const child = record ? record.child : /child|paed|baby|infant/i.test(ticket.ageRange + " " + note);
  const has = (re: RegExp) => re.test(note);

  if (record ? !record.allergies && !has(ALLERGY) : !has(ALLERGY))
    gaps.push({ id: "allergies", label: "Allergies not stated", section: "background", prompt: "Allergies, or nil known" });
  if (record ? !record.obsAt && !has(/\b\d{1,2}[:.]\d{2}\b/) : !has(OBS))
    gaps.push({ id: "obs", label: record ? "No time on the latest obs" : "No latest obs", section: "assessment", prompt: record ? "Time of the latest obs, e.g. 08:40" : "Latest obs, e.g. HR 104, BP 98/60, SpO2 94%" });
  if (!record && !has(MEDS))
    gaps.push({ id: "meds", label: "Medicines given not stated", section: "background", prompt: "What's been given so far, or none" });
  if (child && !(record?.weightKg || has(WEIGHT)))
    gaps.push({ id: "weight", label: "Child's weight not stated", section: "background", prompt: "Weight in kg" });
  return gaps;
}

const FILLED: Record<string, (a: string) => string> = {
  allergies: (a) => `Allergies: ${a}.`,
  obs: (a) => (/^\d{1,2}[:.]\d{2}$/.test(a.trim()) ? `Obs taken at ${a.trim()}.` : `Latest obs: ${sentence(a)}`),
  meds: (a) => `Given so far: ${sentence(a)}`,
  weight: (a) => `Weight ${a.replace(/\s*kg$/i, "")} kg.`,
};

const NOT_KNOWN: Record<string, string> = { allergies: "Allergies", obs: "Latest obs", meds: "Medicines given", weight: "Weight" };

// writes the doctor's answer to a gap into its ISBAR section
export function fillGap(isbar: Isbar, gap: HandoverGap, answer: string | null): Isbar {
  const line = answer === null ? `${NOT_KNOWN[gap.id] ?? gap.label.replace(/ not stated$/, "")}: not known.` : (FILLED[gap.id] ?? ((a: string) => `${gap.label}: ${sentence(a)}`))(answer);
  const cur = isbar[gap.section].trim();
  return { ...isbar, [gap.section]: cur ? `${cur} ${line}` : line };
}
