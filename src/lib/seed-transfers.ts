import { clockAgo } from "./patients";
import type { AppNotification, TransferTicket } from "./types";

/* Two transfers already under way when the demo opens:
   one multi-system trauma going out from Bourke to Dubbo Base Hospital,
   and one urgent obstetric transfer coming in to Bourke from Cobar. */

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString();

export const SEED_TICKET_IDS = ["tkt-bourke-out", "tkt-cobar-in"];

export function seedTransfers(): { tickets: TransferTicket[]; notifications: AppNotification[] } {
  // Bourke to Dubbo: multi-system trauma needing resources only provided by a larger referral hospital
  const out: TransferTicket = {
    id: "tkt-bourke-out",
    ref: "BOU-48211",
    fromHospitalId: "bourke",
    toHospitalId: "dubbo",
    doctorId: "sam",
    urgency: "Immediate",
    ageRange: "30 to 39",
    problem: "Multi-system trauma (high-speed MVA)",
    needs: ["Trauma surgery", "Intensive care", "CT scanner", "Orthopaedics"],
    bedType: "ICU",
    transport: "Aeromedical retrieval",
    step: 4,
    timeline: [
      { step: 0, at: ago(38) },
      { step: 1, at: ago(31) },
      { step: 2, at: ago(27) },
      { step: 3, at: ago(18) },
      { step: 4, at: ago(6) },
    ],
    declinedBy: [],
    redactions: ["Name", "MRN", "Date of birth", "Address"],
    createdAt: ago(38),
    closed: false,
    patientId: "p0",
    patientLabel: "30 to 39 M · Resus 1",
    reason: "No CT scanner, surgical theatre or ICU at Bourke. Suspected splenic injury and unstable pelvis require urgent trauma surgery and intensive care.",
    obsAt: clockAgo(6),
    vitals: [
      { label: "HR", value: "126", flag: true },
      { label: "BP", value: "88/54", flag: true },
      { label: "SpO2", value: "93%", flag: true },
      { label: "GCS", value: "13", flag: true },
      { label: "RR", value: "26", flag: true },
    ],
    findings: [
      "FAST positive in Morrison's pouch (free intra-abdominal fluid)",
      "Pelvic binder applied · Right chest reduced air entry, needle decompressed",
      "Open left tibial fracture splinted and dressed · Point-of-care lactate 4.8 mmol/L",
    ],
    meds: [
      "2 units O-negative packed red cells transfused (2× large-bore IVs)",
      "Tranexamic acid 1 g IV bolus + infusion running",
      "IV fentanyl 100 mcg titrated · IV cephazolin 2 g",
    ],
    allergies: "Nil known (confirmed with next of kin)",
    team: [
      { role: "Trauma team leader", ready: true },
      { role: "General surgeon", ready: true },
      { role: "ICU registrar & bed", ready: true },
      { role: "CT & theatre standby", ready: false },
    ],
    mode: "Plane",
    etaMins: 95,
    windowMins: 120,
    isbar: {
      situation: "Male aged 30 to 39 involved in high-speed single-vehicle rollover on Mitchell Hwy. Multi-system blunt trauma with haemorrhagic shock, positive FAST scan, pelvic instability and open left tibial fracture.",
      background: "Previously well, no regular anticoagulants. Received 2 units O-negative packed red cells, tranexamic acid 1 g IV, fentanyl 100 mcg IV and cephazolin 2 g IV. Pelvic binder and tibial splint applied. Allergies: Nil known.",
      assessment: `Latest obs at ${clockAgo(6)}: HR 126, BP 88/54, SpO2 93% on 15 L O2, GCS 13 (E3 V4 M6), RR 26. FAST positive in Morrison's pouch, lactate 4.8 mmol/L, transient responder to blood products.`,
      recommendation: "No CT scanner, surgical theatre or ICU at Bourke. Requires immediate trauma team activation, CT pan-scan, trauma surgery and ICU bed at Dubbo Base Hospital. Aeromedical retrieval in flight.",
    },
    approvedBy: "Dr Sam Donegan",
    approvedAt: ago(38),
    accepted: { by: "Dr Nguyen (ICU / Trauma)", at: ago(31), withinMins: 120 },
    done: {
      advice: { by: "Dr Sam Donegan", at: ago(35) },
      acc: { by: "Dr Sam Donegan", at: ago(26) },
      bedManager: { by: "Dr Sam Donegan", at: ago(25) },
      portal: { by: "Dr Sam Donegan", at: ago(23) },
      family: { by: "Dr Sam Donegan", at: ago(20) },
    },
    handover: {
      sending: { by: "Dr Sam Donegan", at: ago(8) },
      retrieval: { by: "Retrieval flight doctor", at: ago(7) },
    },
    ack: {
      bedManager: { by: "Dubbo patient flow team", at: ago(22) },
      ward: { by: "Dubbo ICU nurse in charge", at: ago(19) },
    },
  };

  // Cobar to Bourke: labour at 36 weeks. Cobar has no birthing service; Bourke does
  const inbound: TransferTicket = {
    id: "tkt-cobar-in",
    ref: "COB-21564",
    fromHospitalId: "cobar",
    toHospitalId: "bourke",
    doctorId: "james",
    urgency: "Urgent",
    ageRange: "20 to 29",
    problem: "Early labour at 36 weeks",
    needs: ["Obstetrics", "Midwife"],
    bedType: "Medical",
    transport: "Road ambulance",
    step: 0,
    timeline: [{ step: 0, at: ago(5) }],
    declinedBy: [],
    redactions: ["Name", "MRN"],
    createdAt: ago(5),
    closed: false,
    patientLabel: "20 to 29 F · ED 2",
    reason: "Cobar has no birthing service or obstetric cover. Needs midwife and obstetric assessment at Bourke.",
    obsAt: clockAgo(6),
    vitals: [
      { label: "HR", value: "92" },
      { label: "BP", value: "118/74" },
      { label: "SpO2", value: "99%" },
      { label: "Temp", value: "36.8" },
    ],
    findings: [
      "Contractions every 6 minutes for 2 hours, membranes intact",
      "Fetal heart rate 140 bpm and regular on CTG",
    ],
    meds: [],
    allergies: "Nil known",
    mode: "Road",
    etaMins: 115,
    isbar: {
      situation: "Female aged 20 to 29, 36 weeks pregnant, in early labour. Contractions every 6 minutes for the last 2 hours. Waters intact.",
      background: "Second pregnancy, first birth was normal. Routine antenatal care with no problems found. No medicines given. Allergies: Nil known.",
      assessment: `Latest obs at ${clockAgo(6)}: HR 92, BP 118/74, SpO2 99%, Temp 36.8. Baby's heart rate 140 and regular.`,
      recommendation: "Cobar has no birthing service. Needs obstetrics, a midwife and a bed at Bourke. Road ambulance, about 2 hours.",
    },
    approvedBy: "Dr Arjun Mehta",
    approvedAt: ago(5),
    // the sending doctor submits the Portal request and tells the family as soon as the ticket is raised
    done: {
      portal: { by: "Dr Arjun Mehta", at: ago(4) },
      family: { by: "Dr Arjun Mehta", at: ago(3) },
    },
  };

  return {
    tickets: [out, inbound],
    notifications: [
      { id: "n-cobar-in", to: "hospital:bourke", text: "New urgent transfer request from Cobar: Early labour at 36 weeks. Needs a medical bed.", at: ago(5), read: false, href: "/hospital/transfers" },
      { id: "n-bourke-trauma", to: "hospital:dubbo", text: "Immediate trauma transfer BOU-48211 en route from Bourke: Multi-system trauma (high-speed MVA). Needs ICU bed.", at: ago(6), read: false, href: "/hospital/transfers" },
    ],
  };
}
