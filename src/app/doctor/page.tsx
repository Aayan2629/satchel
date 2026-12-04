"use client";

import { motion } from "framer-motion";
import { AlertTriangle, BadgeCheck, Briefcase, ChevronRight, FileText, MapPin, Pencil, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NotificationBell } from "@/components/Notifications";
import { Sheet } from "@/components/Sheet";
import { Avatar, Button, Progress, SectionTitle, StatusBadge, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { DocCategory } from "@/lib/types";

export default function DoctorProfile() {
  const { me, doctors, documents, setAvailable } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"required" | "all">("required");
  if (!doctor) return null;

  const prog = profileProgress(documents, doctor.id);
  const attention = DOC_TYPES.map((t) => ({ t, doc: findDoc(documents, doctor.id, t.id) }))
    .map((x) => ({ ...x, s: docStatus(x.doc) }))
    .filter((x) => x.s === "expired" || (x.s === "expiring" && x.doc?.expiry && daysUntil(x.doc.expiry) <= 30) || (x.s === "missing" && x.t.required));

  const cats = [...new Set(DOC_TYPES.map((t) => t.category))] as DocCategory[];
  const openType = DOC_TYPES.find((t) => t.id === open);
  const openDoc = open ? findDoc(documents, doctor.id, open) : undefined;

  return (
    <div>
      {/* cover */}
      <div className="relative h-40 bg-gradient-to-br from-teal-bright via-teal-brand to-[#0b4f49]">
        <svg className="absolute inset-0 h-full w-full opacity-20" aria-hidden>
          <defs>
            <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.4" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
        <div className="absolute top-12 right-4 flex gap-2 lg:top-14">
          <NotificationBell to={`doctor:${doctor.id}`} dark />
        </div>
      </div>

      <div className="-mt-14 px-5">
        <div className="flex items-end justify-between">
          <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} size={112} ring online={doctor.available} />
          <Link href="/doctor/onboarding" className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold shadow-soft">
            <Pencil className="size-3.5" /> Edit
          </Link>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <h1 className="text-[26px] leading-tight font-bold tracking-tightest">{doctor.name}</h1>
          <BadgeCheck className="size-6 shrink-0 fill-teal-brand text-white" aria-label="Verified" />
        </div>
        <p className="text-[15px] text-deep/80">{doctor.title}</p>
        <p className="mt-1 flex items-center gap-3 text-sm text-muted">
          <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {doctor.town}</span>
          <span className="inline-flex items-center gap-1"><Briefcase className="size-3.5" /> {doctor.years} years</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {doctor.specialties.map((s) => (
            <span key={s} className="rounded-full bg-teal-mist px-2.5 py-1 text-xs font-semibold text-teal-brand">{s}</span>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-4 px-4">
        {/* availability */}
        <div className="rounded-3xl bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 font-semibold">
                {doctor.available && <span className="pulse-ring relative flex size-2.5 text-emerald-500"><span className="relative size-2.5 rounded-full bg-emerald-500" /></span>}
                Available for shifts
              </p>
              <p className="mt-0.5 text-[13px] text-muted">{doctor.available ? `Hospitals can see you near ${doctor.town}` : "Hidden from hospitals. Location not shared"}</p>
            </div>
            <Switch
              label="Available for shifts"
              checked={doctor.available}
              onChange={(v) => {
                setAvailable(doctor.id, v);
                toast(v ? "You're visible to hospitals" : "You're hidden. Location sharing off", v ? "ok" : "info");
              }}
            />
          </div>
        </div>

        {/* alerts */}
        {attention.length > 0 && (
          <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-800"><AlertTriangle className="size-4" /> Needs your attention</p>
            <ul className="mt-2.5 space-y-2">
              {attention.map(({ t, doc, s }) => (
                <li key={t.id}>
                  <Link href={`/doctor/documents/${t.id}`} className="flex items-center justify-between rounded-2xl bg-white/80 px-3 py-2.5 text-sm">
                    <span>
                      <span className="font-semibold">{t.name}</span>
                      <span className="block text-xs text-amber-700">
                        {s === "missing" ? "Missing" : s === "expired" ? `Expired ${fmtDate(doc!.expiry!)}` : `Expires in ${daysUntil(doc!.expiry!)} days`}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-teal-brand">{s === "missing" ? "Add" : "Renew"} <ChevronRight className="size-4" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* progress */}
        <div className="rounded-3xl bg-white p-4 shadow-soft">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold">Required to work</span>
            <span className="font-bold text-teal-brand">{prog.reqDone} of {prog.reqTotal}</span>
          </div>
          <Progress value={prog.reqDone} max={prog.reqTotal} />
          <div className="mt-4 mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-muted">Optional</span>
            <span className="font-semibold text-muted">{prog.optDone} of {prog.optTotal}</span>
          </div>
          <Progress value={prog.optDone} max={prog.optTotal} tone="slate" />
          <p className="mt-3 text-xs text-muted">Optional items never block a shift. Hospitals may ask for some of them.</p>
        </div>

        {/* about */}
        <div className="rounded-3xl bg-white p-4 shadow-soft">
          <p className="text-sm font-semibold">About</p>
          <p className="mt-1 text-sm leading-relaxed text-deep/80">{doctor.bio}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><ShieldCheck className="size-3.5 text-teal-brand" /> Ahpra {doctor.ahpra} · checked against the register</p>
        </div>

        {/* documents */}
        <div>
          <SectionTitle
            action={
              <div className="flex rounded-full bg-slate-100 p-0.5 text-xs font-semibold">
                {(["required", "all"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)} className={cn("cursor-pointer rounded-full px-3 py-1.5 capitalize transition", filter === f ? "bg-white text-deep shadow-sm" : "text-muted")}>
                    {f}
                  </button>
                ))}
              </div>
            }
          >
            Your Satchel
          </SectionTitle>
          <div className="space-y-5">
            {cats.map((c) => {
              const types = DOC_TYPES.filter((t) => t.category === c && (filter === "all" || t.required));
              if (!types.length) return null;
              return (
                <div key={c}>
                  <p className="mb-2 px-1 text-xs font-semibold text-muted">{c}</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {types.map((t) => {
                      const doc = findDoc(documents, doctor.id, t.id);
                      const s = docStatus(doc);
                      return (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          key={t.id}
                          onClick={() => (s === "missing" ? router.push(`/doctor/documents/${t.id}`) : setOpen(t.id))}
                          className={cn("cursor-pointer rounded-2xl bg-white p-3 text-left shadow-soft ring-1 transition hover:ring-teal-brand/30", s === "missing" ? "ring-slate-200" : "ring-transparent")}
                        >
                          <div className="flex items-start justify-between">
                            <span className={cn("flex size-8 items-center justify-center rounded-xl", s === "missing" ? "bg-slate-100 text-slate-400" : "bg-teal-mist text-teal-brand")}>
                              {s === "missing" ? <Plus className="size-4" /> : <FileText className="size-4" />}
                            </span>
                            {!t.required && <span className="text-[10px] font-semibold text-slate-400">Optional</span>}
                          </div>
                          <p className="mt-2 text-[13px] leading-tight font-semibold">{t.short}</p>
                          <div className="mt-1.5"><StatusBadge status={s} small label={s === "expiring" && doc?.expiry ? `${daysUntil(doc.expiry)} days left` : undefined} /></div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={openType?.name}>
        {openType && openDoc && (
          <div className="space-y-4">
            <StatusBadge status={docStatus(openDoc)} />
            <dl className="divide-y divide-line rounded-2xl border border-line">
              {Object.entries(openDoc.fields).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
              {openDoc.issuer && (
                <div className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-muted">Issuer</dt>
                  <dd className="text-right font-semibold">{openDoc.issuer}</dd>
                </div>
              )}
              {openDoc.expiry && (
                <div className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-muted">Expires</dt>
                  <dd className="text-right font-semibold">{fmtDate(openDoc.expiry, { day: "numeric", month: "long", year: "numeric" })}</dd>
                </div>
              )}
            </dl>
            <p className="text-xs text-muted">File: {openDoc.fileName} · added {fmtDate(openDoc.uploadedAt)}</p>
            <Link href={`/doctor/documents/${openType.id}`}>
              <Button className="w-full">Upload a newer version</Button>
            </Link>
          </div>
        )}
      </Sheet>
    </div>
  );
}
