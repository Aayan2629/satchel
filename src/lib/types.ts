export type DocStatus = "verified" | "expiring" | "expired" | "missing";

export type DocCategory = "Core credentials" | "Identity and right to work" | "Checks" | "Immunisations" | "Certificates and training" | "Practice" | "Admin";

export interface DocType {
  id: string;
  name: string;
  short: string;
  category: DocCategory;
  required: boolean; // required to work anywhere (the minimum)
  hasExpiry: boolean;
  fields: string[];
}

export interface DoctorDocument {
  id: string;
  doctorId: string;
  typeId: string;
  fields: Record<string, string>;
  issuer?: string;
  expiry?: string; // yyyy-mm-dd
  uploadedAt: string;
  fileName?: string;
}

export interface Doctor {
  id: string;
  name: string;
  initials: string;
  title: string; // e.g. Emergency physician
  specialty: string; // primary specialty key
  specialties: string[];
  years: number;
  town: string;
  lat: number;
  lng: number;
  available: boolean;
  bio: string;
  ahpra: string;
  hue: number; // avatar colour
  photo?: string; // portrait url
  cover?: string; // profile banner
  experience: { org: string; hospitalId?: string; role: string; from: string; to?: string; place: string }[];
  education: { school: string; degree: string; years: string }[];
  skills: string[];
  workedAt: string[]; // hospital ids
  trainingDone: string[]; // hospital ids whose mandatory training is done
  minRate: number; // per hour
  maxKm: number;
  availability: Record<string, "free" | "busy">; // yyyy-mm-dd
  busyHours: Record<string, string>; // yyyy-mm-dd -> "08:00-12:00"
}

export interface ProtocolPage {
  page: number;
  text: string;
}

export interface Protocol {
  id: string;
  title: string;
  mustRead: boolean;
  pages: ProtocolPage[];
}

export interface Hospital {
  id: string;
  name: string;
  short: string;
  town: string;
  lat: number;
  lng: number;
  district: string;
  type: string;
  beds: number;
  services: string[];
  emergencyLevel: string;
  contacts: { role: string; value: string }[];
  requiredDocs: string[]; // doc type ids
  training: string[];
  protocols: Protocol[];
  firstDay: { label: string; value: string }[];
  referralId?: string;
  retrieval: string;
  hue: number; // crest colour
  motto: string;
}

export interface Ward {
  id: string;
  hospitalId: string;
  name: string;
  bedType: "ICU" | "HDU" | "Medical" | "Surgical" | "Paediatric" | "Coronary care" | "Emergency";
  total: number;
  free: number;
}

export interface Shift {
  id: string;
  hospitalId: string;
  specialty: string;
  date: string;
  start: string;
  end: string;
  rate: number;
  reason: string;
  urgent: boolean;
  status: "open" | "filled";
  doctorId?: string;
}

export type RequestStatus = "pending" | "accepted" | "declined" | "filled";

export interface ShiftRequest {
  id: string;
  shiftId: string;
  doctorId: string;
  status: RequestStatus;
  createdAt: string;
  score: number;
  reason: string;
}

export interface Checklist {
  id: string;
  doctorId: string;
  hospitalId: string;
  shiftId?: string;
  acknowledged: string[]; // protocol ids
  submitted: boolean;
  approved: boolean;
  createdAt: string;
}

// ISBAR clinical handover (NSW). Identify is built from the ticket itself and never names the patient.
export type IsbarSection = "situation" | "background" | "assessment" | "recommendation";
export type Isbar = Record<IsbarSection, string>;

// something missing from the handover that the doctor fills in or marks as not known
export interface HandoverGap {
  id: string;
  label: string;
  section: IsbarSection;
  prompt: string;
}

export const TICKET_STEPS = ["Requested", "Accepted", "Bed confirmed", "Transport booked", "On the way", "Arrived", "Closed"] as const;
export type TicketStep = (typeof TICKET_STEPS)[number];

export type FlowTask = "advice" | "acc" | "bedManager" | "portal" | "family";

export type CallTarget = "bedManager" | "ward";
export type CallOutcome = "confirmed" | "no" | "clinical";
export interface CallLog {
  to: CallTarget;
  at: string;
  outcome: CallOutcome;
  spokeTo: string;
}

export interface TransferTicket {
  id: string;
  ref: string;
  fromHospitalId: string;
  toHospitalId: string;
  doctorId: string;
  urgency: "Immediate" | "Urgent" | "Semi-urgent";
  ageRange: string;
  problem: string;
  needs: string[];
  bedType: Ward["bedType"];
  transport: string;
  step: number;
  timeline: { step: number; at: string }[];
  declinedBy: string[];
  redactions: string[];
  createdAt: string;
  closed: boolean;
  // filled when the transfer starts from a patient already in the hospital's system
  patientId?: string;
  patientLabel?: string;
  reason?: string;
  vitals?: { label: string; value: string; flag?: boolean }[];
  obsAt?: string;
  findings?: string[];
  meds?: string[];
  allergies?: string;
  team?: { role: string; ready: boolean }[];
  mode?: "Plane" | "Road";
  etaMins?: number;
  windowMins?: number;
  // the de-identified ISBAR handover, and the sending doctor's approval of it
  isbar?: Isbar;
  approvedBy?: string;
  // the sending doctor's NSW flow checklist (see lib/flow.ts), who ticked each step and when
  done?: Partial<Record<FlowTask, { at: string; by: string }>>;
  // the receiving ICU doctor's acceptance, with the agreed timeframe for transfer
  accepted?: { by: string; at: string; withinMins: number };
  // bedside handover: both teams sign before responsibility passes to the retrieval team
  handover?: Partial<Record<"sending" | "retrieval", { by: string; at: string }>>;
  arrived?: { by: string; at: string };
  // when the ticket last moved to another hospital, so the wait for acceptance starts again
  movedAt?: string;
  // the bed manager and receiving ward acknowledge the ticket; an AI follow-up call can ask them to
  ack?: Partial<Record<CallTarget, { by: string; at: string }>>;
  // every AI follow-up call: who, when, outcome. Nothing is recorded
  calls?: CallLog[];
  approvedAt?: string;
}

export interface AppNotification {
  id: string;
  to: string; // "doctor:<id>" | "hospital:<id>"
  text: string;
  at: string;
  read: boolean;
  href?: string;
}

// messaging: every thread follows a shift from request to payment
export type ChatCardKind = "request" | "accepted" | "declined" | "pack" | "submitted" | "approved" | "stay" | "firstday" | "location" | "checkin" | "timesheet" | "paid" | "transfer";
export interface ChatCard {
  kind: ChatCardKind;
  shiftId?: string;
  requestId?: string;
  checklistId?: string;
  ticketId?: string;
  photo?: string;
  title?: string;
  caption?: string;
  done?: boolean;
  km?: number;
  eta?: number;
  live?: boolean;
  amount?: number;
  hours?: number;
}
export interface ChatMessage {
  id: string;
  threadId: string;
  from: "doctor" | "hospital" | "system" | "peer";
  author?: string; // doctor id for group or direct chats
  text?: string;
  card?: ChatCard;
  at: string;
  heart?: boolean;
}
export interface Thread {
  id: string;
  kind: "hospital" | "group" | "direct";
  doctorId: string; // the doctor this thread belongs to
  hospitalId?: string;
  peerId?: string; // other doctor in a direct chat
  title?: string;
  members?: string[];
  contact?: string; // who answers for the hospital
  readDoctor: string;
  readHospital: string;
}
