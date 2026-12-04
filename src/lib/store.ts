"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { HOSPITALS, WARDS, seedDoctors, seedDocuments, seedShifts } from "./data";
import { DEFAULT_WEIGHTS, km, uid, type Weights } from "./logic";
import type { AppNotification, Checklist, Doctor, DoctorDocument, Hospital, Shift, ShiftRequest, TransferTicket, Ward } from "./types";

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
  createTicket: (t: Omit<TransferTicket, "id" | "ref" | "step" | "timeline" | "declinedBy" | "createdAt" | "closed">) => string;
  advanceTicket: (id: string) => void;
  noBed: (id: string) => void;
  teamReady: (id: string, index: number) => void;
  adjustWard: (id: string, delta: number) => void;
  markRead: (to: string) => void;
  reset: () => void;
}

const now = () => new Date().toISOString();

function seed() {
  const doctors = seedDoctors();
  return {
    doctors,
    documents: seedDocuments(doctors),
    hospitals: HOSPITALS,
    wards: WARDS,
    shifts: seedShifts(),
    requests: [] as ShiftRequest[],
    shortlist: {} as Record<string, string[]>,
    checklists: [] as Checklist[],
    tickets: [] as TransferTicket[],
    notifications: [
      { id: "n0", to: "doctor:priya", text: "Your indemnity insurance expires in 5 days. Renew it to stay ready for shifts.", at: now(), read: false, href: "/doctor" },
    ] as AppNotification[],
    weights: DEFAULT_WEIGHTS,
    me: { doctorId: "priya", hospitalId: "bourke" },
  };
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const notify = (to: string, text: string, href?: string) =>
        set((s) => ({ notifications: [{ id: uid("n"), to, text, at: now(), read: false, href }, ...s.notifications] }));
      const H = (id: string) => get().hospitals.find((h) => h.id === id)!;
      const D = (id: string) => get().doctors.find((d) => d.id === id)!;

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
          notify(`hospital:${shift.hospitalId}`, `${D(req.doctorId).name} accepted the ${shift.specialty.toLowerCase()} shift on ${shift.date}. Their onboarding checklist has started.`, "/hospital/onboarding");
          get().joinHospital(req.doctorId, shift.hospitalId, shift.id);
        },
        joinHospital: (doctorId, hospitalId, shiftId) => {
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
        },
        createTicket: (t) => {
          const id = uid("tkt");
          const ref = `${H(t.fromHospitalId).short.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`;
          set((s) => ({ tickets: [{ ...t, id, ref, step: 0, timeline: [{ step: 0, at: now() }], declinedBy: [], createdAt: now(), closed: false }, ...s.tickets] }));
          notify(`hospital:${t.toHospitalId}`, `New ${t.urgency.toLowerCase()} transfer request from ${H(t.fromHospitalId).short}: ${t.problem}. Needs a ${t.bedType.toLowerCase()} bed.`, "/hospital/transfers");
          return id;
        },
        advanceTicket: (id) => {
          const t = get().tickets.find((x) => x.id === id)!;
          if (t.closed) return;
          const step = t.step + 1;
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
                    ...(closed ? { problem: "Clinical details deleted after close", needs: [], ageRange: "Removed", redactions: [], vitals: undefined, findings: undefined, reason: undefined, patientLabel: undefined } : {}),
                  }
                : x,
            ),
          }));
          const labels = ["Requested", "Accepted", "Bed confirmed", "Transport booked", "On the way", "Arrived", "Closed"];
          notify(`doctor:${t.doctorId}`, `Transfer ${t.ref}: ${labels[step]}.`, "/doctor/transfer");
          notify(`hospital:${t.fromHospitalId}`, `Transfer ${t.ref} to ${H(t.toHospitalId).short}: ${labels[step]}.`, "/hospital/transfers");
        },
        teamReady: (id, index) => {
          const t = get().tickets.find((x) => x.id === id);
          if (!t?.team) return;
          const team = t.team.map((m, i) => (i === index ? { ...m, ready: !m.ready } : m));
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, team } : x)) }));
          const ready = team.filter((m) => m.ready).length;
          if (ready === team.length) notify(`doctor:${t.doctorId}`, `${H(t.toHospitalId).short} team is ready for ${t.ref}. Everyone is waiting.`, "/doctor/transfer");
        },
        noBed: (id) => {
          const t = get().tickets.find((x) => x.id === id)!;
          const declined = [...t.declinedBy, t.toHospitalId];
          const from = H(t.fromHospitalId);
          const options = get()
            .hospitals.filter((h) => h.id !== t.fromHospitalId && !declined.includes(h.id))
            .filter((h) => get().wards.some((w) => w.hospitalId === h.id && w.bedType === t.bedType && w.free > 0))
            .sort((a, b) => km(from, a) - km(from, b));
          const nextH = options[0];
          set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, declinedBy: declined, toHospitalId: nextH ? nextH.id : x.toHospitalId } : x)) }));
          if (nextH) {
            notify(`hospital:${nextH.id}`, `Transfer ${t.ref} passed on to you: ${t.problem}. Needs a ${t.bedType.toLowerCase()} bed.`, "/hospital/transfers");
            notify(`doctor:${t.doctorId}`, `${H(t.toHospitalId).short} has no bed. Transfer ${t.ref} moved to ${nextH.short}.`, "/doctor/transfer");
          }
        },
        adjustWard: (id, delta) => set((s) => ({ wards: s.wards.map((w) => (w.id === id ? { ...w, free: Math.max(0, Math.min(w.total, w.free + delta)) } : w)) })),
        markRead: (to) => set((s) => ({ notifications: s.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) })),
        reset: () => set(seed()),
      };
    },
    { name: "satchel-demo-v5", version: 1 },
  ),
);
