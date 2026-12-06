"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { HOSPITALS, WARDS, seedDoctors, seedDocuments, seedShifts } from "./data";
import { type Message, type Thread, STAFF, msg, seedThreads, welcomeMessages } from "./messages";
import { DEFAULT_WEIGHTS, scoreDoctor, transferTargets, uid, type Weights } from "./logic";
import type { AppNotification, CallLog, CallTarget, Checklist, Doctor, DoctorDocument, FlowTask, Hospital, Shift, ShiftRequest, TransferTicket, Ward } from "./types";
import { SEED_TICKET_IDS, seedTransfers } from "./seed-transfers";
import { stillToDo } from "./flow";

interface State {
  doctors: Doctor[];
  documents: DoctorDocument[];
  hospitals: Hospital[];
  wards: Ward[];
  shifts: Shift[];
  requests: ShiftRequest[];
  shortlist: Record<string, string[]>;
  checklists: Checklist[];
  tickets: TransferTicket[];
  threads: Thread[];
  notifications: AppNotification[];
  weights: Weights;
  me: { doctorId: string; hospitalId: string };

  setMe: (p: Partial<State["me"]>) => void;
  setWeights: (w: Weights) => void;
  setAvailable: (doctorId: string, v: boolean) => void;
  saveDoctor: (d: Doctor) => void;
  toggleDay: (doctorId: string, date: string) => void;
  setDay: (doctorId: string, date: string, v: "free" | "busy" | null, hours?: string) => void;
  upsertDocument: (doc: DoctorDocument) => void;
  updateHospital: (id: string, patch: Partial<Hospital>) => void;
  createShift: (s: Omit<Shift, "id" | "status">) => string;
  toggleShortlist: (shiftId: string, doctorId: string) => void;
  sendRequests: (shiftId: string, picks: { doctorId: string; score: number; reason: string }[]) => void;
  respond: (requestId: string, accept: boolean) => void;
  joinHospital: (doctorId: string, hospitalId: string, shiftId?: string) => string;
  acknowledge: (checklistId: string, protocolId: string) => void;
  submitChecklist: (id: string) => void;
  approveChecklist: (id: string) => void;
  createTicket: (t: Omit<TransferTicket, "id" | "ref" | "step" | "timeline" | "declinedBy" | "createdAt" | "closed"> & { ref?: string }) => string;
  advanceTicket: (id: string) => void;
  tickTask: (id: string, task: FlowTask, by: string) => void;
  noBed: (id: string, why?: "no bed" | "escalated") => void;
  acceptTicket: (id: string, by: string, withinMins: number) => void;
  signHandover: (id: string, side: "sending" | "retrieval", by: string) => void;
  markArrived: (id: string, by: string) => void;
  ackTicket: (id: string, who: CallTarget, by: string) => void;
  logCall: (id: string, call: Omit<CallLog, "at">) => void;
  teamReady: (id: string, index: number) => void;
  sendMessage: (threadId: string, from: Message["from"], text: string) => void;
  readThread: (threadId: string, side: "doctor" | "hospital") => void;
  adjustWard: (id: string, delta: number) => void;
  markRead: (to: string) => void;
  reset: () => void;
}

const now = () => new Date().toISOString();

// the sending hospital's own reference for a transfer
export const newRef = (h: Hospital) => `${h.short.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`;

// the fields that changed on Dr Ben Carter in v2, so other edits are kept
const pick = (d: Doctor) => ({ title: d.title, specialty: d.specialty, specialties: d.specialties, bio: d.bio, experience: d.experience, skills: d.skills });

// Bourke has already asked Sam to cover its weekend ED shift, so his Shifts page opens with a request
function bourkeRequest(doctors: Doctor[], documents: DoctorDocument[], shifts: Shift[], hospitals: Hospital[]): ShiftRequest | null {
  const shift = shifts.find((x) => x.id === "s1");
  const doctor = doctors.find((d) => d.id === "sam");
  const hospital = hospitals.find((h) => h.id === "bourke");
  if (!shift || !doctor || !hospital || shift.status !== "open") return null;
  const m = scoreDoctor(doctor, shift, hospital, documents);
  return { id: "req-bourke", shiftId: shift.id, doctorId: doctor.id, status: "pending", createdAt: now(), score: m.score, reason: m.reason };
}

// Broken Hill and Cobar have asked too, so the doctor has several requests to go through
const MORE_REQUESTS = [
  { id: "req-brokenhill", shiftId: "s4" },
  { id: "req-cobar", shiftId: "s7" },
];

function moreRequests(doctors: Doctor[], documents: DoctorDocument[], shifts: Shift[], hospitals: Hospital[], existing: ShiftRequest[]): ShiftRequest[] {
  const doctor = doctors.find((d) => d.id === "sam");
  if (!doctor) return [];
  return MORE_REQUESTS.flatMap(({ id, shiftId }) => {
    const shift = shifts.find((x) => x.id === shiftId);
    const hospital = shift && hospitals.find((h) => h.id === shift.hospitalId);
    if (!shift || !hospital || shift.status !== "open" || existing.some((r) => r.shiftId === shiftId && r.doctorId === doctor.id)) return [];
    const m = scoreDoctor(doctor, shift, hospital, documents);
    return [{ id, shiftId, doctorId: doctor.id, status: "pending" as const, createdAt: now(), score: m.score, reason: m.reason }];
  });
}

const bourkeNotice = (date: string): AppNotification => ({ id: "n1", to: "doctor:sam", text: `Bourke District Hospital asked you to cover emergency on ${date}.`, at: now(), read: false, href: "/doctor/shifts" });

function seed() {
  const transfers = seedTransfers();
  const doctors = seedDoctors();
  const documents = seedDocuments(doctors);
  const shifts = seedShifts();
  const req = bourkeRequest(doctors, documents, shifts, HOSPITALS);
  return {
    doctors,
    documents,
    hospitals: HOSPITALS,
    wards: WARDS,
    shifts,
    requests: [...(req ? [req] : []), ...moreRequests(doctors, documents, shifts, HOSPITALS, [])] as ShiftRequest[],
    shortlist: {} as Record<string, string[]>,
    checklists: [] as Checklist[],
    tickets: transfers.tickets as TransferTicket[],
    threads: seedThreads(),
    notifications: [
      ...transfers.notifications,
      ...(req ? [bourkeNotice(shifts.find((x) => x.id === req.shiftId)!.date)] : []),
      { id: "n0", to: "doctor:sam", text: "Your indemnity insurance expires in 5 days. Renew it to stay ready for shifts.", at: now(), read: false, href: "/doctor" },
    ] as AppNotification[],
    weights: DEFAULT_WEIGHTS,
    me: { doctorId: "sam", hospitalId: "bourke" },
  };
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const notify = (to: string, text: string, href?: string) =>
        set((s) => ({ notifications: [{ id: uid("n"), to, text, at: now(), read: false, href }, ...s.notifications] }));
      const H = (id: string) => get().hospitals.find((h) => h.id === id)!;
      const D = (id: string) => get().doctors.find((d) => d.id === id)!;
      // add messages to a thread, creating it when needed
      const post = (match: (t: Thread) => boolean, make: () => Omit<Thread, "messages" | "unreadDoctor" | "unreadHospital" | "updatedAt">, msgs: Message[]) => {
        const existing = get().threads.find(match);
        const toDoctor = msgs.filter((m) => m.from !== "doctor").length;
        const toHospital = msgs.filter((m) => m.from === "doctor").length;
        if (existing) {
          set((s) => ({ threads: s.threads.map((t) => (t.id === existing.id ? { ...t, messages: [...t.messages, ...msgs], unreadDoctor: t.unreadDoctor + toDoctor, unreadHospital: t.unreadHospital + toHospital, updatedAt: now() } : t)) }));
          return existing.id;
        }
        const th: Thread = { ...make(), messages: msgs, unreadDoctor: toDoctor, unreadHospital: toHospital, updatedAt: now() };
        set((s) => ({ threads: [th, ...s.threads] }));
        return th.id;
      };

      return {
        ...seed(),
        setMe: (p) => set((s) => ({ me: { ...s.me, ...p } })),
        setWeights: (w) => set({ weights: w }),
        saveDoctor: (doc) => set((s) => ({ doctors: s.doctors.some((d) => d.id === doc.id) ? s.doctors.map((d) => (d.id === doc.id ? doc : d)) : [...s.doctors, doc], me: { ...s.me, doctorId: doc.id } })),
        setAvailable: (doctorId, v) => set((s) => ({ doctors: s.doctors.map((d) => (d.id === doctorId ? { ...d, available: v } : d)) })),
        toggleDay: (doctorId, date) =>
          set((s) => ({
            doctors: s.doctors.map((d) => {
              if (d.id !== doctorId) return d;
              const availability = { ...d.availability };
              const busyHours = { ...d.busyHours };
              if (availability[date] === "free") delete availability[date];
              else availability[date] = "free";
              delete busyHours[date];
              return { ...d, availability, busyHours };
            }),
          })),
        setDay: (doctorId, date, v, hours) =>
          set((s) => ({
            doctors: s.doctors.map((d) => {
              if (d.id !== doctorId) return d;
              const availability = { ...d.availability };
              const busyHours = { ...d.busyHours };
              if (v) availability[date] = v;
              else delete availability[date];
              if (hours) busyHours[date] = hours;
              else delete busyHours[date];
              return { ...d, availability, busyHours };
            }),
          })),
        upsertDocument: (doc) =>
          set((s) => {
            const others = s.documents.filter((d) => !(d.doctorId === doc.doctorId && d.typeId === doc.typeId));
            return { documents: [...others, doc] };
          }),
        updateHospital: (id, patch) => set((s) => ({ hospitals: s.hospitals.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
        createShift: (sh) => {
          const id = uid("shift");
          set((s) => ({ shifts: [{ ...sh, id, status: "open" }, ...s.shifts] }));
          return id;
        },
        toggleShortlist: (shiftId, doctorId) =>
          set((s) => {
            const cur = s.shortlist[shiftId] ?? [];
            return { shortlist: { ...s.shortlist, [shiftId]: cur.includes(doctorId) ? cur.filter((x) => x !== doctorId) : [...cur, doctorId] } };
          }),
        sendRequests: (shiftId, picks) => {
          const shift = get().shifts.find((x) => x.id === shiftId)!;
          const fresh = picks.filter((p) => !get().requests.some((r) => r.shiftId === shiftId && r.doctorId === p.doctorId && r.status === "pending"));
          set((s) => ({
            requests: [...fresh.map((p) => ({ id: uid("req"), shiftId, doctorId: p.doctorId, status: "pending" as const, createdAt: now(), score: p.score, reason: p.reason })), ...s.requests],
          }));
          fresh.forEach((p) => notify(`doctor:${p.doctorId}`, `${H(shift.hospitalId).name} asked you to cover ${shift.specialty.toLowerCase()} on ${shift.date}${shift.urgent ? " (urgent)" : ""}.`, "/doctor/shifts"));
        },
        respond: (requestId, accept) => {
          const req = get().requests.find((r) => r.id === requestId);
          if (!req) return;
          const shift = get().shifts.find((x) => x.id === req.shiftId)!;
          if (!accept) {
            set((s) => ({ requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: "declined" } : r)) }));
            notify(`hospital:${shift.hospitalId}`, `${D(req.doctorId).name} declined the ${shift.specialty.toLowerCase()} shift on ${shift.date}. Try the next doctor on your shortlist.`, "/hospital/requests");
            return;
          }
          if (shift.status === "filled") return;
          set((s) => ({
            requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: "accepted" } : r.shiftId === req.shiftId && r.status === "pending" ? { ...r, status: "filled" } : r)),
            shifts: s.shifts.map((x) => (x.id === shift.id ? { ...x, status: "filled", doctorId: req.doctorId } : x)),
            doctors: s.doctors.map((d) => (d.id === req.doctorId ? { ...d, availability: { ...d.availability, [shift.date]: "busy" }, busyHours: { ...d.busyHours, [shift.date]: `${shift.start}-${shift.end}` } } : d)),
          }));
          get()
            .requests.filter((r) => r.shiftId === req.shiftId && r.status === "filled")
            .forEach((r) => notify(`doctor:${r.doctorId}`, `The ${shift.specialty.toLowerCase()} shift at ${H(shift.hospitalId).short} on ${shift.date} has been filled.`));
          const approvedHere = get().checklists.some((c) => c.doctorId === req.doctorId && c.hospitalId === shift.hospitalId && c.approved);
          notify(
            `hospital:${shift.hospitalId}`,
            `${D(req.doctorId).name} accepted the ${shift.specialty.toLowerCase()} shift on ${shift.date}. ${approvedHere ? "Already approved here, so no new pack is needed." : "Their onboarding checklist has started."}`,
            "/hospital/onboarding",
          );
          get().joinHospital(req.doctorId, shift.hospitalId, shift.id);
          const h = H(shift.hospitalId);
          post(
            (t) => t.kind === "shift" && t.shiftId === shift.id,
            () => ({ id: uid("th"), kind: "shift", doctorId: req.doctorId, hospitalId: h.id, title: `${h.name}`, shiftId: shift.id }),
            welcomeMessages({ first: D(req.doctorId).name.replace("Dr ", "").split(" ")[0], hospitalId: h.id, shiftId: shift.id, town: h.town, date: shift.date, start: shift.start }),
          );
          notify(`doctor:${req.doctorId}`, `${STAFF[h.id].name} from ${h.short} emailed you about your shift.`, `/doctor/hospitals/${h.id}`);
        },
        joinHospital: (doctorId, hospitalId, shiftId) => {
          // approval is once per hospital: an approved doctor takes more shifts without a new pack
          const approved = get().checklists.find((c) => c.doctorId === doctorId && c.hospitalId === hospitalId && c.approved);
          if (approved) return approved.id;
          const existing = get().checklists.find((c) => c.doctorId === doctorId && c.hospitalId === hospitalId && !c.approved);
          if (existing) {
            if (shiftId && !existing.shiftId) set((s) => ({ checklists: s.checklists.map((c) => (c.id === existing.id ? { ...c, shiftId } : c)) }));
            return existing.id;
          }
          const id = uid("chk");
          set((s) => ({ checklists: [{ id, doctorId, hospitalId, shiftId, acknowledged: [], submitted: false, approved: false, createdAt: now() }, ...s.checklists] }));
          return id;
        },
        acknowledge: (checklistId, protocolId) =>
          set((s) => ({
            checklists: s.checklists.map((c) => (c.id === checklistId ? { ...c, acknowledged: c.acknowledged.includes(protocolId) ? c.acknowledged : [...c.acknowledged, protocolId] } : c)),
          })),
        submitChecklist: (id) => {
          const c = get().checklists.find((x) => x.id === id)!;
          set((s) => ({ checklists: s.checklists.map((x) => (x.id === id ? { ...x, submitted: true } : x)) }));
          notify(`hospital:${c.hospitalId}`, `${D(c.doctorId).name} submitted their onboarding pack. Ready for review.`, "/hospital/onboarding");
          post((t) => t.doctorId === c.doctorId && t.hospitalId === c.hospitalId && t.kind === "shift", () => ({ id: uid("th"), kind: "general", doctorId: c.doctorId, hospitalId: c.hospitalId, title: H(c.hospitalId).name }), [msg("system", "Onboarding pack submitted for review")]);
        },
        approveChecklist: (id) => {
          const c = get().checklists.find((x) => x.id === id)!;
          set((s) => ({
            checklists: s.checklists.map((x) => (x.id === id ? { ...x, approved: true } : x)),
            doctors: s.doctors.map((d) =>
              d.id === c.doctorId ? { ...d, workedAt: d.workedAt.includes(c.hospitalId) ? d.workedAt : [...d.workedAt, c.hospitalId], trainingDone: d.trainingDone.includes(c.hospitalId) ? d.trainingDone : [...d.trainingDone, c.hospitalId] } : d,
            ),
          }));
          notify(`doctor:${c.doctorId}`, `You're approved at ${H(c.hospitalId).name}. Your first-day guide is ready.`, "/doctor/hospitals");
          post(
            (t) => t.doctorId === c.doctorId && t.hospitalId === c.hospitalId && t.kind !== "transfer",
            () => ({ id: uid("th"), kind: "general", doctorId: c.doctorId, hospitalId: c.hospitalId, title: H(c.hospitalId).name }),
            [msg("system", "Pack approved"), msg("hospital", "You're all approved! Here's your first-day guide. Doors, codes and who to ask for.", { kind: "firstday", hospitalId: c.hospitalId })],
          );
        },
        createTicket: (t) => {
          const id = uid("tkt");
          const ref = t.ref ?? newRef(H(t.fromHospitalId));
          set((s) => ({ tickets: [{ ...t, id, ref, step: 0, timeline: [{ step: 0, at: now() }], declinedBy: [], createdAt: now(), closed: false }, ...s.tickets] }));
          post(
            (x) => x.ticketId === id,
            () => ({ id: uid("th"), kind: "transfer", doctorId: t.doctorId, hospitalId: t.toHospitalId, title: `${H(t.toHospitalId).short} · ${t.problem}`, ticketId: id }),
            [msg("system", undefined, { kind: "transfer", ticketId: id }), msg("system", `Sent to ${H(t.toHospitalId).short}. ${t.team ? t.team.length + " people paged" : "Team notified"}`)],
          );
          notify(`hospital:${t.toHospitalId}`, `New ${t.urgency.toLowerCase()} transfer request from ${H(t.fromHospitalId).short}: ${t.problem}. Needs a ${t.bedType.toLowerCase()} bed.`, "/hospital/transfers");
          return id;
        },
        advanceTicket: (id) => {
          const t = get().tickets.find((x) => x.id === id)!;
          if (t.closed) return;
          const step = t.step + 1;
          // "On the way" waits for the Portal request and the family
          if (step === 4 && stillToDo(t).length) return;
          // bed confirmed takes one bed of that type at the receiving hospital
          if (step === 2) {
            const ward = get().wards.find((w) => w.hospitalId === t.toHospitalId && w.bedType === t.bedType && w.free > 0);
            if (ward) get().adjustWard(ward.id, -1);
          }
          const closed = step >= 6;
          set((s) => ({
            tickets: s.tickets.map((x) =>
              x.id === id
                ? {
                    ...x,
                    step,
                    closed,
                    timeline: [...x.timeline, { step, at: now() }],
                    ...(closed ? { problem: "Clinical details deleted after close", needs: [], ageRange: "Removed", redactions: [], vitals: undefined, obsAt: undefined, findings: undefined, meds: undefined, allergies: undefined, reason: undefined, patientLabel: undefined, isbar: undefined, patientId: undefined } : {}),
                  }
                : x,
            ),
          }));
          // FR-11.7: the problem also appears in notifications and the message thread, so remove it there too
          if (closed && t.problem) {
            const scrub = (x: string) => x.split(t.problem).join("details removed");
            set((s) => ({
              notifications: s.notifications.map((n) => (n.text.includes(t.problem) ? { ...n, text: scrub(n.text) } : n)),
              threads: s.threads.map((th) => (th.ticketId === id ? { ...th, title: th.title && scrub(th.title), messages: th.messages.map((m) => (m.text?.includes(t.problem) ? { ...m, text: scrub(m.text) } : m)) } : th)),
            }));
          }
          const labels = ["Requested", "Accepted", "Bed confirmed", "Transport booked", "On the way", "Arrived", "Closed"];
          const said = ["", "Accepted. We're taking your patient.", `Bed confirmed in ${t.bedType.toLowerCase()}.`, t.mode === "Plane" ? "Retrieval plane booked and on its way to you." : "Ambulance booked.", "", "Patient has arrived safely. Thank you.", ""][step];
          post((x) => x.ticketId === id, () => ({ id: uid("th"), kind: "transfer", doctorId: t.doctorId, hospitalId: t.toHospitalId, title: H(t.toHospitalId).short, ticketId: id }), said ? [msg("hospital", said)] : [msg("system", labels[step])]);
          notify(`doctor:${t.doctorId}`, `Transfer ${t.ref}: ${labels[step]}.`, "/doctor/transfer");
          notify(`hospital:${t.fromHospitalId}`, `Transfer ${t.ref} to ${H(t.toHospitalId).short}: ${labels[step]}.`, "/hospital/transfers");
        },
        tickTask: (id, task, by) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed) return;
          const undo = !!t.done?.[task];
          const done = { ...t.done };
          if (undo) delete done[task];
          else done[task] = { at: now(), by };
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, done } : x)) }));
          if (undo) return;
          // the last task before leaving, after both teams have already signed: the patient goes now
          if (t.handover?.sending && t.handover.retrieval && t.step === 3 && !stillToDo({ done }).length) get().advanceTicket(id);
          const label = { advice: "Critical care advice sought", acc: "Aeromedical Control Centre called", bedManager: "Bed manager notified", portal: "Submitted in the Patient Flow Portal", family: "Family told" }[task];
          post((x) => x.ticketId === id, () => ({ id: uid("th"), kind: "transfer", doctorId: t.doctorId, hospitalId: t.toHospitalId, title: H(t.toHospitalId).short, ticketId: id }), [msg("system", label)]);
          if (task === "bedManager") notify(`hospital:${t.toHospitalId}`, `Bed manager: transfer ${t.ref} from ${H(t.fromHospitalId).short} needs a ${t.bedType.toLowerCase()} bed.`, "/hospital/transfers");
        },
        sendMessage: (threadId, from, text) => {
          const m = msg(from, text);
          set((s) => ({
            threads: s.threads.map((t) =>
              t.id === threadId ? { ...t, messages: [...t.messages, m], updatedAt: now(), unreadDoctor: from === "doctor" ? 0 : t.unreadDoctor + 1, unreadHospital: from === "doctor" ? t.unreadHospital + 1 : 0 } : t,
            ),
          }));
        },
        readThread: (threadId, side) =>
          set((s) => ({ threads: s.threads.map((t) => (t.id === threadId ? (side === "doctor" ? { ...t, unreadDoctor: 0 } : { ...t, unreadHospital: 0 }) : t)) })),
        teamReady: (id, index) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t?.team) return;
          const team = t.team.map((m, i) => (i === index ? { ...m, ready: !m.ready } : m));
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, team } : x)) }));
          const ready = team.filter((m) => m.ready).length;
          if (ready === team.length) post((x) => x.ticketId === id, () => ({ id: uid("th"), kind: "transfer", doctorId: t.doctorId, hospitalId: t.toHospitalId, title: H(t.toHospitalId).short, ticketId: id }), [msg("hospital", `Whole team is ready: ${team.map((m) => m.role.toLowerCase()).join(", ")}. We're waiting for you.`)]);
          if (ready === team.length) notify(`doctor:${t.doctorId}`, `${H(t.toHospitalId).short} team is ready for ${t.ref}. Everyone is waiting.`, "/doctor/transfer");
        },
        acceptTicket: (id, by, withinMins) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed || t.step > 0) return;
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, accepted: { by, at: now(), withinMins } } : x)) }));
          get().advanceTicket(id);
        },
        signHandover: (id, side, by) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed || t.handover?.[side]) return;
          const handover = { ...t.handover, [side]: { by, at: now() } };
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, handover } : x)) }));
          // both signed: responsibility passes to the retrieval team and the patient is on the way
          if (handover.sending && handover.retrieval) {
            for (let i = 0; i < 4; i++) {
              const step = get().tickets.find((x) => x.id === id)!.step;
              if (step >= 4) break;
              get().advanceTicket(id);
              if (get().tickets.find((x) => x.id === id)!.step === step) break; // blocked until the Portal and family are done
            }
          }
        },
        ackTicket: (id, who, by) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed || t.ack?.[who]) return;
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, ack: { ...x.ack, [who]: { by, at: now() } } } : x)) }));
        },
        logCall: (id, call) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed) return;
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, calls: [...(x.calls ?? []), { ...call, at: now() }] } : x)) }));
          const who = call.to === "bedManager" ? "bed manager" : "ward";
          // a "yes" is the person's answer, recorded as their acknowledgement; the AI never approves anything
          if (call.outcome === "confirmed") get().ackTicket(id, call.to, `${call.spokeTo}, by phone`);
          if (call.outcome === "no") notify(`doctor:${t.doctorId}`, `Follow-up call: the ${H(t.toHospitalId).short} ${who} says there's no ${t.bedType.toLowerCase()} bed for ${t.ref}. Call them now.`, "/doctor/transfer");
          if (call.outcome === "clinical") notify(`doctor:${t.doctorId}`, `Follow-up call: the ${H(t.toHospitalId).short} ${who} has a clinical question about ${t.ref}. Please call them back.`, "/doctor/transfer");
        },
        markArrived: (id, by) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t || t.closed || t.step !== 4) return;
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, arrived: { by, at: now() } } : x)) }));
          get().advanceTicket(id);
        },
        noBed: (id, why = "no bed") => {
          const t = get().tickets.find((x) => x.id === id)!;
          const declined = [...t.declinedBy, t.toHospitalId];
          const from = H(t.fromHospitalId);
          const options = transferTargets(from, get().hospitals)
            .filter((h) => !declined.includes(h.id))
            .filter((h) => get().wards.some((w) => w.hospitalId === h.id && w.bedType === t.bedType && w.free > 0));
          const nextH = options[0];
          if (!nextH) return;
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, declinedBy: declined, toHospitalId: nextH.id, movedAt: now() } : x)) }));
          {
            notify(`hospital:${nextH.id}`, `Transfer ${t.ref} passed on to you: ${t.problem}. Needs a ${t.bedType.toLowerCase()} bed.`, "/hospital/transfers");
            notify(`doctor:${t.doctorId}`, why === "escalated" ? `Transfer ${t.ref} moved from ${H(t.toHospitalId).short} to ${nextH.short}.` : `${H(t.toHospitalId).short} has no bed. Transfer ${t.ref} moved to ${nextH.short}.`, "/doctor/transfer");
          }
        },
        adjustWard: (id, delta) => set((s) => ({ wards: s.wards.map((w) => (w.id === id ? { ...w, free: Math.max(0, Math.min(w.total, w.free + delta)) } : w)) })),
        markRead: (to) => set((s) => ({ notifications: s.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) })),
        reset: () => set(seed()),
      };
    },
    {
      name: "satchel-demo-v8",
      version: 14,
      // v2: Dr Ben Carter became a medical oncologist, and Orange Hospital lists oncology
      // v3: Bourke's request to Sam for its weekend ED shift
      // v4: Sam lives in North Bourke, close to Bourke District Hospital
      // v5: Sarah, Aisha, Amara and Arjun live near Bourke too
      // v6: a transfer out of Bourke and one coming in from Cobar
      // v7: Broken Hill and Cobar also ask Sam for shifts
      // v8: protocol titles no longer start with the town name
      // v9: the stroke transfer to Dubbo starts on the way, with every step before it done,
      //     and both seeded transfers have the Portal submitted and the family told
      // v10: Bourke -> Dubbo transfer updated to multi-system trauma with vitals, meds and critical health data
      migrate: (persisted, version) => {
        const s = persisted as State;
        if (version < 2) {
          const fresh = seed();
          const ben = fresh.doctors.find((d) => d.id === "ben");
          const orange = fresh.hospitals.find((h) => h.id === "orange");
          if (ben) s.doctors = s.doctors.map((d) => (d.id === "ben" ? { ...d, ...pick(ben) } : d));
          if (orange) s.hospitals = s.hospitals.map((h) => (h.id === "orange" ? { ...h, services: orange.services } : h));
        }
        if (version < 3 && !s.requests.some((r) => r.shiftId === "s1" && r.doctorId === "sam")) {
          const req = bourkeRequest(s.doctors, s.documents, s.shifts, s.hospitals);
          if (req) {
            s.requests = [req, ...s.requests];
            s.notifications = [bourkeNotice(s.shifts.find((x) => x.id === req.shiftId)!.date), ...s.notifications];
          }
        }
        if (version < 4) {
          const home = seedDoctors().find((d) => d.id === "sam");
          if (home) {
            s.doctors = s.doctors.map((d) => (d.id === "sam" ? { ...d, town: home.town, lat: home.lat, lng: home.lng } : d));
            const sam = s.doctors.find((d) => d.id === "sam")!;
            s.requests = s.requests.map((r) => {
              const shift = s.shifts.find((x) => x.id === r.shiftId);
              const hospital = shift && s.hospitals.find((h) => h.id === shift.hospitalId);
              if (r.doctorId !== "sam" || r.status !== "pending" || !shift || !hospital) return r;
              const m = scoreDoctor(sam, shift, hospital, s.documents);
              return { ...r, score: m.score, reason: m.reason };
            });
          }
        }
        if (version < 10) {
          const seeded = seedTransfers().tickets;
          const trauma = seeded.find((t) => t.id === "tkt-bourke-out");
          const inbound = seeded.find((t) => t.id === "tkt-cobar-in");
          if (trauma) {
            s.tickets = s.tickets.some((t) => t.id === trauma.id)
              ? s.tickets.map((t) => (t.id === trauma.id && !t.closed ? trauma : t))
              : [trauma, ...s.tickets];
          }
          if (inbound) {
            s.tickets = s.tickets.map((t) =>
              t.id === inbound.id && !t.closed
                ? { ...inbound, ...t, vitals: t.vitals ?? inbound.vitals, obsAt: t.obsAt ?? inbound.obsAt, findings: t.findings ?? inbound.findings, meds: t.meds ?? inbound.meds, allergies: t.allergies ?? inbound.allergies, reason: t.reason ?? inbound.reason, patientLabel: t.patientLabel ?? inbound.patientLabel, etaMins: t.etaMins ?? inbound.etaMins }
                : t,
            );
          }
        }
        if (version < 9) {
          const fresh = seedTransfers().tickets.find((t) => t.id === "tkt-bourke-out");
          if (fresh) s.tickets = s.tickets.map((t) => (t.id === fresh.id && !t.closed && t.step === 3 ? { ...t, step: fresh.step, timeline: fresh.timeline, done: fresh.done, handover: fresh.handover } : t));
          const inbound = seedTransfers().tickets.find((t) => t.id === "tkt-cobar-in");
          if (inbound) s.tickets = s.tickets.map((t) => (t.id === inbound.id && !t.closed ? { ...t, done: { ...inbound.done, ...t.done } } : t));
        }
        if (version < 8) {
          s.hospitals = s.hospitals.map((h) => ({ ...h, protocols: h.protocols.map((p) => (p.title.startsWith(`${h.town}: `) ? { ...p, title: p.title.slice(h.town.length + 2) } : p)) }));
        }
        if (version < 7) s.requests = [...s.requests, ...moreRequests(s.doctors, s.documents, s.shifts, s.hospitals, s.requests)];
        if (version < 5) {
          const fresh = seedDoctors();
          const moved = ["sarah", "aisha", "mei", "james"];
          s.doctors = s.doctors.map((d) => {
            const f = moved.includes(d.id) && fresh.find((x) => x.id === d.id);
            return f ? { ...d, town: f.town, lat: f.lat, lng: f.lng } : d;
          });
        }
        if (version < 6 && !s.tickets.some((t) => SEED_TICKET_IDS.includes(t.id))) {
          const transfers = seedTransfers();
          s.tickets = [...transfers.tickets, ...s.tickets];
          s.notifications = [...transfers.notifications, ...s.notifications];
        }
        if (version < 14) {
          // Upgrade original demo fixtures only, never later uploads or edits.
          const samples = new Map(seedDocuments(seedDoctors()).map(doc => [doc.id, doc]));
          s.documents = s.documents.map(doc => {
            const sample = samples.get(doc.id);
            if (!sample || !["cv", "id", "ahpra"].includes(doc.typeId) ||
              doc.uploadedAt > sample.uploadedAt || doc.fileName !== sample.fileName ||
              doc.issuer !== sample.issuer || !Object.entries(doc.fields).every(([key, value]) =>
                key === "Last updated" ? Date.parse(value) - Date.parse(doc.uploadedAt) === 90 * 86400000 : value === sample.fields[key])) return doc;
            const extra = Object.fromEntries(Object.entries(sample.fields).filter(([key]) =>
              ["Prescriber number", "Professional address", "Residential address", "Initial NSW registration date",
                "Postal address", "Practice telephone", "Home telephone", "Mobile", "Email", "Date of birth", "Provider number"].includes(key)));
            return { ...doc, fields: { ...extra, ...doc.fields } };
          });
        }
        return s;
      },
    },
  ),
);
