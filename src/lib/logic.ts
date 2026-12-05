import { DOC_TYPES, docType } from "./data";
import type { Doctor, DoctorDocument, DocStatus, Hospital, Shift } from "./types";

export const today = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
};

export function daysUntil(date: string) {
  const d = new Date(date + "T12:00:00");
  return Math.round((d.getTime() - today().getTime()) / 86400000);
}

export function fmtDate(date: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-AU", opts);
}

export function docStatus(doc?: DoctorDocument, on?: string): DocStatus {
  if (!doc) return "missing";
  if (!doc.expiry) return "verified";
  const ref = on ? new Date(on + "T12:00:00") : today();
  const left = Math.round((new Date(doc.expiry + "T12:00:00").getTime() - ref.getTime()) / 86400000);
  if (left < 0) return "expired";
  if (!on && left <= 90) return "expiring";
  return "verified";
}

export function doctorDocs(docs: DoctorDocument[], doctorId: string) {
  return docs.filter((d) => d.doctorId === doctorId);
}

export function findDoc(docs: DoctorDocument[], doctorId: string, typeId: string) {
  return docs.find((d) => d.doctorId === doctorId && d.typeId === typeId);
}

export function profileProgress(docs: DoctorDocument[], doctorId: string) {
  const required = DOC_TYPES.filter((t) => t.required);
  const optional = DOC_TYPES.filter((t) => !t.required);
  const ok = (id: string) => {
    const s = docStatus(findDoc(docs, doctorId, id));
    return s === "verified" || s === "expiring";
  };
  const reqDone = required.filter((t) => ok(t.id)).length;
  const optDone = optional.filter((t) => ok(t.id)).length;
  return { reqDone, reqTotal: required.length, optDone, optTotal: optional.length };
}

/* items a hospital needs, checked against the doctor's satchel, valid until a given date */
export function checklistItems(docs: DoctorDocument[], doctorId: string, hospital: Hospital, validUntil?: string) {
  return hospital.requiredDocs.map((id) => {
    const doc = findDoc(docs, doctorId, id);
    const now = docStatus(doc);
    const atShift = validUntil ? docStatus(doc, validUntil) : now;
    let state: "ok" | "expiring" | "expires-before-shift" | "expired" | "missing" = "ok";
    if (now === "missing") state = "missing";
    else if (now === "expired") state = "expired";
    else if (atShift === "expired") state = "expires-before-shift";
    else if (now === "expiring") state = "expiring";
    return { type: docType(id), doc, state };
  });
}

export function readyFor(docs: DoctorDocument[], doctorId: string, hospital: Hospital, validUntil?: string) {
  return checklistItems(docs, doctorId, hospital, validUntil).every((i) => i.state === "ok" || i.state === "expiring");
}

// small hospitals stabilise and send on; they never receive transfers from other hospitals
export const isSmallHospital = (h: Hospital) => /small|multipurpose/i.test(h.type);

// where a transfer from this hospital may go: its referral hospital, then that hospital's referral
// (the backups), then any other larger hospital by distance. Never a small hospital.
export function transferTargets(from: Hospital, hospitals: Hospital[]): Hospital[] {
  const byId = new Map(hospitals.map((h) => [h.id, h]));
  const chain: Hospital[] = [];
  for (let id = from.referralId; id && !chain.some((h) => h.id === id) && id !== from.id; id = byId.get(id)?.referralId) {
    const h = byId.get(id);
    if (!h) break;
    if (!isSmallHospital(h)) chain.push(h);
  }
  const rest = hospitals
    .filter((h) => h.id !== from.id && !isSmallHospital(h) && !chain.includes(h))
    .sort((a, b) => km(from, a) - km(from, b));
  return [...chain, ...rest];
}

export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
}

export interface Weights {
  specialty: number;
  distance: number;
  availability: number;
  credentials: number;
  history: number;
  training: number;
}

export const DEFAULT_WEIGHTS: Weights = { specialty: 30, distance: 25, availability: 20, credentials: 15, history: 5, training: 5 };

export interface MatchResult {
  doctor: Doctor;
  score: number;
  distance: number;
  free: "free" | "busy" | "unknown";
  ready: boolean;
  reason: string;
  parts: { label: string; value: number; max: number }[];
}

/* weighted match score: deterministic and explainable */
export function scoreDoctor(doctor: Doctor, shift: Pick<Shift, "specialty" | "date" | "hospitalId">, hospital: Hospital, docs: DoctorDocument[], w: Weights = DEFAULT_WEIGHTS): MatchResult {
  const distance = km(doctor, hospital);
  const spec = doctor.specialty === shift.specialty ? 1 : doctor.specialties.includes(shift.specialty) ? 0.7 : 0;
  const dist = Math.max(0, 1 - distance / 900);
  const freeState = ((doctor.availability[shift.date] as "free" | "busy" | undefined) ?? "unknown") as "free" | "busy" | "unknown";
  const avail = freeState === "free" ? 1 : freeState === "unknown" ? 0.35 : 0;
  const items = checklistItems(docs, doctor.id, hospital, shift.date);
  const ready = items.every((i) => i.state === "ok" || i.state === "expiring");
  const renewalOnly = !ready && items.every((i) => i.state !== "missing" && i.state !== "expired");
  const history = doctor.workedAt.includes(hospital.id) ? 1 : 0;
  const training = doctor.trainingDone.includes(hospital.id) ? 1 : 0;
  const parts = [
    { label: "Specialty", value: spec * w.specialty, max: w.specialty },
    { label: "Distance", value: dist * w.distance, max: w.distance },
    { label: "Availability", value: avail * w.availability, max: w.availability },
    { label: "Credentials", value: (ready ? 1 : renewalOnly ? 0.6 : 0.2) * w.credentials, max: w.credentials },
    { label: "Worked here", value: history * w.history, max: w.history },
    { label: "Training", value: training * w.training, max: w.training },
  ];
  const total = parts.reduce((a, p) => a + p.max, 0) || 1;
  const score = Math.round((parts.reduce((a, p) => a + p.value, 0) / total) * 100);
  const bits: string[] = [];
  if (spec === 1) bits.push(shift.specialty);
  else if (spec > 0) bits.push(`also does ${shift.specialty.toLowerCase()}`);
  else bits.push(`${doctor.specialty} (not ${shift.specialty.toLowerCase()})`);
  bits.push(`${distance} km away`);
  if (freeState === "free") bits.push("free that day");
  if (freeState === "busy") bits.push("busy that day");
  bits.push(ready ? "ready to start" : renewalOnly ? "one renewal due" : "paperwork needed");
  if (history) bits.push("worked here before");
  return { doctor, score, distance, free: freeState, ready, reason: bits.join(", "), parts };
}

/* Gale-Shapley deferred acceptance: shifts (hospitals) propose to doctors.
   Each doctor holds at most one shift. Result is stable: no shift and doctor both prefer each other over their match. */
export function galeShapley(
  shifts: Shift[],
  doctors: Doctor[],
  hospitals: Hospital[],
  docs: DoctorDocument[],
): { pairs: { shift: Shift; doctor: Doctor; score: number; reason: string }[]; unmatched: Shift[]; proposals: number; log: string[] } {
  const H = (id: string) => hospitals.find((h) => h.id === id)!;
  const eligible = doctors.filter((d) => d.available);
  // shift preference: doctors ranked by match score (only reasonable fits)
  const prefs = new Map<string, MatchResult[]>();
  for (const s of shifts) {
    const ranked = eligible
      .map((d) => scoreDoctor(d, s, H(s.hospitalId), docs))
      .filter((r) => r.free !== "busy" && r.parts[0].value > 0 && r.distance <= r.doctor.maxKm)
      .sort((a, b) => b.score - a.score);
    prefs.set(s.id, ranked);
  }
  // doctor preference over shifts: pay minus a travel penalty, must meet their minimum rate
  const docUtility = (d: Doctor, s: Shift) => (s.rate < d.minRate ? -Infinity : s.rate - km(d, H(s.hospitalId)) * 0.05 + (d.workedAt.includes(s.hospitalId) ? 5 : 0));
  const holding = new Map<string, string>(); // doctorId -> shiftId
  const next = new Map<string, number>(shifts.map((s) => [s.id, 0]));
  const free = [...shifts];
  let proposals = 0;
  const log: string[] = [];
  while (free.length) {
    const s = free.shift()!;
    const list = prefs.get(s.id)!;
    const i = next.get(s.id)!;
    if (i >= list.length) continue;
    next.set(s.id, i + 1);
    const d = list[i].doctor;
    proposals++;
    if (docUtility(d, s) === -Infinity) {
      log.push(`${H(s.hospitalId).short} asks ${d.name}: rate too low, declined`);
      free.push(s);
      continue;
    }
    const current = holding.get(d.id);
    if (!current) {
      holding.set(d.id, s.id);
      log.push(`${H(s.hospitalId).short} asks ${d.name}: held`);
    } else {
      const cs = shifts.find((x) => x.id === current)!;
      if (docUtility(d, s) > docUtility(d, cs)) {
        holding.set(d.id, s.id);
        free.push(cs);
        log.push(`${H(s.hospitalId).short} asks ${d.name}: swaps from ${H(cs.hospitalId).short}`);
      } else {
        free.push(s);
        log.push(`${H(s.hospitalId).short} asks ${d.name}: prefers ${H(cs.hospitalId).short}`);
      }
    }
  }
  const pairs = [...holding.entries()].map(([docId, shiftId]) => {
    const shift = shifts.find((s) => s.id === shiftId)!;
    const r = prefs.get(shiftId)!.find((x) => x.doctor.id === docId)!;
    return { shift, doctor: r.doctor, score: r.score, reason: r.reason };
  });
  const matched = new Set(pairs.map((p) => p.shift.id));
  return { pairs, unmatched: shifts.filter((s) => !matched.has(s.id)), proposals, log };
}

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
