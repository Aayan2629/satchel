/* pin kinds and drawings for the doctor's Hospitals map, kept free of map libraries */

export type PinKind = "approved" | "joined" | "join" | "request" | "urgent";

export interface HospitalPin {
  id: string;
  name: string;
  lat: number;
  lng: number;
  kind: PinKind;
  /* referral (main) hospital: drawn larger */
  main?: boolean;
  /* open shift requests for this doctor */
  requests?: number;
}

export interface Me {
  lat: number;
  lng: number;
  initials: string;
  photo?: string;
}

export const NIGHT = "#1B1626";
export const VIOLET = "#6F52E6";
const CORAL = "#F2896A";
const RED = "#B42318";

export const PIN_STYLE: Record<PinKind, { fill: string; stroke: string; glyph: string; label: string }> = {
  approved: { fill: VIOLET, stroke: "#fff", glyph: "#fff", label: "Approved" },
  joined: { fill: "#fff", stroke: VIOLET, glyph: VIOLET, label: "Joined" },
  join: { fill: "#fff", stroke: NIGHT, glyph: NIGHT, label: "Can join" },
  request: { fill: CORAL, stroke: "#fff", glyph: "#fff", label: "Shift request" },
  urgent: { fill: RED, stroke: "#fff", glyph: "#fff", label: "Urgent" },
};

const GLYPH: Record<PinKind, (c: string) => string> = {
  approved: (c) => `<path d="M34 50 l11 11 l22 -24" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  joined: (c) => `<circle cx="50" cy="48" r="17" fill="none" stroke="${c}" stroke-width="6"/><path d="M50 38 v11 l7 5" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  join: (c) => `<path d="M50 32 v32 M34 48 h32" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
  request: () => "",
  urgent: (c) => `<path d="M54 26 L36 52 h13 l-4 22 l19 -28 h-13 z" fill="${c}"/>`,
};

export function pinSvg(p: Pick<HospitalPin, "kind" | "main" | "requests">, active: boolean) {
  const st = PIN_STYLE[p.kind];
  const w = (p.main ? 46 : 36) + (active ? 8 : 0);
  const h = Math.round(w * 1.2);
  const count = p.kind === "request" ? `<text x="50" y="62" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="40" fill="#fff">${p.requests ?? 1}</text>` : "";
  return {
    w,
    h,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${w}" height="${h}"><path d="M50 116 C50 116 10 76 10 48 a40 40 0 0 1 80 0 C90 76 50 116 50 116 Z" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.fill === "#fff" ? 7 : 5}"/>${GLYPH[p.kind](st.glyph)}${count}</svg>`,
  };
}

