"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, BadgeCheck, Briefcase, Camera, ChevronRight, Eye, GraduationCap, MapPin, Pencil, Plus, Search, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CredentialPreview } from "@/components/CredentialPreview";
import { IssuerTile } from "@/components/IssuerTile";
import { NotificationBell } from "@/components/Notifications";
import { Sheet } from "@/components/Sheet";
import { Avatar, Button, Crest, Mark, StatusBadge, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { COVERS, DOC_TYPES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";

function Section({ title, onAdd, children, sub }: { title: string; sub?: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <section className="bg-white px-4 pt-4 pb-2 shadow-[0_0_0_1px_rgba(0,0,0,.04)]">
      <div className="mb-1 flex items-center justify-between">
        <div>
          <h2 className="text-[19px] font-bold tracking-tight">{title}</h2>
          {sub && <p className="text-[12.5px] text-muted">{sub}</p>}
        </div>
        {onAdd && (
          <button onClick={onAdd} aria-label={`Add to ${title}`} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-deep/70 hover:bg-black/5">
            <Plus className="size-5" />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

export default function DoctorProfile() {
  const router = useRouter();
  const { me, doctors, documents, hospitals, requests, setAvailable } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId);
  const [preview, setPreview] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [showAllCreds, setShowAllCreds] = useState(false);
  const [openSheet, setOpenSheet] = useState(false);
  if (!doctor) return null;

  const prog = profileProgress(documents, doctor.id);
  const pct = (prog.reqDone / prog.reqTotal) * 0.7 + (prog.optDone / prog.optTotal) * 0.3;
  const strength = pct >= 0.85 ? "All-star" : pct >= 0.6 ? "Advanced" : pct >= 0.35 ? "Intermediate" : "Beginner";
  const attention = DOC_TYPES.map((t) => ({ t, doc: findDoc(documents, doctor.id, t.id) }))
    .map((x) => ({ ...x, s: docStatus(x.doc) }))
    .filter((x) => x.s === "expired" || (x.s === "expiring" && x.doc?.expiry && daysUntil(x.doc.expiry) <= 30) || (x.s === "missing" && x.t.required));
  const nextMissing = DOC_TYPES.find((t) => docStatus(findDoc(documents, doctor.id, t.id)) === "missing");

  const creds = DOC_TYPES.map((t) => ({ t, doc: findDoc(documents, doctor.id, t.id) })).filter((x) => x.doc);
  const ordered = [...creds.filter((c) => c.t.required), ...creds.filter((c) => !c.t.required)];
  const shownCreds = showAllCreds ? ordered : ordered.slice(0, 4);
  const pDoc = preview ? findDoc(documents, doctor.id, preview) : undefined;
  const myRequests = requests.filter((r) => r.doctorId === doctor.id).length;
  const hospCount = new Set(doctor.experience.map((e) => e.org)).size;

  return (
    <div className="min-h-full bg-[#f3f2ef] pb-6">
      {/* top bar */}
      <div className="sticky top-0 z-20 flex items-center gap-2.5 bg-white/90 px-3 pt-11 pb-2.5 backdrop-blur-xl lg:pt-12">
        <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={34} />
        <Link href="/doctor/hospitals" className="flex h-9 flex-1 items-center gap-2 rounded-lg bg-[#edf3f8] px-3 text-[14px] text-slate-500">
          <Search className="size-4" /> Search hospitals and shifts
        </Link>
        <NotificationBell to={`doctor:${doctor.id}`} />
      </div>

      {/* intro card */}
      <section className="overflow-hidden bg-white shadow-[0_0_0_1px_rgba(0,0,0,.04)]">
        <div className="relative h-28" style={{ background: doctor.cover ?? COVERS[0] }}>
          <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
            <defs>
              <pattern id="cv" width="22" height="22" patternUnits="userSpaceOnUse">
                <path d="M11 6v10M6 11h10" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cv)" />
          </svg>
          <button onClick={() => toast("Cover photos are coming soon", "info")} aria-label="Change cover" className="absolute top-2.5 right-2.5 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-teal-brand shadow"><Camera className="size-4" /></button>
        </div>
        <div className="px-4 pb-4">
          <div className="-mt-[60px] flex items-end justify-between">
            <button onClick={() => setOpenSheet(true)} aria-label="Open to shifts settings" className="cursor-pointer rounded-full ring-4 ring-white">
              <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={120} open={doctor.available} />
            </button>
            <Link href="/doctor/onboarding" aria-label="Edit intro" className="mb-1 flex size-9 items-center justify-center rounded-full text-deep/70 hover:bg-black/5"><Pencil className="size-[18px]" /></Link>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <h1 className="text-[24px] leading-tight font-bold tracking-tight">{doctor.name}</h1>
            <BadgeCheck className="size-[22px] shrink-0 fill-teal-brand text-white" aria-label="Verified" />
          </div>
          <p className="mt-0.5 text-[15px] leading-snug text-deep/90">{doctor.title}</p>
          <p className="mt-1.5 flex items-center gap-1 text-[13.5px] text-muted"><MapPin className="size-3.5" /> {doctor.town}, New South Wales, Australia</p>
          <p className="mt-1 text-[13.5px] font-semibold text-teal-brand">{hospCount} hospitals · {doctor.years} years experience</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => setOpenSheet(true)} className={cn("h-9 flex-1 cursor-pointer rounded-full px-4 text-[15px] font-semibold transition", doctor.available ? "btn-grad" : "bg-white text-teal-brand ring-1 ring-teal-brand")}>
              {doctor.available ? "Open to shifts" : "Open to"}
            </button>
            <button onClick={() => setAddOpen(true)} className="h-9 flex-1 cursor-pointer rounded-full bg-white px-4 text-[15px] font-semibold text-teal-brand ring-1 ring-teal-brand transition hover:bg-teal-mist">Add section</button>
          </div>

          <button onClick={() => setOpenSheet(true)} className="mt-3 w-full cursor-pointer rounded-xl bg-[#edf6f4] p-3 text-left">
            <p className="text-[14px] font-semibold">{doctor.available ? "Open to shifts" : "Not visible to hospitals"}</p>
            <p className="text-[13px] text-deep/75">
              {doctor.available ? `${doctor.specialties.join(", ")} · within ${doctor.maxKm} km · from $${doctor.minRate}/h` : "Switch on to let hospitals find you. Your location is only shared while it's on."}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-teal-brand">Show details</p>
          </button>
        </div>
      </section>

      <div className="mt-2 space-y-2">
        {attention.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="bg-white px-4 py-3.5 shadow-[0_0_0_1px_rgba(0,0,0,.04)]">
            <p className="flex items-center gap-2 text-[15px] font-bold text-amber-700"><AlertTriangle className="size-4" /> Needs your attention</p>
            {attention.map(({ t, doc, s }) => (
              <Link key={t.id} href={`/doctor/documents/${t.id}`} className="mt-2 flex items-center gap-3 rounded-xl bg-amber-50 p-3">
                <IssuerTile typeId={t.id} issuer={doc?.issuer} />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">{t.name}</p>
                  <p className="text-[12.5px] text-amber-700">{s === "missing" ? "Missing, needed to work" : s === "expired" ? `Expired ${fmtDate(doc!.expiry!)}` : `Expires in ${daysUntil(doc!.expiry!)} days`}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-teal-brand ring-1 ring-teal-brand/30">{s === "missing" ? "Add" : "Renew"}</span>
              </Link>
            ))}
          </motion.section>
        )}

        <section className="bg-white px-4 py-4 shadow-[0_0_0_1px_rgba(0,0,0,.04)]">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold">Profile strength: <span className="text-acc">{strength}</span></p>
            <span className="text-[12px] text-muted">{prog.reqDone + prog.optDone} of {prog.reqTotal + prog.optTotal}</span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {[0.2, 0.4, 0.6, 0.8, 1].map((t, i) => (
              <motion.span key={t} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.08 }} style={{ originX: 0 }} className={cn("h-2 rounded-full", pct >= t - 0.19 ? "bg-gradient-to-r from-[#14b8a6] to-[#0ea5e9]" : "bg-slate-200")} />
            ))}
          </div>
          <p className="mt-2 text-[13px] text-muted">
            Required to work: <span className="font-semibold text-deep">{prog.reqDone} of {prog.reqTotal}</span> · Optional: {prog.optDone} of {prog.optTotal}
          </p>
          {nextMissing && (
            <Link href={`/doctor/documents/${nextMissing.id}`} className="mt-3 flex items-center gap-3 rounded-xl border border-line p-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-teal-mist text-teal-brand"><Sparkles className="size-4" /></span>
              <span className="flex-1 text-[13.5px]"><span className="font-semibold">Add your {nextMissing.short.toLowerCase()}</span> <span className="text-muted">so hospitals don&rsquo;t have to ask</span></span>
              <ChevronRight className="size-4 text-muted" />
            </Link>
          )}
        </section>

        <section className="bg-white px-4 py-4 shadow-[0_0_0_1px_rgba(0,0,0,.04)]">
          <p className="text-[19px] font-bold tracking-tight">Your activity</p>
          <p className="flex items-center gap-1 text-[12.5px] text-muted"><Eye className="size-3.5" /> Private to you</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link href="/doctor/shifts" className="rounded-xl bg-[#f6f8f8] p-3">
              <p className="text-[22px] font-bold">{myRequests}</p>
              <p className="text-[13px] font-semibold">Shift requests</p>
              <p className="text-[12px] text-muted">Hospitals that asked for you</p>
            </Link>
            <Link href="/doctor/hospitals" className="rounded-xl bg-[#f6f8f8] p-3">
              <p className="text-[22px] font-bold">{doctor.workedAt.length}</p>
              <p className="text-[13px] font-semibold">Hospitals ready</p>
              <p className="text-[12px] text-muted">Approved, start any time</p>
            </Link>
          </div>
        </section>

        <Section title="About">
          <p className="pb-3 text-[14px] leading-relaxed text-deep/85">{doctor.bio}</p>
        </Section>

        <Section title="Experience" onAdd={() => toast("Experience fills in from hospitals you work at through Satchel", "info")}>
          <ul className="divide-y divide-line">
            {doctor.experience.map((e) => {
              const h = hospitals.find((x) => x.id === e.hospitalId);
              return (
                <li key={e.org + e.role} className="flex gap-3 py-3">
                  {h ? <Crest name={h.name} short={h.short} hue={h.hue} size={48} /> : <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><Briefcase className="size-5" /></span>}
                  <div className="min-w-0">
                    <p className="text-[15px] leading-tight font-semibold">{e.role}</p>
                    <p className="text-[13.5px]">{e.org}</p>
                    <p className="text-[12.5px] text-muted">{e.from} – {e.to ?? "Present"}</p>
                    <p className="text-[12.5px] text-muted">{e.place}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title="Licences and certifications" sub="Your Satchel. Checked once, shared with the hospitals you choose." onAdd={() => setAddOpen(true)}>
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {shownCreds.map(({ t, doc }) => {
                const s = docStatus(doc);
                return (
                  <motion.li key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 py-3">
                    <IssuerTile typeId={t.id} issuer={doc?.issuer} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-tight font-semibold">{t.name}</p>
                      <p className="text-[13px]">{doc!.issuer ?? (t.category === "Immunisations" ? "Pathology report" : t.category === "Certificates and training" ? "Training provider" : "Uploaded document")}</p>
                      <p className="text-[12.5px] text-muted">
                        Issued {fmtDate(doc!.uploadedAt, { month: "short", year: "numeric" })}
                        {doc!.expiry ? ` · ${s === "expired" ? "Expired" : "Expires"} ${fmtDate(doc!.expiry, { month: "short", year: "numeric" })}` : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <button onClick={() => setPreview(t.id)} className="cursor-pointer rounded-full px-3 py-1 text-[13px] font-semibold text-deep/80 ring-1 ring-deep/40 hover:bg-black/5">Show credential</button>
                        {s !== "verified" && <StatusBadge status={s} small label={s === "expiring" && doc!.expiry ? `${daysUntil(doc!.expiry)} days left` : undefined} />}
                        {t.required && s === "verified" && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-700"><ShieldCheck className="size-3.5" /> Required · verified</span>}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <button onClick={() => setShowAllCreds((v) => !v)} className="-mx-4 mt-1 flex w-[calc(100%+2rem)] cursor-pointer items-center justify-center gap-1 border-t border-line py-3 text-[14px] font-semibold text-deep/70 hover:bg-black/[.02]">
            {showAllCreds ? "Show less" : `Show all ${ordered.length} licences and certifications`} <ChevronRight className={cn("size-4 transition-transform", showAllCreds && "-rotate-90")} />
          </button>
        </Section>

        <Section title="Education">
          <ul className="divide-y divide-line">
            {doctor.education.map((e) => (
              <li key={e.school} className="flex gap-3 py-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#c7d2fe] to-[#6366f1] text-white"><GraduationCap className="size-6" /></span>
                <div>
                  <p className="text-[15px] font-semibold">{e.school}</p>
                  <p className="text-[13.5px]">{e.degree}</p>
                  <p className="text-[12.5px] text-muted">{e.years}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Skills and procedures">
          <ul className="divide-y divide-line">
            {doctor.skills.slice(0, 4).map((s, i) => (
              <li key={s} className="py-3">
                <p className="text-[15px] font-semibold">{s}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted"><Star className="size-3.5 fill-amber-400 text-amber-400" /> Endorsed by {Math.max(1, 3 - i)} hospital{Math.max(1, 3 - i) > 1 ? "s" : ""}</p>
              </li>
            ))}
          </ul>
        </Section>

        <p className="flex items-center justify-center gap-1.5 px-6 pt-3 text-center text-[11.5px] text-muted">
          <Mark className="size-4" /> Demo profile · photo from Unsplash · credentials are samples
        </p>
      </div>

      <Sheet open={!!pDoc} onClose={() => setPreview(null)} title={preview ? DOC_TYPES.find((t) => t.id === preview)?.name : ""}>
        {pDoc && (
          <div className="space-y-4">
            <CredentialPreview doc={pDoc} doctor={doctor} />
            {pDoc.typeId === "ahpra" && <p className="rounded-xl bg-teal-mist p-3 text-[12.5px] text-teal-brand">Checked against the public Ahpra register of practitioners. In this demo the check is simulated.</p>}
            <Link href={`/doctor/documents/${pDoc.typeId}`}>
              <Button variant="ghost" className="w-full ring-1 ring-line">Upload a newer version</Button>
            </Link>
          </div>
        )}
      </Sheet>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="Add to your Satchel">
        <AddList doctorId={doctor.id} onPick={(id) => { setAddOpen(false); router.push(`/doctor/documents/${id}`); }} />
      </Sheet>

      <Sheet open={openSheet} onClose={() => setOpenSheet(false)} title="Open to shifts">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#edf6f4] p-4">
            <div>
              <p className="font-semibold">Show hospitals I&rsquo;m available</p>
              <p className="text-[13px] text-muted">Adds the green #OPENTOSHIFTS frame to your photo</p>
            </div>
            <Switch
              label="Open to shifts"
              checked={doctor.available}
              onChange={(v) => {
                setAvailable(doctor.id, v);
                toast(v ? "You're open to shifts. Hospitals can find you" : "Hidden. Location sharing off", v ? "ok" : "info");
              }}
            />
          </div>
          <dl className="divide-y divide-line rounded-2xl border border-line text-[14px]">
            <div className="flex justify-between gap-3 p-3.5"><dt className="text-muted">Specialties</dt><dd className="text-right font-semibold">{doctor.specialties.join(", ")}</dd></div>
            <div className="flex justify-between p-3.5"><dt className="text-muted">Travel up to</dt><dd className="font-semibold">{doctor.maxKm} km</dd></div>
            <div className="flex justify-between p-3.5"><dt className="text-muted">Minimum rate</dt><dd className="font-semibold">${doctor.minRate}/hour</dd></div>
            <div className="flex justify-between gap-3 p-3.5"><dt className="text-muted">Location shared</dt><dd className="text-right font-semibold">{doctor.available ? `Near ${doctor.town}, only while on` : "Off"}</dd></div>
          </dl>
          <Link href="/doctor/calendar"><Button variant="soft" className="w-full">Set the days I&rsquo;m free</Button></Link>
          <button onClick={() => setOpenSheet(false)} className="flex w-full cursor-pointer items-center justify-center gap-1 text-sm font-semibold text-muted"><X className="size-4" /> Close</button>
        </div>
      </Sheet>
    </div>
  );
}

function AddList({ doctorId, onPick }: { doctorId: string; onPick: (id: string) => void }) {
  const documents = useStore((s) => s.documents);
  const often = ["als", "mmr", "fellowship", "hand", "child", "referees", "varicella", "pertussis", "flu", "tb"];
  const groups = [
    { title: "Required to work", items: DOC_TYPES.filter((t) => t.required) },
    { title: "Hospitals often ask for", items: DOC_TYPES.filter((t) => often.includes(t.id)) },
    { title: "Optional", items: DOC_TYPES.filter((t) => !t.required && !often.includes(t.id)) },
  ];
  return (
    <div className="space-y-5">
      <p className="text-[13.5px] text-muted">Snap a photo of any document. AI reads it, you check it, done. Add it once and every hospital can use it.</p>
      {groups.map((g) => (
        <div key={g.title}>
          <p className="mb-1.5 text-[12px] font-bold tracking-wide text-muted uppercase">{g.title}</p>
          <div className="overflow-hidden rounded-2xl border border-line">
            {g.items.map((t) => {
              const s = docStatus(findDoc(documents, doctorId, t.id));
              return (
                <button key={t.id} onClick={() => onPick(t.id)} className="flex w-full cursor-pointer items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-slate-50">
                  <IssuerTile typeId={t.id} size={40} />
                  <span className="flex-1 text-[14px] font-semibold">{t.name}</span>
                  {s === "missing" ? <span className="flex size-8 items-center justify-center rounded-full bg-teal-brand text-white"><Plus className="size-4" /></span> : <StatusBadge status={s} small />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
