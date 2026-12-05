import { clockAgo } from "./patients";
import type { AppNotification, TransferTicket } from "./types";

/* Two transfers already under way when the demo opens:
   one going out from Bourke to Dubbo, and one coming in to Bourke from Cobar, a smaller hospital. */

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString();

export const SEED_TICKET_IDS = ["tkt-bourke-out", "tkt-cobar-in"];

export function seedTransfers(): { tickets: TransferTicket[]; notifications: AppNotification[] } {
  // Bourke to Dubbo: suspected stroke, handed over at the bedside and now in the air
  const out: TransferTicket = {
    id: "tkt-bourke-out",
    ref: "BOU-40817",
    fromHospitalId: "bourke",
    toHospitalId: "dubbo",
    doctorId: "sam",
    urgency: "Immediate",
    ageRange: "70 to 79",
    problem: "Suspected stroke",
    needs: ["Stroke team", "CT scanner"],
    bedType: "Medical",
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
    redactions: ["Name", "Date of birth"],
    createdAt: ago(38),
    closed: false,
    patientId: "p2",
    patientLabel: "70 to 79 F · Bed 4",
    reason: "No CT scanner at Bourke. Clot-busting treatment only works within 4.5 hours of onset.",
    vitals: [{ label: "HR", value: "88" }, { label: "BP", value: "178/96", flag: true }, { label: "SpO2", value: "97%" }, { label: "GCS", value: "14" }],
    findings: ["Face, arm and speech deficits", "Blood sugar 6.2 mmol/L", "No blood thinners, confirmed with her GP medication list and family"],
    team: [
      { role: "Stroke physician", ready: true },
      { role: "CT scanner held", ready: true },
      { role: "Stroke nurse", ready: false },
      { role: "Radiologist", ready: false },
    ],
    mode: "Plane",
    etaMins: 95,
    windowMins: 220,
    isbar: {
      situation: "Female aged 70 to 79 with suspected stroke. Right-sided weakness and slurred speech, started 50 minutes before the ticket.",
      background: "No medicines given yet. No blood thinners, confirmed with her GP medication list and family. Allergies: Nil known.",
      assessment: `Latest obs at ${clockAgo(40)}: HR 88, BP 178/96, SpO2 97%, GCS 14. Face, arm and speech deficits. Blood sugar 6.2 mmol/L.`,
      recommendation: "No CT scanner at Bourke. Clot-busting treatment only works within 4.5 hours of onset. Needs the stroke team and a medical bed. Aeromedical retrieval.",
    },
    approvedBy: "Dr Sam Donegan",
    approvedAt: ago(38),
    accepted: { by: "Dr Nguyen", at: ago(31), withinMins: 120 },
    done: {
      advice: { by: "Dr Sam Donegan", at: ago(35) },
      acc: { by: "Dr Sam Donegan", at: ago(26) },
      bedManager: { by: "Dr Sam Donegan", at: ago(25) },
      portal: { by: "Dr Sam Donegan", at: ago(23) },
      family: { by: "Dr Sam Donegan", at: ago(20) },
    },
    handover: {
      sending: { by: "Dr Sam Donegan", at: ago(8) },
      retrieval: { by: "Retrieval doctor", at: ago(7) },
    },
    ack: { bedManager: { by: "Dubbo patient flow team", at: ago(22) } },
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
    mode: "Road",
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
    tickets: [inbound, out],
    notifications: [
      { id: "n-cobar-in", to: "hospital:bourke", text: "New urgent transfer request from Cobar: Early labour at 36 weeks. Needs a medical bed.", at: ago(5), read: false, href: "/hospital/transfers" },
    ],
  };
}
