"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Camera, ChevronDown, ChevronRight, Eye, MapPin, Pencil, Plus, Share2, ShieldCheck, Star, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { CredentialPreview } from "@/components/CredentialPreview";
import { IssuerTile } from "@/components/IssuerTile";
import { Sheet } from "@/components/Sheet";
import { Avatar, Button, Crest, Mark, StatusBadge, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { COVERS, DOC_TYPES, SPECIALTIES } from "@/lib/data";
import { daysUntil, docStatus, findDoc, fmtDate, profileProgress } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Doctor } from "@/lib/types";

type Exp = Doctor["experience"][number];
type Edu = Doctor["education"][number];
type Editing =
  | { kind: "intro" }
  | { kind: "about" }
  | { kind: "skills" }
  | { kind: "prefs" }
  | { kind: "exp"; index: number | null }
  | { kind: "edu"; index: number | null }
  | null;

const hueOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

function Card({ title, count, sub, summary, collapsible, onEdit, editLabel = "Edit", onAdd, children, delay = 0 }: { title: string; count?: number; sub?: string; summary?: string; collapsible?: boolean; onEdit?: () => void; editLabel?: string; onAdd?: () => void; children: ReactNode; delay?: number }) {
  const [open, setOpen] = useState(!collapsible);
  const heading = (
    <div className="min-w-0">
      <h2 className="text-[18px] font-bold tracking-tight">
        {title}
        {count !== undefined && <span className="font-semibold text-muted"> · {count}</span>}
      </h2>
      {collapsible && !open && summary ? <p className="truncate text-[12.5px] text-muted">{summary}</p> : sub && <p className="text-[12.5px] text-muted">{sub}</p>}
    </div>
  );
  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className={cn("lg px-4 pt-4", collapsible && !open ? "pb-4" : "pb-2")}>
      <div className={cn("flex items-center justify-between gap-2", (!collapsible || open) && "mb-1")}>
        {collapsible ? (
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left">
            <ChevronDown className={cn("size-5 shrink-0 text-violet-ink transition-transform duration-200", !open && "-rotate-90")} />
            {heading}
          </button>
        ) : (
          heading
        )}
        <div className="flex shrink-0 gap-1">
          {onAdd && (
            <button onClick={onAdd} aria-label={`Add to ${title}`} className="lg-chip flex size-9 cursor-pointer items-center justify-center rounded-full text-violet-ink transition hover:scale-105">
              <Plus className="size-[18px]" />
            </button>
          )}
          {onEdit && (
            <button onClick={onEdit} aria-label={`${editLabel} ${title}`} className="lg-chip flex size-9 cursor-pointer items-center justify-center rounded-full text-violet-ink transition hover:scale-105">
              <Pencil className="size-4" />
            </button>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={collapsible ? { height: 0, opacity: 0 } : false} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-[12.5px] font-semibold text-night/70">
        {label}
        {hint}
      </span>
      {children}
    </label>
  );
}

export default function Page() {
  return (
    <Suspense>
      <DoctorProfile />
    </Suspense>
  );
}

function DoctorProfile() {
  const router = useRouter();
  const params = useSearchParams();
  const { me, doctors, documents, hospitals, setAvailable, saveDoctor } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId);
  const [preview, setPreview] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [showAllCreds, setShowAllCreds] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);

  useEffect(() => {
    if (params.get("add")) {
      setAddOpen(true);
      router.replace("/doctor/profile", { scroll: false });
    }
  }, [params, router]);

  if (!doctor) return null;

  const save = (patch: Partial<Doctor>, msg = "Profile updated") => {
    saveDoctor({ ...doctor, ...patch });
    setEditing(null);
    toast(msg, "ok");
  };

  const prog = profileProgress(documents, doctor.id);
  const pct = (prog.reqDone / prog.reqTotal) * 0.7 + (prog.optDone / prog.optTotal) * 0.3;
  const strength = pct >= 0.85 ? "All-star" : pct >= 0.6 ? "Advanced" : pct >= 0.35 ? "Intermediate" : "Beginner";
  const nextMissing = DOC_TYPES.find((t) => docStatus(findDoc(documents, doctor.id, t.id)) === "missing");

  const creds = DOC_TYPES.map((t) => ({ t, doc: findDoc(documents, doctor.id, t.id) })).filter((x) => x.doc);
  const ordered = [...creds.filter((c) => c.t.required), ...creds.filter((c) => !c.t.required)];
  const shownCreds = showAllCreds ? ordered : ordered.slice(0, 4);
  const verifiedCount = creds.filter((c) => docStatus(c.doc) === "verified").length;
  const pDoc = preview ? findDoc(documents, doctor.id, preview) : undefined;
  const hospCount = new Set(doctor.experience.map((e) => e.org)).size;

  return (
    <div className="space-y-5">
      {/* top bar */}
      <div className="tkm-head flex items-center justify-between px-1.5 pb-1">
        <h1 className="text-[28px] font-bold tracking-tightest">Profile</h1>
        <div className="flex gap-2">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(`${location.origin}/doctor/profile`).catch(() => {});
              toast("Profile link copied", "ok");
            }}
            aria-label="Share profile"
            className="lg-chip flex size-10 cursor-pointer items-center justify-center rounded-full text-night"
          >
            <Share2 className="size-[18px]" />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(16rem,0.85fr)_minmax(0,1.4fr)] lg:gap-6">
        <div className="min-w-0 space-y-3">
          {/* intro card: the doctor's own verified profile, so it carries the glow (brand p21) */}
          <motion.section initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="glow-card overflow-hidden rounded-[24px]">
            <div className="relative h-28 sm:h-36" style={{ background: doctor.cover ?? COVERS[0] }}>
              <button
                onClick={() => {
                  const i = COVERS.indexOf(doctor.cover ?? COVERS[0]);
                  saveDoctor({ ...doctor, cover: COVERS[(i + 1) % COVERS.length] });
                }}
                aria-label="Change cover colour"
                className="absolute top-2.5 right-2.5 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/85 text-violet-ink shadow backdrop-blur transition hover:scale-105"
              >
                <Camera className="size-4" />
              </button>
            </div>
            <div className="px-4 pb-4">
              <div className="-mt-[56px] flex items-end justify-between">
                <button onClick={() => setEditing({ kind: "prefs" })} aria-label="Open to shifts settings" className="cursor-pointer rounded-full ring-4 ring-white/90">
                  <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={112} />
                </button>
                <button onClick={() => setEditing({ kind: "intro" })} className="lg-chip mb-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold text-violet-ink transition hover:scale-[1.03]">
                  <Pencil className="size-3.5" /> Edit profile
                </button>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                <h1 className="text-[23px] leading-tight font-bold tracking-tight">{doctor.name}</h1>
                <BadgeCheck className="size-[21px] shrink-0 fill-violet text-white" aria-label="Verified" />
              </div>
              <p className="mt-0.5 text-[14.5px] leading-snug text-night/85">{doctor.title}</p>
              <p className="mt-1.5 flex items-center gap-1 text-[13px] text-muted"><MapPin className="size-3.5" /> {doctor.town}, New South Wales</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {doctor.specialties.map((s) => (
                  <span key={s} className="rounded-full bg-lavender-mist px-2.5 py-1 text-[12px] font-semibold text-violet-ink ring-1 ring-violet/10">{s}</span>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { n: doctor.years, l: "years" },
                  { n: hospCount, l: "hospitals" },
                  { n: verifiedCount, l: "verified docs" },
                ].map((x) => (
                  <div key={x.l} className="lg-chip rounded-2xl py-2.5">
                    <p className="text-[19px] leading-none font-bold tracking-tight">{x.n}</p>
                    <p className="mt-1 text-[11.5px] font-medium text-muted">{x.l}</p>
                  </div>
                ))}
              </div>

            </div>
          </motion.section>

          {/* strength, one line */}
          <Link href={nextMissing ? `/doctor/documents/${nextMissing.id}?return=/doctor/profile` : "#"} className="lg flex items-center gap-3 px-4 py-3">
            <span className="text-[14px] font-semibold">Profile strength</span>
            <span className="text-[14px] font-semibold text-acc">{strength}</span>
            <div className="ml-auto grid w-20 grid-cols-5 gap-0.5">
              {[0.2, 0.4, 0.6, 0.8, 1].map((t) => (
                <span key={t} className={cn("h-1.5 rounded-full", pct >= t - 0.19 ? "bg-violet" : "bg-slate-200/80")} />
              ))}
            </div>
            {nextMissing && <ChevronRight className="size-4 text-muted" />}
          </Link>
        </div>

        <div className="min-w-0 space-y-3">
          {/* about */}
          <Card title="About" collapsible summary={doctor.bio ? doctor.bio : "Add a short description"} onEdit={() => setEditing({ kind: "about" })} delay={0.08}>
            {doctor.bio ? (
              <p className="pb-3 text-[14px] leading-relaxed text-night/85">{doctor.bio}</p>
            ) : (
              <button onClick={() => setEditing({ kind: "about" })} className="mb-3 w-full cursor-pointer rounded-2xl border border-dashed border-violet/30 p-4 text-left text-[13.5px] text-muted">
                Add a short description so hospitals know what you&rsquo;re great at and the kind of shifts you want.
              </button>
            )}
          </Card>

          {/* experience */}
          <Card title="Experience" count={doctor.experience.length} collapsible summary={doctor.experience.length ? `${doctor.experience[0].role}, ${doctor.experience[0].org}${doctor.experience.length > 1 ? ` · +${doctor.experience.length - 1} more` : ""}` : "Add where you've worked"} onAdd={() => setEditing({ kind: "exp", index: null })} delay={0.1}>
            <ul className="divide-y divide-night/[.06]">
              {doctor.experience.map((e, i) => {
                const h = hospitals.find((x) => x.id === e.hospitalId);
                return (
                  <li key={e.org + e.role + i}>
                    <button onClick={() => setEditing({ kind: "exp", index: i })} className="lg-row -mx-2 flex w-[calc(100%+1rem)] cursor-pointer gap-3 rounded-2xl px-2 py-3 text-left">
                      <Crest name={e.org} short={h?.short ?? e.org} hue={h?.hue ?? hueOf(e.org)} size={46} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] leading-tight font-semibold">{e.role}</p>
                        <p className="text-[13.5px]">{e.org}</p>
                        <p className="text-[12.5px] text-muted">{e.from} – {e.to ?? "Present"} · {e.place}</p>
                      </div>
                      <Pencil className="mt-1 size-3.5 shrink-0 text-night/30" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* education */}
          <Card title="Education" count={doctor.education.length} collapsible summary={doctor.education.length ? `${doctor.education[0].degree}, ${doctor.education[0].school}` : "Add your degree"} onAdd={() => setEditing({ kind: "edu", index: null })} delay={0.12}>
            <ul className="divide-y divide-night/[.06]">
              {doctor.education.map((e, i) => (
                <li key={e.school + i}>
                  <button onClick={() => setEditing({ kind: "edu", index: i })} className="lg-row -mx-2 flex w-[calc(100%+1rem)] cursor-pointer gap-3 rounded-2xl px-2 py-3 text-left">
                    <IssuerTile typeId={/fellow|college|^ac|^ra/i.test(e.school) ? "fellowship" : "degree"} issuer={e.school} size={46} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold">{e.school}</p>
                      <p className="text-[13.5px]">{e.degree}</p>
                      <p className="text-[12.5px] text-muted">{e.years}</p>
                    </div>
                    <Pencil className="mt-1 size-3.5 shrink-0 text-night/30" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {/* skills */}
          <Card title="Skills and procedures" count={doctor.skills.length} collapsible summary={doctor.skills.length ? doctor.skills.slice(0, 3).join(", ") + (doctor.skills.length > 3 ? ` · +${doctor.skills.length - 3} more` : "") : "Add your procedures"} onEdit={() => setEditing({ kind: "skills" })} delay={0.14}>
            <div className="flex flex-wrap gap-2 pt-1 pb-3">
              {doctor.skills.map((s, i) => (
                <span key={s} className="lg-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold">
                  {i < 3 && <Star className="size-3.5 text-night" />}
                  {s}
                </span>
              ))}
              {doctor.skills.length === 0 && <p className="text-[13.5px] text-muted">Add the procedures you&rsquo;re confident with.</p>}
            </div>
          </Card>

          {/* credentials */}
          <Card title="Licences and certifications" sub="Checked once, shared with the hospitals you choose." collapsible summary={`${verifiedCount} of ${creds.length} verified`} onAdd={() => setAddOpen(true)} delay={0.16}>
            <ul className="divide-y divide-night/[.06]">
              <AnimatePresence initial={false}>
                {shownCreds.map(({ t, doc }) => {
                  const s = docStatus(doc);
                  return (
                    <motion.li key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 py-3">
                      <IssuerTile typeId={t.id} issuer={doc?.issuer} size={46} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] leading-tight font-semibold">{t.name}</p>
                        <p className="text-[13px]">{doc!.issuer ?? (t.category === "Immunisations" ? "Pathology report" : t.category === "Certificates and training" ? "Training provider" : "Uploaded document")}</p>
                        <p className="text-[12.5px] text-muted">
                          Issued {fmtDate(doc!.uploadedAt, { month: "short", year: "numeric" })}
                          {doc!.expiry ? ` · ${s === "expired" ? "Expired" : "Expires"} ${fmtDate(doc!.expiry, { month: "short", year: "numeric" })}` : ""}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <button onClick={() => setPreview(t.id)} className="lg-chip cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-semibold text-night/80 hover:text-violet-ink">Show credential</button>
                          {s !== "verified" && <StatusBadge status={s} small label={s === "expiring" && doc!.expiry ? `${daysUntil(doc!.expiry)} days left` : undefined} />}
                          {t.required && s === "verified" && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ok"><ShieldCheck className="size-3.5" /> Verified</span>}
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
            <button onClick={() => setShowAllCreds((v) => !v)} className="-mx-4 mt-1 flex w-[calc(100%+2rem)] cursor-pointer items-center justify-center gap-1 border-t border-night/[.06] py-3 text-[14px] font-semibold text-violet-ink hover:bg-white/40">
              {showAllCreds ? "Show less" : `Show all ${ordered.length}`} <ChevronRight className={cn("size-4 transition-transform", showAllCreds ? "-rotate-90" : "rotate-90")} />
            </button>
          </Card>

          <p className="flex items-center justify-center gap-1.5 px-6 pt-2 text-center text-[11.5px] text-muted">
            <Eye className="size-3.5" /> Hospitals only see what you share · <Mark className="size-4" spark={false} /> demo data
          </p>
        </div>
      </div>

      {/* ---------- sheets ---------- */}
      <Sheet open={!!pDoc} onClose={() => setPreview(null)} title={preview ? DOC_TYPES.find((t) => t.id === preview)?.name : ""}>
        {pDoc && (
          <div className="space-y-4">
            <CredentialPreview doc={pDoc} doctor={doctor} />
            {pDoc.typeId === "ahpra" && <p className="rounded-xl bg-lavender-mist p-3 text-[12.5px] text-violet-ink">Checked against the public Ahpra register of practitioners. In this demo the check is simulated.</p>}
            <Link href={`/doctor/documents/${pDoc.typeId}?return=/doctor/profile`}>
              <Button variant="ghost" className="w-full ring-1 ring-line">Upload a newer version</Button>
            </Link>
          </div>
        )}
      </Sheet>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="Add to your Satchel">
        <AddList doctorId={doctor.id} onPick={(id) => { setAddOpen(false); router.push(`/doctor/documents/${id}?return=/doctor/profile`); }} />
      </Sheet>

      <Sheet open={editing?.kind === "intro"} onClose={() => setEditing(null)} title="Edit profile">
        {editing?.kind === "intro" && <IntroForm doctor={doctor} onSave={(p) => save(p)} />}
      </Sheet>
      <Sheet open={editing?.kind === "about"} onClose={() => setEditing(null)} title="About you">
        {editing?.kind === "about" && <AboutForm bio={doctor.bio} onSave={(bio) => save({ bio }, "Description saved")} />}
      </Sheet>
      <Sheet open={editing?.kind === "skills"} onClose={() => setEditing(null)} title="Skills and procedures">
        {editing?.kind === "skills" && <SkillsForm skills={doctor.skills} onSave={(skills) => save({ skills }, "Skills saved")} />}
      </Sheet>
      <Sheet open={editing?.kind === "exp"} onClose={() => setEditing(null)} title={editing?.kind === "exp" && editing.index !== null ? "Edit experience" : "Add experience"}>
        {editing?.kind === "exp" && (
          <ExpForm
            value={editing.index !== null ? doctor.experience[editing.index] : undefined}
            onSave={(e) => save({ experience: editing.index !== null ? doctor.experience.map((x, i) => (i === editing.index ? e : x)) : [e, ...doctor.experience] }, "Experience saved")}
            onDelete={editing.index !== null ? () => save({ experience: doctor.experience.filter((_, i) => i !== editing.index) }, "Experience removed") : undefined}
          />
        )}
      </Sheet>
      <Sheet open={editing?.kind === "edu"} onClose={() => setEditing(null)} title={editing?.kind === "edu" && editing.index !== null ? "Edit education" : "Add education"}>
        {editing?.kind === "edu" && (
          <EduForm
            value={editing.index !== null ? doctor.education[editing.index] : undefined}
            onSave={(e) => save({ education: editing.index !== null ? doctor.education.map((x, i) => (i === editing.index ? e : x)) : [...doctor.education, e] }, "Education saved")}
            onDelete={editing.index !== null ? () => save({ education: doctor.education.filter((_, i) => i !== editing.index) }, "Education removed") : undefined}
          />
        )}
      </Sheet>
      <Sheet open={editing?.kind === "prefs"} onClose={() => setEditing(null)} title="Open to shifts">
        {editing?.kind === "prefs" && (
          <PrefsForm
            doctor={doctor}
            onToggle={(v) => {
              setAvailable(doctor.id, v);
              toast(v ? "You're open to shifts. Hospitals can find you" : "Hidden. Location sharing off", v ? "ok" : "info");
            }}
            onSave={(p) => save(p, "Preferences saved")}
          />
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- forms ---------------- */

function SaveBar({ onSave, disabled, onDelete }: { onSave: () => void; disabled?: boolean; onDelete?: () => void }) {
  return (
    <div className="sticky bottom-0 -mx-5 mt-5 flex gap-2 bg-gradient-to-t from-white via-white to-white/0 px-5 pt-4 pb-1">
      {onDelete && (
        <Button variant="danger" className="px-4" onClick={onDelete} aria-label="Delete">
          <Trash2 className="size-4" />
        </Button>
      )}
      <Button className="flex-1" onClick={onSave} disabled={disabled}>Save</Button>
    </div>
  );
}

function IntroForm({ doctor, onSave }: { doctor: Doctor; onSave: (p: Partial<Doctor>) => void }) {
  const [d, setD] = useState({ name: doctor.name, title: doctor.title, town: doctor.town, years: doctor.years, specialties: doctor.specialties });
  const initials = d.name.replace(/^Dr\.?\s+/, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="space-y-4">
      <Field label="Full name"><input className="field" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
      <Field label="Headline" hint={<span className="font-normal text-muted">{d.title.length}/90</span>}>
        <input className="field" maxLength={90} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} placeholder="e.g. Emergency Physician · Rural locum" />
      </Field>
      <div className="grid grid-cols-[1fr_96px] gap-3">
        <Field label="Home town"><input className="field" value={d.town} onChange={(e) => setD({ ...d, town: e.target.value })} /></Field>
        <Field label="Years"><input className="field" type="number" min={0} max={60} value={d.years} onChange={(e) => setD({ ...d, years: Number(e.target.value) })} /></Field>
      </div>
      <Field label="Specialties">
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => {
            const on = d.specialties.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => setD({ ...d, specialties: on ? d.specialties.filter((x) => x !== s) : [...d.specialties, s] })}
                className={cn("cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold transition", on ? "bg-violet text-white shadow-[0_6px_14px_-8px_rgba(111,82,230,.8)]" : "bg-slate-100 text-night/70 hover:bg-slate-200")}
              >
                {s}
              </button>
            );
          })}
        </div>
      </Field>
      <SaveBar disabled={!d.name.trim() || d.specialties.length === 0} onSave={() => onSave({ ...d, name: d.name.trim(), initials: initials || "DR", specialty: d.specialties[0] })} />
    </div>
  );
}

function AboutForm({ bio, onSave }: { bio: string; onSave: (b: string) => void }) {
  const [v, setV] = useState(bio);
  const max = 600;
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-muted">Hospitals read this first. Say what you&rsquo;re great at, where you like to work and the shifts you want.</p>
      <Field label="Description" hint={<span className={cn("font-normal", v.length > max - 40 ? "text-warn" : "text-muted")}>{v.length}/{max}</span>}>
        <textarea className="field min-h-[180px] resize-none leading-relaxed" maxLength={max} value={v} onChange={(e) => setV(e.target.value)} autoFocus />
      </Field>
      <SaveBar onSave={() => onSave(v.trim())} />
    </div>
  );
}

function SkillsForm({ skills, onSave }: { skills: string[]; onSave: (s: string[]) => void }) {
  const [list, setList] = useState(skills);
  const [v, setV] = useState("");
  const add = () => {
    const s = v.trim();
    if (s && !list.some((x) => x.toLowerCase() === s.toLowerCase())) setList([...list, s]);
    setV("");
  };
  const ideas = ["Airway management", "Point-of-care ultrasound", "Trauma", "Obstetric emergencies", "Paediatric resuscitation", "Procedural sedation", "Retrieval coordination", "Fracture management"].filter((x) => !list.includes(x));
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input className="field" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Add a skill or procedure" />
        <Button onClick={add} disabled={!v.trim()} aria-label="Add skill" className="px-4"><Plus className="size-4" /></Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <AnimatePresence>
          {list.map((s) => (
            <motion.span key={s} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="inline-flex items-center gap-1 rounded-full bg-lavender-mist py-1.5 pr-1.5 pl-3 text-[13px] font-semibold text-violet-ink">
              {s}
              <button onClick={() => setList(list.filter((x) => x !== s))} aria-label={`Remove ${s}`} className="flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-violet/15"><X className="size-3" /></button>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      {ideas.length > 0 && (
        <div>
          <p className="mb-2 text-[12px] font-semibold text-muted">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {ideas.slice(0, 5).map((s) => (
              <button key={s} onClick={() => setList([...list, s])} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[13px] font-medium text-night/70 hover:bg-slate-200"><Plus className="size-3" /> {s}</button>
            ))}
          </div>
        </div>
      )}
      <SaveBar onSave={() => onSave(list)} />
    </div>
  );
}

function ExpForm({ value, onSave, onDelete }: { value?: Exp; onSave: (e: Exp) => void; onDelete?: () => void }) {
  const hospitals = useStore((s) => s.hospitals);
  const [e, setE] = useState<Exp>(value ?? { org: "", role: "", from: "", to: undefined, place: "" });
  const current = e.to === undefined;
  return (
    <div className="space-y-4">
      <Field label="Role"><input className="field" value={e.role} onChange={(x) => setE({ ...e, role: x.target.value })} placeholder="e.g. Locum Emergency Physician" /></Field>
      <Field label="Hospital or practice">
        <input
          className="field"
          list="hosp-list"
          value={e.org}
          onChange={(x) => {
            const h = hospitals.find((h) => h.name === x.target.value);
            setE({ ...e, org: x.target.value, hospitalId: h?.id, place: h && !e.place ? `${h.town}, NSW` : e.place });
          }}
        />
        <datalist id="hosp-list">{hospitals.map((h) => <option key={h.id} value={h.name} />)}</datalist>
      </Field>
      <Field label="Location"><input className="field" value={e.place} onChange={(x) => setE({ ...e, place: x.target.value })} placeholder="Town, State" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="From"><input className="field" value={e.from} onChange={(x) => setE({ ...e, from: x.target.value })} placeholder="Mar 2025" /></Field>
        <Field label="To"><input className="field disabled:opacity-40" disabled={current} value={e.to ?? ""} onChange={(x) => setE({ ...e, to: x.target.value })} placeholder="Present" /></Field>
      </div>
      <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
        <span className="text-[14px] font-semibold">I work here now</span>
        <Switch label="I work here now" checked={current} onChange={(v) => setE({ ...e, to: v ? undefined : "" })} />
      </div>
      <SaveBar disabled={!e.role.trim() || !e.org.trim() || !e.from.trim()} onSave={() => onSave({ ...e, to: e.to?.trim() || (current ? undefined : "Present") })} onDelete={onDelete} />
    </div>
  );
}

function EduForm({ value, onSave, onDelete }: { value?: Edu; onSave: (e: Edu) => void; onDelete?: () => void }) {
  const [e, setE] = useState<Edu>(value ?? { school: "", degree: "", years: "" });
  return (
    <div className="space-y-4">
      <Field label="University or college"><input className="field" value={e.school} onChange={(x) => setE({ ...e, school: x.target.value })} placeholder="e.g. University of Sydney" /></Field>
      <Field label="Degree or fellowship"><input className="field" value={e.degree} onChange={(x) => setE({ ...e, degree: x.target.value })} placeholder="e.g. MBBS, FACEM" /></Field>
      <Field label="Years"><input className="field" value={e.years} onChange={(x) => setE({ ...e, years: x.target.value })} placeholder="2011 – 2016" /></Field>
      <SaveBar disabled={!e.school.trim() || !e.degree.trim()} onSave={() => onSave(e)} onDelete={onDelete} />
    </div>
  );
}

function PrefsForm({ doctor, onToggle, onSave }: { doctor: Doctor; onToggle: (v: boolean) => void; onSave: (p: Partial<Doctor>) => void }) {
  const [km, setKm] = useState(doctor.maxKm);
  const [rate, setRate] = useState(doctor.minRate);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-ok-fill p-4">
        <div>
          <p className="font-semibold">Show hospitals I&rsquo;m available</p>
          <p className="text-[13px] text-muted">Adds the green #OPENTOSHIFTS frame to your photo</p>
        </div>
        <Switch label="Open to shifts" checked={doctor.available} onChange={onToggle} />
      </div>
      <Field label="How far will you travel?" hint={<span className="text-[14px] font-bold text-violet-ink">{km} km</span>}>
        <input type="range" min={50} max={1200} step={50} value={km} onChange={(e) => setKm(Number(e.target.value))} className="w-full accent-violet" />
      </Field>
      <Field label="Minimum hourly rate" hint={<span className="text-[14px] font-bold text-violet-ink">${rate}/h</span>}>
        <input type="range" min={100} max={350} step={5} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-violet" />
      </Field>
      <p className="rounded-2xl bg-slate-50 p-3 text-[12.5px] text-muted">Your location is shared as &ldquo;near {doctor.town}&rdquo;, and only while you&rsquo;re open to shifts.</p>
      <Link href="/doctor/calendar"><Button variant="soft" className="w-full">Set the days I&rsquo;m free</Button></Link>
      <SaveBar onSave={() => onSave({ maxKm: km, minRate: rate })} />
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
          <p className="mb-1.5 text-[12.5px] font-bold text-muted">{g.title}</p>
          <div className="overflow-hidden rounded-2xl border border-line">
            {g.items.map((t) => {
              const s = docStatus(findDoc(documents, doctorId, t.id));
              return (
                <button key={t.id} onClick={() => onPick(t.id)} className="flex w-full cursor-pointer items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-slate-50">
                  <IssuerTile typeId={t.id} size={40} />
                  <span className="flex-1 text-[14px] font-semibold">{t.name}</span>
                  {s === "missing" ? <span className="flex size-8 items-center justify-center rounded-full bg-violet text-white"><Plus className="size-4" /></span> : <StatusBadge status={s} small />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
