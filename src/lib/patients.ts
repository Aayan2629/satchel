import { km, transferTargets } from "./logic";
import type { Hospital, TransferTicket, Ward } from "./types";

// a clock time some minutes before now, so sample obs and arrival times stay recent whenever the demo runs
export const clockAgo = (mins: number) =>
  new Date(Date.now() - mins * 60000).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false });

// sample patients, as if read from each small hospital's own patient system
export interface Patient {
  id: string;
  hospitalId: string;
  bed: string;
  initials: string;
  age: number;
  sex: "M" | "F";
  condition: string;
  summary: string;
  arrived: string;
  vitals: { label: string; value: string; flag?: boolean }[];
  obsAt?: string; // time of the latest obs; missing when not recorded
  findings: string[];
  meds: string[]; // given so far
  allergies?: string; // missing when not recorded
  weightKg?: number;
  needService: string;
  gap: "Equipment" | "Specialist" | "No beds" | "Surgery";
  reason: string;
  bedType: TransferTicket["bedType"];
  urgency: TransferTicket["urgency"];
  windowMins?: number;
  team: string[];
}

export const PATIENTS: Patient[] = [
  {
    id: "p0", hospitalId: "bourke", bed: "Resus 1", initials: "MC", age: 34, sex: "M", arrived: clockAgo(52),
    condition: "Multi-system trauma (high-speed MVA)",
    summary: "Single-vehicle rollover on Mitchell Hwy. Haemorrhagic shock, positive FAST, unstable pelvis and open left tibial fracture.",
    vitals: [{ label: "HR", value: "126", flag: true }, { label: "BP", value: "88/54", flag: true }, { label: "SpO2", value: "93%", flag: true }, { label: "GCS", value: "13", flag: true }],
    obsAt: clockAgo(6),
    findings: ["FAST positive in Morrison's pouch (free intra-abdominal fluid)", "Pelvic binder applied · Right chest reduced air entry, needle decompressed", "Open left tibial fracture splinted and dressed · Lactate 4.8 mmol/L"],
    meds: ["2 units O-negative packed red cells transfused", "Tranexamic acid 1 g IV bolus + infusion running", "IV fentanyl 100 mcg titrated · IV cephazolin 2 g"],
    allergies: "Nil known (confirmed with next of kin)",
    needService: "General surgery", gap: "Surgery",
    reason: "No CT scanner, surgical theatre or ICU at Bourke. Suspected splenic injury and unstable pelvis need urgent trauma surgery and intensive care.",
    bedType: "ICU", urgency: "Immediate", windowMins: 120,
    team: ["Trauma team leader", "General surgeon", "ICU registrar & bed", "CT & theatre standby"],
  },
  {
    id: "p1", hospitalId: "bourke", bed: "ED 2", initials: "JS", age: 67, sex: "M", arrived: clockAgo(70),
    condition: "Heart attack (STEMI)",
    summary: "Crushing chest pain for 2 hours. ECG shows an inferior STEMI.",
    vitals: [{ label: "HR", value: "104", flag: true }, { label: "BP", value: "98/60", flag: true }, { label: "SpO2", value: "94%" }, { label: "Pain", value: "8/10", flag: true }],
    obsAt: clockAgo(10),
    findings: ["ST elevation II, III, aVF", "Troponin rising"],
    meds: ["Aspirin 300 mg", "Heparin 5,000 units IV"],
    needService: "Cardiac cath lab", gap: "Equipment",
    reason: "Bourke has no cath lab. He needs a stent within 120 minutes of the ECG.",
    bedType: "Coronary care", urgency: "Immediate", windowMins: 120,
    team: ["Interventional cardiologist", "Cath lab team", "CCU nurse", "ED resus bay"],
  },
  {
    id: "p2", hospitalId: "bourke", bed: "Bed 4", initials: "MT", age: 72, sex: "F", arrived: clockAgo(40),
    condition: "Suspected stroke",
    summary: "Right-sided weakness and slurred speech, started 50 minutes ago.",
    vitals: [{ label: "HR", value: "88" }, { label: "BP", value: "178/96", flag: true }, { label: "SpO2", value: "97%" }, { label: "GCS", value: "14" }],
    obsAt: clockAgo(8),
    findings: ["Face, arm and speech deficits", "Blood sugar 6.2 mmol/L", "No blood thinners, confirmed with her GP medication list and family"],
    meds: [],
    allergies: "Nil known",
    needService: "Stroke team", gap: "Equipment",
    reason: "No CT scanner at Bourke. Clot-busting treatment only works within 4.5 hours of onset.",
    bedType: "Medical", urgency: "Immediate", windowMins: 220,
    team: ["Stroke physician", "CT scanner held", "Stroke nurse", "Radiologist"],
  },
  {
    id: "p3", hospitalId: "bourke", bed: "Bed 7", initials: "RK", age: 58, sex: "M", arrived: "yesterday",
    condition: "Severe pneumonia, tiring",
    summary: "Oxygen needs climbing overnight. Likely to need a ventilator.",
    vitals: [{ label: "RR", value: "32", flag: true }, { label: "SpO2", value: "88%", flag: true }, { label: "HR", value: "118", flag: true }, { label: "Temp", value: "39.1" }],
    findings: ["Both lungs on X-ray", "On 15 L oxygen", "Lactate 3.2"],
    meds: ["IV ceftriaxone and azithromycin", "IV fluids 1 L"],
    allergies: "Penicillin (rash)",
    needService: "Intensive care", gap: "No beds",
    reason: "Bourke has no ICU or ventilator beds. He needs intensive care today.",
    bedType: "ICU", urgency: "Urgent",
    team: ["ICU registrar", "ICU nurse", "Ventilator set up", "Respiratory physio"],
  },
  {
    id: "p4", hospitalId: "bourke", bed: "ED 1", initials: "LB", age: 9, sex: "F", arrived: clockAgo(55),
    condition: "Appendicitis",
    summary: "Right lower belly pain since last night, fever, vomiting.",
    vitals: [{ label: "HR", value: "122", flag: true }, { label: "Temp", value: "38.6" }, { label: "BP", value: "102/64" }, { label: "Pain", value: "7/10" }],
    obsAt: clockAgo(15),
    findings: ["Tender at McBurney's point", "White cells raised", "Nil by mouth"],
    meds: ["IV fluids running", "Paracetamol"],
    allergies: "Nil known",
    needService: "Paediatric surgery", gap: "Surgery",
    reason: "No surgeon or children's theatre at Bourke. She needs an operation in the next few hours.",
    bedType: "Paediatric", urgency: "Urgent",
    team: ["Paediatric surgeon", "Anaesthetist", "Theatre team", "Children's ward nurse"],
  },
  {
    id: "p5", hospitalId: "cobar", bed: "ED 1", initials: "DW", age: 44, sex: "M", arrived: clockAgo(45),
    condition: "Broken thigh bone",
    summary: "Fell from a ute. Closed fracture of the left femur, splinted.",
    vitals: [{ label: "HR", value: "110", flag: true }, { label: "BP", value: "126/80" }, { label: "SpO2", value: "98%" }, { label: "Pain", value: "6/10" }],
    obsAt: clockAgo(20),
    findings: ["Mid-shaft femur fracture on X-ray", "Traction splint on", "Pulses fine below"],
    meds: ["IV fentanyl for pain"],
    allergies: "Nil known",
    needService: "Orthopaedics", gap: "Surgery",
    reason: "No orthopaedic surgeon at Cobar. The bone needs fixing in theatre.",
    bedType: "Surgical", urgency: "Semi-urgent",
    team: ["Orthopaedic surgeon", "Anaesthetist", "Theatre team", "Surgical ward nurse"],
  },
  {
    id: "p6", hospitalId: "walgett", bed: "Bed 2", initials: "AN", age: 61, sex: "F", arrived: clockAgo(180),
    condition: "Chest pain, possible heart attack",
    summary: "Chest tightness on and off for the last 4 hours. ECG changing.",
    vitals: [{ label: "HR", value: "96" }, { label: "BP", value: "142/88" }, { label: "SpO2", value: "96%" }, { label: "Pain", value: "5/10" }],
    obsAt: clockAgo(25),
    findings: ["ST depression V4 to V6", "First troponin high"],
    meds: ["Aspirin 300 mg"],
    allergies: "Sulfa drugs",
    needService: "Cardiology", gap: "Specialist",
    reason: "No cardiologist at Walgett. She needs review and an angiogram within 24 hours.",
    bedType: "Coronary care", urgency: "Urgent",
    team: ["Cardiologist", "CCU nurse", "Cath lab booked"],
  },
];

// rough travel times for rural NSW
export function travel(from: Hospital, to: Hospital) {
  const dist = km(from, to);
  const road = Math.round(((dist * 1.3) / 85) * 60);
  const air = Math.round(30 + (dist / 340) * 60 + 15);
  return { dist, road, air };
}

export const fmtMins = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`);

export function planTransfer(p: Patient, from: Hospital, hospitals: Hospital[], wards: Ward[]) {
  return transferTargets(from, hospitals)
    .map((h) => {
      const t = travel(from, h);
      const free = wards.filter((w) => w.hospitalId === h.id && w.bedType === p.bedType).reduce((a, w) => a + w.free, 0);
      const has = h.services.includes(p.needService);
      const roadOk = p.urgency === "Semi-urgent" || (p.windowMins ? t.road + 20 < p.windowMins : t.road <= 150);
      const mode: "Plane" | "Road" = roadOk && t.road <= t.air + 60 ? "Road" : "Plane";
      const eta = mode === "Road" ? t.road : t.air;
      return { h, free, has, mode, eta, ...t, fits: has && free > 0, inWindow: p.windowMins ? eta <= p.windowMins : true };
    })
    .filter((x) => x.has)
    .sort((a, b) => Number(b.fits) - Number(a.fits) || a.eta - b.eta);
}
