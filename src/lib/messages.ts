import { uid } from "./logic";

// chat between a doctor and a hospital, opened by a shift or a transfer

export type MsgCard =
  | { kind: "shift"; shiftId: string }
  | { kind: "pack"; hospitalId: string }
  | { kind: "travel"; title: string; lines: string[] }
  | { kind: "stay"; title: string; lines: string[] }
  | { kind: "firstday"; hospitalId: string }
  | { kind: "transfer"; ticketId: string };

export interface Message {
  id: string;
  from: "doctor" | "hospital" | "system";
  text?: string;
  card?: MsgCard;
  at: string;
}

export interface Thread {
  id: string;
  kind: "shift" | "transfer" | "general";
  doctorId: string;
  hospitalId: string;
  title: string;
  shiftId?: string;
  ticketId?: string;
  messages: Message[];
  unreadDoctor: number;
  unreadHospital: number;
  updatedAt: string;
}

// people who answer for each hospital (demo names)
export const STAFF: Record<string, { name: string; role: string }> = {
  bourke: { name: "Kate Murray", role: "Medical workforce" },
  cobar: { name: "Tom Nguyen", role: "Medical workforce" },
  walgett: { name: "Leah Edwards", role: "Nurse unit manager" },
  brokenhill: { name: "Sam Okafor", role: "Medical workforce" },
  dubbo: { name: "Dr Rachel Lim", role: "ED consultant on call" },
  orange: { name: "Nadia Haddad", role: "Patient flow" },
};

export const msg = (from: Message["from"], text?: string, card?: MsgCard, minsAgo = 0): Message => ({
  id: uid("m"),
  from,
  text,
  card,
  at: new Date(Date.now() - minsAgo * 60000).toISOString(),
});

export function seedThreads(): Thread[] {
  const t = (minsAgo: number) => new Date(Date.now() - minsAgo * 60000).toISOString();
  return [
    {
      id: "th-walgett", kind: "general", doctorId: "priya", hospitalId: "walgett", title: "Walgett Hospital",
      messages: [
        msg("hospital", "Hi Priya, your Walgett pack is still valid until March.", undefined, 190),
        msg("hospital", "Want first pick of the Christmas roster? We're short on 26 and 27 Dec.", undefined, 188),
      ],
      unreadDoctor: 2, unreadHospital: 0, updatedAt: t(188),
    },
    {
      id: "th-cobar", kind: "general", doctorId: "priya", hospitalId: "cobar", title: "Cobar District Hospital",
      messages: [
        msg("hospital", "Thanks again for covering last weekend. The team loved having you back.", undefined, 2900),
        msg("doctor", "Anytime! Happy to come back in January.", undefined, 2880),
        msg("hospital", "We'll hold you to that. Same cottage as last time.", undefined, 2870),
      ],
      unreadDoctor: 0, unreadHospital: 0, updatedAt: t(2870),
    },
  ];
}

// the messages a hospital sends the moment a doctor accepts a shift
export function welcomeMessages(o: { first: string; hospitalId: string; shiftId: string; town: string; date: string; start: string }): Message[] {
  const staff = STAFF[o.hospitalId];
  return [
    msg("system", undefined, { kind: "shift", shiftId: o.shiftId }),
    msg("hospital", `Hi ${o.first}, it's ${staff.name.split(" ")[0]} from ${staff.role.toLowerCase()}. Thank you so much for taking this one!`),
    msg("hospital", "Here's everything for your shift. Your pack is mostly done from your Satchel already.", { kind: "pack", hospitalId: o.hospitalId }),
    msg("hospital", undefined, { kind: "travel", title: `Flight to ${o.town}`, lines: [`Regional flight, the afternoon before your ${o.start} start`, "Booked and paid by us. Ticket arrives by email"] }),
    msg("hospital", undefined, { kind: "stay", title: "Staff cottage 2", lines: ["5 minute walk to the hospital", "Key at ED reception, any time"] }),
    msg("hospital", "Anything you need, message me here. I'm on 8 to 5 and check this on weekends too."),
  ];
}

export const DOCTOR_QUICK: Record<Thread["kind"], string[]> = {
  shift: ["Thanks, all looks good!", "Can I get an airport pickup?", "Where do I park?", "Running 15 min late", "On my way"],
  general: ["Yes please, put me down", "Can you send the dates?", "Thanks!"],
  transfer: ["Patient stable, leaving now", "Vitals updated in the ticket", "ETA 20 minutes", "Thank you team"],
};

export const HOSPITAL_QUICK: Record<Thread["kind"], string[]> = {
  shift: ["Pickup arranged, look for the Satchel sign", "Parking is free behind ED", "No worries, see you soon", "Your roster is attached"],
  general: ["Great, you're booked in", "I'll send the dates now", "Thanks!"],
  transfer: ["Team is ready in resus", "Bed confirmed, come straight up", "Retrieval team is 10 minutes out", "Received, thank you"],
};

// scripted answers so the demo feels alive when the doctor taps a quick reply
export const AUTO_REPLY: Record<string, string> = {
  "Thanks, all looks good!": "Perfect. See you soon!",
  "Can I get an airport pickup?": "Of course. Our driver Gary will meet you at arrivals with a Satchel sign.",
  "Where do I park?": "Free staff parking behind ED. Your pass is with the key at reception.",
  "Running 15 min late": "No stress, I'll let the ED team know.",
  "On my way": "Safe travels! Night team knows you're coming.",
  "Yes please, put me down": "Done! You're on for 26 and 27 Dec. Request coming through now.",
  "Can you send the dates?": "26 and 27 Dec, 08:00 to 20:00, $230 an hour.",
  "Thanks!": "Any time.",
  "Patient stable, leaving now": "Received. Cath lab is setting up now.",
  "Vitals updated in the ticket": "Got them, thanks.",
  "ETA 20 minutes": "We'll meet you at the ambulance bay.",
  "Thank you team": "Thanks for the clear handover. Made it easy.",
};
