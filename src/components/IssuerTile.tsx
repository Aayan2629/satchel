"use client";

import {
  Award, BadgeCheck, Baby, BookOpen, Camera, CreditCard, FileCheck2, FileText, Flame, Globe, GraduationCap, HandHeart, HeartPulse, IdCard,
  Microscope, Receipt, ShieldCheck, Stethoscope, Syringe, Umbrella, Users, type LucideIcon,
} from "lucide-react";
import { useState } from "react";

// each credential's real issuer, so the logo can be loaded from their own website
export const ISSUER_DOMAIN: Record<string, string> = {
  ahpra: "ahpra.gov.au", degree: "amc.org.au", fellowship: "acem.org.au", indemnity: "avant.org.au", id: "service.nsw.gov.au",
  workrights: "homeaffairs.gov.au", police: "afp.gov.au", wwcc: "ocg.nsw.gov.au", hepb: "health.nsw.gov.au", mmr: "servicesaustralia.gov.au",
  varicella: "servicesaustralia.gov.au", pertussis: "servicesaustralia.gov.au", flu: "servicesaustralia.gov.au", tb: "health.nsw.gov.au",
  als: "resus.org.au", hand: "hha.org.au", fire: "heti.nsw.gov.au", child: "heti.nsw.gov.au", cultural: "heti.nsw.gov.au",
  scope: "health.nsw.gov.au", cpd: "medicalboard.gov.au", medicare: "servicesaustralia.gov.au", declaration: "medicalboard.gov.au", tax: "ato.gov.au",
};

// universities and colleges named on a doctor's degree or fellowship
export const SCHOOL_DOMAIN: Record<string, string> = {
  "University of Sydney": "sydney.edu.au", "University of Adelaide": "adelaide.edu.au", "Western Sydney University": "westernsydney.edu.au",
  "University of Newcastle": "newcastle.edu.au", "Australasian College for Emergency Medicine": "acem.org.au", ACEM: "acem.org.au",
  RACP: "racp.edu.au", "RACP and RCPA": "racp.edu.au", ANZCA: "anzca.edu.au", RANZCR: "ranzcr.com", ACRRM: "acrrm.org.au",
};

// sites whose favicon is too small, so we use the logo from their own page
const DIRECT: Record<string, { src: string; bg: string }> = {
  "afp.gov.au": { src: "https://www.afp.gov.au/themes/custom/subthemes/afp/logo.png", bg: "#0b2545" },
};

export const logoUrl = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

export function issuerDomain(typeId: string, issuer?: string) {
  return (issuer && SCHOOL_DOMAIN[issuer]) || ISSUER_DOMAIN[typeId];
}

// an icon that matches each document, used when there is no issuer logo (or it can't load)
const ICON: Record<string, { Icon: LucideIcon; hue: number }> = {
  ahpra: { Icon: ShieldCheck, hue: 172 }, degree: { Icon: GraduationCap, hue: 235 }, fellowship: { Icon: Award, hue: 260 }, indemnity: { Icon: Umbrella, hue: 200 },
  cv: { Icon: FileText, hue: 180 }, referees: { Icon: Users, hue: 190 }, id: { Icon: IdCard, hue: 215 }, workrights: { Icon: Globe, hue: 205 },
  photo: { Icon: Camera, hue: 165 }, police: { Icon: BadgeCheck, hue: 222 }, wwcc: { Icon: Baby, hue: 330 }, hepb: { Icon: Syringe, hue: 150 },
  mmr: { Icon: Syringe, hue: 150 }, varicella: { Icon: Syringe, hue: 150 }, pertussis: { Icon: Syringe, hue: 150 }, flu: { Icon: Syringe, hue: 150 },
  tb: { Icon: Microscope, hue: 140 }, als: { Icon: HeartPulse, hue: 350 }, hand: { Icon: HandHeart, hue: 185 }, fire: { Icon: Flame, hue: 18 },
  child: { Icon: Baby, hue: 330 }, cultural: { Icon: Users, hue: 30 }, scope: { Icon: Stethoscope, hue: 172 }, cpd: { Icon: BookOpen, hue: 245 },
  medicare: { Icon: CreditCard, hue: 210 }, declaration: { Icon: FileCheck2, hue: 172 }, tax: { Icon: Receipt, hue: 45 },
};

export function DocIcon({ typeId, size = 48 }: { typeId: string; size?: number }) {
  const { Icon, hue } = ICON[typeId] ?? { Icon: FileText, hue: 172 };
  return (
    <span
      className="flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        color: `hsl(${hue} 65% 34%)`,
        background: `linear-gradient(160deg, hsl(${hue} 80% 96%), hsl(${hue} 70% 89%))`,
        boxShadow: `inset 0 1px 0 #fff, 0 0 0 1px hsl(${hue} 50% 40% / .12), 0 6px 14px -8px hsl(${hue} 60% 30% / .45)`,
      }}
    >
      <Icon style={{ width: size * 0.46, height: size * 0.46 }} strokeWidth={2} />
    </span>
  );
}

// white tile with the issuer's logo; things the doctor makes themselves use the Satchel mark
export function IssuerTile({ typeId, issuer, size = 48 }: { typeId: string; issuer?: string; size?: number }) {
  const domain = issuerDomain(typeId, issuer);
  const [failed, setFailed] = useState(false);
  if (!domain || failed) return <DocIcon typeId={typeId} size={size} />;
  const direct = DIRECT[domain];
  if (direct) {
    return (
      <span className="flex shrink-0 items-center justify-center shadow-[0_6px_14px_-8px_rgba(10,46,44,.4)]" style={{ width: size, height: size, borderRadius: size * 0.3, background: direct.bg }} title={domain}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={direct.src} alt="" className="object-contain" style={{ width: size * 0.82, height: size * 0.82 }} onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center justify-center bg-white shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(10,46,44,.07),0_6px_14px_-8px_rgba(10,46,44,.4)]" style={{ width: size, height: size, borderRadius: size * 0.3 }} title={domain}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoUrl(domain)}
        alt=""
        className="object-contain"
        style={{ width: size * 0.62, height: size * 0.62 }}
        onLoad={(e) => e.currentTarget.naturalWidth <= 16 && setFailed(true)}
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export function IssuerLogo({ typeId, issuer, size = 22 }: { typeId: string; issuer?: string; size?: number }) {
  const domain = issuerDomain(typeId, issuer);
  const [failed, setFailed] = useState(false);
  if (!domain || failed) return null;
  if (DIRECT[domain]) return <IssuerTile typeId={typeId} issuer={issuer} size={size + 6} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logoUrl(domain)} alt="" width={size} height={size} className="shrink-0 rounded object-contain" onLoad={(e) => e.currentTarget.naturalWidth <= 16 && setFailed(true)} onError={() => setFailed(true)} />;
}
