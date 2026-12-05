import { addDays, docType, sampleField } from "./data";
import type { Hospital, TransferTicket, Ward } from "./types";

/* Offline fallbacks so the demo works with no API key. The /api/ai route uses Claude when a key is set. */

export function mockExtract(typeId: string, doctor: { ahpra: string; name: string; specialty: string }) {
  const t = docType(typeId);
  const fields: Record<string, string> = {};
  t.fields.forEach((f) => (fields[f] = sampleField(typeId, f, doctor)));
  return { fields, expiry: t.hasExpiry ? addDays(365) : undefined, issuer: undefined as string | undefined, confidence: 0.96 };
}

export const DEMO_TRANSCRIPT =
  "Mr John Smith, born 4 March 1958, 67 year old man with crushing chest pain for two hours. ECG shows an inferior STEMI. We have no cath lab here. He's stable at the moment on oxygen. Needs cardiology and a coronary care bed, urgent retrieval please.";

export type StructuredTicket = Pick<TransferTicket, "urgency" | "ageRange" | "problem" | "needs" | "bedType" | "transport" | "redactions">;

// strips names, birth dates and ID numbers from spoken or typed notes
export function redact(transcript: string) {
  const redactions: string[] = [];
  let text = transcript;
  for (const p of PATTERNS) {
    text = text.replace(p, (m) => {
      redactions.push(m.trim());
      return "";
    });
  }
  return { text: text.replace(/\s+([,.])/g, "$1").replace(/^[\s,.]+/, "").replace(/\s{2,}/g, " ").trim(), redactions };
}

const PATTERNS = [
  /\b(?:Mr|Mrs|Ms|Miss|Master)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g,
  /\bnamed\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g,
  /\bborn\s+(?:on\s+)?[\w\s]*?\d{4}/gi,
  /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
  /\bMedicare(?:\s+number)?\s*[\d\s]{8,}/gi,
  /\bMRN\s*:?\s*\w+/gi,
];

export function mockStructure(transcript: string): StructuredTicket {
  const { text, redactions } = redact(transcript);
  const lower = transcript.toLowerCase();
  const ageMatch = lower.match(/(\d{1,3})\s*(?:-|\s)?\s*(?:year|yr|yo)/);
  const age = ageMatch ? parseInt(ageMatch[1]) : undefined;
  const ageRange = age === undefined ? "Adult" : age < 1 ? "Infant" : age < 16 ? `Child (${Math.floor(age / 5) * 5} to ${Math.floor(age / 5) * 5 + 4})` : `${Math.floor(age / 10) * 10} to ${Math.floor(age / 10) * 10 + 9}`;

  const urgency: StructuredTicket["urgency"] = /arrest|crash|intubat|unstable|peri-?arrest|immediate/.test(lower)
    ? "Immediate"
    : /urgent|stemi|chest pain|sepsis|stroke|bleed/.test(lower)
      ? "Urgent"
      : "Semi-urgent";

  const problems: [RegExp, string][] = [
    [/inferior stemi|stemi/, "Chest pain with STEMI on ECG"],
    [/chest pain/, "Chest pain"],
    [/stroke/, "Suspected stroke"],
    [/sepsis|septic/, "Sepsis"],
    [/fracture/, "Fracture needing surgery"],
    [/respiratory|short of breath|hypox/, "Respiratory failure"],
    [/bleed/, "Bleeding"],
  ];
  const problem = problems.find(([r]) => r.test(lower))?.[1] ?? (text.split(/[.!?]/).map((s) => s.trim()).find((s) => s.length > 8) ?? "See handover").slice(0, 90);

  const needs: string[] = [];
  if (/cardiolog|stemi|cath/.test(lower)) needs.push("Cardiology");
  if (/cath lab|pci/.test(lower) || /stemi/.test(lower)) needs.push("Cath lab");
  if (/icu|intensive/.test(lower)) needs.push("ICU");
  if (/ventilat|intubat/.test(lower)) needs.push("Ventilator");
  if (/\bct\b|scan/.test(lower)) needs.push("CT");
  if (/surg/.test(lower)) needs.push("Surgical team");
  if (/child|paed|baby/.test(lower)) needs.push("Paediatrics");
  if (/oxygen/.test(lower)) needs.push("Oxygen en route");

  let bedType: Ward["bedType"] = "Medical";
  if (/ventilat|intubat|icu|intensive/.test(lower)) bedType = "ICU";
  else if (/coronary|stemi|cardiac|chest pain/.test(lower)) bedType = "Coronary care";
  else if (/child|paed|baby/.test(lower)) bedType = "Paediatric";
  else if (/surg|fracture/.test(lower)) bedType = "Surgical";

  const transport = /road/.test(lower) ? "Road ambulance" : urgency === "Semi-urgent" ? "Road ambulance" : "Aeromedical retrieval (fixed wing)";
  return { urgency, ageRange, problem, needs: needs.length ? needs : ["General medical review"], bedType, transport, redactions };
}

const STOP = new Set("a an the is are do does what how when where who which i we our to of in on for at with and or if my me it be can should after before".split(" "));

export function searchProtocols(hospital: Hospital, query: string) {
  const terms = query.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t));
  if (!terms.length) return null;
  let best: { protocol: Hospital["protocols"][number]; page: number; text: string; score: number } | null = null;
  for (const p of hospital.protocols) {
    for (const pg of p.pages) {
      const hay = (p.title + " " + pg.text).toLowerCase();
      let score = 0;
      for (const t of terms) {
        const stem = t.replace(/(ing|ed|es|s)$/, "");
        if (hay.includes(t)) score += 2;
        else if (stem.length > 3 && hay.includes(stem)) score += 1;
      }
      if (!best || score > best.score) best = { protocol: p, page: pg.page, text: pg.text, score };
    }
  }
  if (!best || best.score < 2) return null;
  // pick the sentences that match best
  const sentences = best.text.split(/(?<=[.!?])\s+/);
  const ranked = sentences
    .map((s, i) => ({ s, i, n: terms.filter((t) => s.toLowerCase().includes(t.replace(/(ing|ed|es|s)$/, ""))).length }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, 2)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
  return { answer: ranked.join(" "), title: best.protocol.title, page: best.page, protocolId: best.protocol.id };
}
