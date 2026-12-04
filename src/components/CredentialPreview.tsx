"use client";

import { IssuerLogo, IssuerTile } from "@/components/IssuerTile";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { docType } from "@/lib/data";
import { docStatus, fmtDate } from "@/lib/logic";
import type { Doctor, DoctorDocument } from "@/lib/types";
import { Avatar, StatusBadge, cn } from "./ui";

// how each kind of document looks, with the issuer logo loaded from their own site
const LOOK: Record<string, { title: string; kind: "cert" | "card" | "letter"; hue: number; issuer: string }> = {
  ahpra: { title: "Certificate of Registration", kind: "cert", hue: 200, issuer: "Medical Board of Australia" },
  degree: { title: "Testamur", kind: "cert", hue: 350, issuer: "University" },
  fellowship: { title: "Certificate of Fellowship", kind: "cert", hue: 40, issuer: "Specialist College" },
  indemnity: { title: "Certificate of Insurance", kind: "letter", hue: 215, issuer: "Avant Mutual" },
  cv: { title: "Curriculum Vitae", kind: "letter", hue: 172, issuer: "Self" },
  referees: { title: "Referee Reports", kind: "letter", hue: 172, issuer: "Referees" },
  id: { title: "Driver Licence", kind: "card", hue: 160, issuer: "Licensing authority" },
  workrights: { title: "Proof of Citizenship", kind: "letter", hue: 210, issuer: "Department of Home Affairs" },
  photo: { title: "ID Badge Photo", kind: "card", hue: 172, issuer: "Self" },
  police: { title: "National Police Certificate", kind: "letter", hue: 225, issuer: "National police check" },
  wwcc: { title: "Working With Children Check", kind: "card", hue: 28, issuer: "Office of the Children's Guardian" },
  hepb: { title: "Pathology Report: Hepatitis B Serology", kind: "letter", hue: 150, issuer: "Pathology lab" },
  als: { title: "Advanced Life Support Certificate", kind: "cert", hue: 0, issuer: "Resuscitation training provider" },
};

export function CredentialPreview({ doc, doctor, compact = false }: { doc: DoctorDocument; doctor: Doctor; compact?: boolean }) {
  const t = docType(doc.typeId);
  const look = LOOK[doc.typeId] ?? { title: t.name, kind: "letter" as const, hue: 172, issuer: doc.issuer ?? "Issuer" };
  const issuer = doc.issuer ?? look.issuer;
  const status = docStatus(doc);
  const accent = `hsl(${look.hue} 60% 38%)`;
  const soft = `hsl(${look.hue} 70% 96%)`;

  return (
    <div className="space-y-3">
      <div
        className={cn("relative overflow-hidden bg-white shadow-[0_1px_0_rgba(0,0,0,.04),0_18px_40px_-20px_rgba(10,46,44,.45)] ring-1 ring-black/5", look.kind === "card" ? "mx-auto aspect-[1.586] max-w-[340px] rounded-2xl" : "rounded-xl", compact && "scale-[.98]")}
        style={{ backgroundImage: `repeating-radial-gradient(circle at 100% 0%, ${soft} 0 2px, transparent 2px 9px)` }}
      >
        {/* watermark */}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[44px] font-black tracking-[0.3em] text-black/[.04] select-none" style={{ transform: "rotate(-24deg)" }}>
          SAMPLE
        </span>
        {look.kind === "card" ? (
          <div className="relative flex h-full flex-col p-4" style={{ background: `linear-gradient(135deg, ${soft}, #fff 60%)` }}>
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color: accent }}>{issuer}</p>
              <IssuerLogo typeId={doc.typeId} issuer={doc.issuer} size={26} />
            </div>
            <p className="mt-1 text-[15px] font-extrabold tracking-tight">{look.title}</p>
            <div className="mt-auto flex items-end gap-3">
              <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={58} />
              <div className="min-w-0 flex-1 text-[10.5px] leading-tight">
                <p className="truncate text-[13px] font-bold uppercase">{doctor.name.replace("Dr ", "")}</p>
                {Object.entries(doc.fields).slice(0, 2).map(([k, v]) => (
                  <p key={k} className="truncate text-black/60">{k}: <span className="font-semibold text-black/80">{v}</span></p>
                ))}
                {doc.expiry && <p className="text-black/60">Expires <span className="font-semibold text-black/80">{fmtDate(doc.expiry, { day: "2-digit", month: "2-digit", year: "numeric" })}</span></p>}
              </div>
            </div>
          </div>
        ) : look.kind === "cert" ? (
          <div className="relative m-2 rounded-lg border-[3px] border-double p-5 text-center" style={{ borderColor: accent }}>
            <div className="flex justify-center"><IssuerLogo typeId={doc.typeId} issuer={doc.issuer} size={34} /></div>
            <p className="mt-2 text-[10px] font-bold tracking-[0.25em] uppercase" style={{ color: accent }}>{issuer}</p>
            <p className="mt-3 font-serif text-[20px] leading-tight font-semibold italic">{look.title}</p>
            <p className="mt-3 text-[11px] text-black/55">This is to certify that</p>
            <p className="mt-1 font-serif text-[19px] font-semibold">{doctor.name}</p>
            <div className="mx-auto mt-3 max-w-[260px] space-y-0.5 text-[11px] text-black/65">
              {Object.entries(doc.fields).map(([k, v]) => (
                <p key={k}>{k}: <span className="font-semibold text-black/85">{v}</span></p>
              ))}
              {doc.expiry && <p>Valid until <span className="font-semibold text-black/85">{fmtDate(doc.expiry, { day: "numeric", month: "long", year: "numeric" })}</span></p>}
            </div>
            <div className="mt-4 flex items-end justify-between px-2">
              <span className="w-20 border-t border-black/30 pt-1 text-[9px] text-black/45">Registrar</span>
              <span className="flex size-12 items-center justify-center rounded-full text-white" style={{ background: `radial-gradient(circle, hsl(${look.hue} 60% 50%), ${accent})` }}>
                <ShieldCheck className="size-6" />
              </span>
              <span className="w-20 border-t border-black/30 pt-1 text-[9px] text-black/45">Date</span>
            </div>
          </div>
        ) : (
          <div className="relative p-5">
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: `hsl(${look.hue} 40% 85%)` }}>
              <div className="flex items-center gap-2">
                <IssuerTile typeId={doc.typeId} issuer={doc.issuer} size={30} />
                <p className="text-[11px] font-bold tracking-wide uppercase" style={{ color: accent }}>{issuer}</p>
              </div>
              <p className="text-[10px] text-black/45">Ref {doc.id.slice(-6).toUpperCase()}</p>
            </div>
            <p className="mt-3 text-[16px] font-extrabold tracking-tight">{look.title}</p>
            <p className="mt-0.5 text-[11.5px] text-black/55">Issued to {doctor.name}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
              {Object.entries(doc.fields).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-black/45">{k}</dt>
                  <dd className="font-semibold text-black/85">{v}</dd>
                </div>
              ))}
              {doc.expiry && (
                <div>
                  <dt className="text-black/45">Expiry</dt>
                  <dd className="font-semibold text-black/85">{fmtDate(doc.expiry, { day: "numeric", month: "short", year: "numeric" })}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-black/[.05]" />
              <div className="h-1.5 w-4/5 rounded-full bg-black/[.05]" />
              <div className="h-1.5 w-2/3 rounded-full bg-black/[.05]" />
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-teal-brand"><BadgeCheck className="size-4" /> Checked by Satchel</span>
        <StatusBadge status={status} small />
      </div>
    </div>
  );
}
