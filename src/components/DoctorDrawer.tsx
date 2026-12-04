"use client";

import { IssuerTile } from "@/components/IssuerTile";
import { BadgeCheck, MapPin } from "lucide-react";
import { checklistItems, docStatus, fmtDate, km } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { Sheet } from "./Sheet";
import { Avatar, StatusBadge } from "./ui";

export function DoctorDrawer({ doctorId, onClose, shiftDate }: { doctorId: string | null; onClose: () => void; shiftDate?: string }) {
  const { doctors, hospitals, documents, me } = useStore();
  const d = doctors.find((x) => x.id === doctorId);
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  return (
    <Sheet open={!!d} onClose={onClose} variant="drawer" title="Doctor profile">
      {d && (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-3xl border border-line">
            <div className="h-20 bg-gradient-to-br from-teal-bright to-teal-brand" />
            <div className="-mt-10 px-5 pb-5">
              <Avatar name={d.name} initials={d.initials} hue={d.hue} photo={d.photo} size={80} ring online={d.available} />
              <p className="mt-2 flex items-center gap-1.5 text-xl font-bold tracking-tight">{d.name} <BadgeCheck className="size-5 fill-teal-brand text-white" /></p>
              <p className="text-sm">{d.title}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" /> {d.town} · {km(d, h)} km from {h.short} · {d.years} years</p>
              <p className="mt-3 text-sm leading-relaxed text-deep/80">{d.bio}</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">Against {h.short}&rsquo;s requirements{shiftDate ? `, valid to ${fmtDate(shiftDate)}` : ""}</p>
            <div className="overflow-hidden rounded-2xl border border-line">
              {checklistItems(documents, d.id, h, shiftDate).map((i) => (
                <div key={i.type.id} className="flex items-center justify-between border-b border-line px-4 py-2.5 text-sm last:border-0">
                  <span className="flex items-center gap-2.5 font-medium"><IssuerTile typeId={i.type.id} issuer={i.doc?.issuer} size={26} /> {i.type.name}</span>
                  {i.state === "expires-before-shift" ? <StatusBadge status="expiring" small label="Expires before shift" /> : <StatusBadge status={i.state === "ok" ? "verified" : (i.state as "expiring" | "expired" | "missing")} small />}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">Experience</p>
            <div className="flex flex-wrap gap-1.5">
              {d.specialties.map((s) => <span key={s} className="rounded-full bg-teal-mist px-2.5 py-1 text-xs font-semibold text-teal-brand">{s}</span>)}
              {d.workedAt.map((w) => <span key={w} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">Worked at {hospitals.find((x) => x.id === w)?.short}</span>)}
            </div>
          </div>
          <p className="text-xs text-muted">Ahpra {d.ahpra} · {Object.values(documents.filter((x) => x.doctorId === d.id)).filter((x) => docStatus(x) !== "expired").length} verified documents</p>
        </div>
      )}
    </Sheet>
  );
}
