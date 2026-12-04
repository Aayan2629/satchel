"use client";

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

const MONO: Record<string, string> = { cv: "CV", referees: "RF", photo: "PH" };

// white tile with the issuer's logo; things the doctor makes themselves use the Satchel mark
export function IssuerTile({ typeId, issuer, size = 48 }: { typeId: string; issuer?: string; size?: number }) {
  const domain = issuerDomain(typeId, issuer);
  const [failed, setFailed] = useState(false);
  if (!domain || failed) {
    return (
      <span className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5eead4] via-[#14b8a6] to-[#0e7490] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35)]" style={{ width: size, height: size, fontSize: size * 0.27 }}>
        {MONO[typeId] ?? typeId.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  const direct = DIRECT[domain];
  if (direct) {
    return (
      <span className="flex shrink-0 items-center justify-center rounded-xl shadow-[0_4px_12px_-6px_rgba(10,46,44,.35)]" style={{ width: size, height: size, background: direct.bg }} title={domain}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={direct.src} alt="" className="object-contain" style={{ width: size * 0.82, height: size * 0.82 }} onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_4px_12px_-6px_rgba(10,46,44,.35)] ring-1 ring-black/[.06]" style={{ width: size, height: size }} title={domain}>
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
