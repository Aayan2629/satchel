"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Download, ExternalLink, FileSearch, Sparkles } from "lucide-react";
import { docType } from "@/lib/data";
import { docStatus, findDoc, fmtDate } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Doctor, DoctorDocument } from "@/lib/types";
import { FormSource, type Source } from "./FormSource";
import { PdfPages } from "./PdfPages";
import { downloadDraft, widgets } from "./pdf";

const publisher = "https://www.sydneyprivate.com.au/wp-content/uploads/2025/05/Credentialing-Application-for-Visiting-Practitioner-Rights-11.3.24-editable-v2.pdf";
const labels: Record<string, string> = {
  "DATES OF COVERAGE": "Dates of coverage",
  "Registration No": "Ahpra number",
  "QUALIFICATIONS 2": "Qualifications",
  "FULL NAME": "Full name",
  "SPECIALTY APPLYING FOR": "Specialty applying for",
  "REQUIRED 2": "Scope of practice",
  "7 PROVIDER NO": "Provider number",
  "PRESCRIBER NO": "Prescriber number",
  "DATE OF APPLICATION": "Date of application",
  "DATE OF BIRTH": "Date of birth",
  Public: "Current public hospital appointments",
  PROFESSIONAL: "Professional address",
  undefined: "Professional address, line 2",
  POSTAL: "Postal address",
  TELEPHONE: "Practice telephone",
  FAX: "Practice fax",
  MOBILE: "Mobile",
  EMAIL: "Email",
  "RESIDENTIAL 1": "Residential address",
  "RESIDENTIAL 2": "Residential address, line 2",
  TELEPHONE_2: "Home telephone",
  Date16_af_date: "Initial NSW registration date",
};
for (const key of ["Name", "Position", "Address", "Phone", "Fax"]) {
  labels[key] = `Referee 1 · ${key}`;
  labels[key + "_2"] = `Referee 2 · ${key}`;
}

const personalFields = new Set(["DATE OF APPLICATION", "DATE OF BIRTH", "7 PROVIDER NO"]);

type Match = { answer: string; sources: Source[]; note?: string };
function matchFields(doctor: Doctor, documents: DoctorDocument[]): Record<string, Match> {
  function fromDocument(type: string, label: string): Source[] {
    const doc = findDoc(documents, doctor.id, type);
    if (!doc || docStatus(doc) === "expired") return [];
    const value = (label === "Policy expiry date" ? doc.expiry : doc.fields[label])?.trim();
    return value ? [{ doc, label, value }] : [];
  }
  function suggest(sources: Source[], note?: string): Match {
    return { answer: sources.map(s => s.value).join(", "), sources, note };
  }
  const coverage = fromDocument("indemnity", "Policy expiry date");
  const expiry = coverage[0]?.value;
  return {
    "DATES OF COVERAGE": {
      sources: coverage,
      answer: expiry ? "Until " + fmtDate(expiry, { day: "numeric", month: "short", year: "numeric" }) : "",
      note: expiry ? `${docStatus(coverage[0].doc) === "expiring" ? "Cover expires soon. " : ""}Only the end date is saved. Check the full coverage period.` : undefined,
    },
    "PRESCRIBER NO": suggest(fromDocument("cv", "Prescriber number")),
    "DATE OF APPLICATION": {
      answer: new Date().toLocaleDateString("en-AU", { day: "2-digit", month: "2-digit", year: "numeric" }),
      sources: [],
      note: "Today’s date on your device. Change it if you apply on another day.",
    },
    "DATE OF BIRTH": suggest(fromDocument("id", "Date of birth")),
    "7 PROVIDER NO": suggest(
      fromDocument(findDoc(documents, doctor.id, "medicare") ? "medicare" : "cv", "Provider number"),
      "Confirm this provider number applies to this practice location.",
    ),
    POSTAL: suggest(fromDocument("cv", labels.POSTAL)),
    TELEPHONE: suggest(fromDocument("cv", labels.TELEPHONE)),
    TELEPHONE_2: suggest(fromDocument("cv", labels.TELEPHONE_2)),
    MOBILE: suggest(fromDocument("cv", labels.MOBILE)),
    EMAIL: suggest(fromDocument("cv", labels.EMAIL)),
    PROFESSIONAL: suggest(fromDocument("cv", "Professional address"), "Check this is your current practice address."),
    "RESIDENTIAL 1": suggest(fromDocument("id", "Residential address"), "Confirm your home address before sharing."),
    Date16_af_date: suggest(fromDocument("ahpra", "Initial NSW registration date")),
    "Registration No": suggest(fromDocument("ahpra", "Registration number")),
    "QUALIFICATIONS 2": suggest([...fromDocument("degree", "Degree"), ...fromDocument("fellowship", "Fellowship")]),
    "FULL NAME": suggest([{ label: "Name", value: doctor.name }]),
    "SPECIALTY APPLYING FOR": suggest([{ label: "Specialty", value: doctor.specialty }], "Confirm this is the specialty you’re applying for."),
  };
}

const action = "btn-grad flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-bold text-white disabled:opacity-45 lg:w-fit";
const titles = { blank: "Fill a new form", matched: "Suggested answers", review: "Review answers", preview: "Your PDF draft" };
type Step = keyof typeof titles;

export default function FormsPage() {
  const { doctors, me, documents } = useStore();
  const doctor = doctors.find(d => d.id === me.doctorId);
  return doctor && <FormDemo key={doctor.id} doctor={doctor} documents={documents} />;
}

function FormDemo({ doctor, documents }: { doctor: Doctor; documents: DoctorDocument[] }) {
  const [step, setStep] = useState<Step>("blank");
  const [matches, setMatches] = useState<Record<string, Match>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [source, setSource] = useState<Source | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  function fill() {
    const suggestions = matchFields(doctor, documents);
    setMatches(suggestions);
    setValues(Object.fromEntries(Object.entries(suggestions).map(([key, match]) => [key, match.answer])));
    setConfirmed(false);
    setError("");
    setStep("matched");
  }

  async function download() {
    setBusy(true);
    setError("");
    try {
      await downloadDraft(values, labels);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function renderField(key: string) {
    const label = labels[key] ?? key;
    const match = matches[key];
    const value = values[key] ?? "";
    const edited = match?.answer && match.answer !== value;
    return (
      <div key={key} className="rounded-2xl bg-white/90 px-4 py-3 shadow-sm">
        <label className="block text-sm font-bold">
          {label}
          <input value={value} autoComplete="off"
            className="mt-1 block min-h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 text-base font-normal focus:outline-violet"
            onChange={event => {
              setValues({ ...values, [key]: event.target.value });
              setConfirmed(false);
              setError("");
            }} />
        </label>
        {edited && match.sources.length > 0 && <p className="mt-2 text-xs text-muted">Edited · Original sources below</p>}
        {match?.sources.map(s => (
          <button key={s.label} type="button" onClick={() => setSource(s)}
            aria-label={`View source for ${label}${match.sources.length > 1 ? " · " + s.label : ""}`}
            className="mt-1 flex min-h-9 items-center gap-1.5 text-left text-[13px] font-semibold text-violet-ink">
            <FileSearch className="size-4 shrink-0" />
            {s.doc ? docType(s.doc.typeId).short : "Profile"} · {s.label}
          </button>
        ))}
        {match && !value && !match.answer && <p className="mt-1 text-xs text-amber-800">No current saved value. Enter it here or in the PDF.</p>}
        {match?.note && !edited && <p className="mt-1 text-xs text-amber-800">{match.note}</p>}
      </div>
    );
  }

  const wwcc = findDoc(documents, doctor.id, "wwcc");
  const checkNumber = wwcc?.fields["WWC number"]?.trim();
  const filled = Object.values(values).filter(v => v.trim()).length;
  return (
    <main className="space-y-5">
      <div className="flex justify-between text-sm font-semibold text-violet-ink">
        <Link href="/doctor" className="flex items-center gap-1"><ArrowLeft className="size-4" /> Home</Link>
        <a href={publisher} target="_blank" rel="noreferrer" className="flex items-center gap-1">Hospital original <ExternalLink className="size-3.5" /></a>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,.72fr)] xl:gap-10">
        <div className={step === "review" ? "hidden min-w-0 lg:sticky lg:top-24 lg:order-1 lg:block" : "order-2 min-w-0 lg:sticky lg:top-24 lg:order-1"}>
          <PdfPages key={step} values={step === "blank" ? {} : values} animate={step === "matched"} />
        </div>
        <div className="order-1 space-y-4 lg:order-2">
          <div>
            <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tightest outline-none sm:text-4xl">{titles[step]}</h1>
            <p className="mt-2 text-sm font-semibold">The Sydney Private Hospital · Visiting practitioner rights</p>
            <p className="mt-1 text-[13px] text-muted">
              {step === "blank" && `Demo · Uses preset matches from ${doctor.name}’s profile and saved credentials.`}
              {step === "matched" && `${filled} fields prefilled in teal. Review the sources and add your requested scope of practice.`}
              {step === "review" && "Tap a source to check a suggestion. You can finish unanswered questions in the PDF."}
              {step === "preview" && "Unsigned demo draft. Disclosures, attachments and hospital approvals are still outstanding."}
            </p>
          </div>

          {step === "blank" && <button className={action} onClick={fill}><Sparkles size={18} /> Fill from my Satchel</button>}
          {step === "matched" && <button className={action} onClick={() => setStep("review")}>Review answers <ArrowRight size={18} /></button>}
          {step === "review" && <>
            {Object.keys(matches).filter(k => !personalFields.has(k)).map(renderField)}
            <section className="space-y-2 rounded-2xl bg-white/90 p-4 text-sm">
              <h2 className="font-bold">Working With Children Check</h2>
              {wwcc && checkNumber ? <>
                <button className="flex items-center gap-2 font-semibold text-violet-ink"
                  onClick={() => setSource({ doc: wwcc, label: "WWC number", value: checkNumber })}>
                  <FileSearch size={16} /> {checkNumber}
                </button>
                <p>{wwcc.expiry ? (docStatus(wwcc) === "expired" ? "Expired " : "Expires ") +
                  fmtDate(wwcc.expiry, { day: "numeric", month: "short", year: "numeric" }) : "Expiry date unavailable"}</p>
              </> : <p>No WWCC number saved.</p>}
              <p className="text-muted">Online verification pending. Hospital staff complete section 21.12 on page 3.</p>
            </section>
            <h2 className="pt-2 font-bold">Your application</h2>
            <p className="text-sm text-muted">Which procedures and scope of practice are you requesting at this hospital?</p>
            {renderField("REQUIRED 2")}
            {[1, 2].map(page => (
              <details key={page} open={page === 1} className="rounded-2xl bg-white/70">
                <summary className="cursor-pointer px-4 py-3 text-sm font-bold">
                  {page === 1 ? "Appointments and personal details" : "Registration date and referees"}
                </summary>
                <div className="space-y-2 p-2">
                  {Object.keys(widgets).filter(k => widgets[k].page === page && (!matches[k] || personalFields.has(k)) && k !== "REQUIRED 2").map(renderField)}
                </div>
              </details>
            ))}
            <label className="flex cursor-pointer gap-3 rounded-2xl border border-violet/20 bg-white/80 p-4 text-sm">
              <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="size-5 shrink-0 accent-violet" />
              I’ve reviewed my draft. I’ll complete the hospital’s declarations separately.
            </label>
            <button disabled={!confirmed || !filled} className={action} onClick={() => setStep("preview")}>Preview draft <ArrowRight size={18} /></button>
          </>}
          {step === "preview" && <>
            {error && <p role="alert" className="text-sm text-bad">{error}</p>}
            <button className={action} disabled={busy} onClick={download}><Download size={18} /> {busy ? "Preparing PDF…" : "Download editable PDF"}</button>
            <div className="flex justify-between px-2 text-sm font-bold text-violet-ink">
              <button disabled={busy} onClick={() => setStep("review")}>Edit answers</button>
              <button disabled={busy} onClick={() => setStep("blank")}>Start again</button>
            </div>
          </>}
        </div>
      </div>
      <FormSource doctor={doctor} source={source} onClose={() => setSource(null)} />
    </main>
  );
}
