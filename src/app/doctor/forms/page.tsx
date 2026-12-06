"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, FileSearch, Hospital, Printer, Sparkles } from "lucide-react";
import { docType } from "@/lib/data";
import { docStatus, findDoc, fmtDate } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Doctor, DoctorDocument } from "@/lib/types";
import { FormSource, type Source } from "./FormSource";

const fields = [
  { label: "Cover valid until", type: "indemnity", key: "Policy expiry date" },
  { label: "Policy reference", type: "indemnity", key: "Policy number" },
  { label: "Insurer", type: "indemnity", key: "Insurer" },
  { label: "Practitioner name", type: "profile", key: "Name" },
  { label: "Ahpra number", type: "ahpra", key: "Registration number" },
] as const;

const declaration = "I have reviewed these details and confirm they are correct for my application to Dubbo Base Hospital.";
const action = "btn-grad flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 font-bold text-white disabled:opacity-45";
type Answer = { value: string; source?: Source; warning?: string };

function matchFields(doctor: Doctor, documents: DoctorDocument[]): Answer[] {
  return fields.map(({ type, key }) => {
    const doc = type === "profile" ? undefined : findDoc(documents, doctor.id, type);
    if (doc && docStatus(doc) === "expired") return { value: "", warning: "Saved document expired. Enter current details." };
    const value = (type === "profile" ? doctor.name : key === "Policy expiry date" ? doc?.expiry : doc?.fields[key])?.trim();
    if (!value) return { value: "", warning: "No saved value. Enter this detail." };
    return {
      value,
      source: { doc, label: key, value },
      warning: key === "Policy expiry date" && docStatus(doc) === "expiring" ? "Cover expires soon. Check your dates." : undefined,
    };
  });
}

function HospitalForm({ answers, confirmed = false }: { answers?: Answer[]; confirmed?: boolean }) {
  return (
    <article className="overflow-hidden rounded-md border border-slate-200 bg-white text-slate-900 shadow-lg print:shadow-none">
      <header className="flex items-center gap-3 border-b-[3px] border-teal-700 px-5 py-4 text-teal-900">
        <Hospital className="size-7 shrink-0" />
        <div>
          <h2 className="text-lg font-bold leading-tight">Dubbo Base Hospital</h2>
          <p className="text-xs">Credentialling form · Sample</p>
        </div>
      </header>
      <div className="space-y-4 px-5 py-4 print:p-10">
        {["Practitioner details", "Medical indemnity"].map((section, group) => (
          <section key={section}>
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-teal-800">{section}</h3>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
              {(group === 0 ? [3, 4] : [2, 1, 0]).map((i, position) => {
                const value = answers?.[i].value.trim();
                return (
                  <div key={i} className={i === 2 ? "col-span-2" : "min-w-0"}>
                    <dt className="text-xs text-slate-600">{fields[i].label}</dt>
                    <dd className="min-h-7 border-b border-slate-300 py-1 text-[13px] font-semibold [overflow-wrap:anywhere]">
                      {value && <span className={confirmed ? "" : "block text-teal-800 motion-safe:animate-[formReveal_.35s_both]"}
                        style={{ animationDelay: `${(group * 2 + position) * 220}ms` }}>
                        {i === 0 ? fmtDate(value, { day: "numeric", month: "short", year: "numeric" }) : value}
                      </span>}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
        <p className="flex gap-2 text-xs leading-relaxed">
          <span className="mt-0.5 size-4 shrink-0 border border-slate-500">{confirmed && <Check className="size-3.5" />}</span>
          {declaration}
        </p>
      </div>
    </article>
  );
}

export default function FormsPage() {
  const { doctors, me, documents } = useStore();
  const doctor = doctors.find(d => d.id === me.doctorId);
  return doctor && <FormDemo key={doctor.id} doctor={doctor} documents={documents} />;
}

function FormDemo({ doctor, documents }: { doctor: Doctor; documents: DoctorDocument[] }) {
  const [step, setStep] = useState<"blank" | "filling" | "review" | "preview">("blank");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [source, setSource] = useState<Source | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest(".overflow-y-auto")?.scrollTo(0, 0);
    if (step === "filling") {
      const timer = window.setTimeout(() => setStep("review"), 2000);
      return () => window.clearTimeout(timer);
    }
  }, [step]);

  const filled = answers.filter(a => a.source).length;
  const complete = answers.every(a => a.value.trim());

  return (
    <main className="space-y-4 px-4 pt-12 lg:pt-14">
      <Link href="/doctor" className="inline-flex items-center gap-1 text-sm font-semibold text-violet"><ArrowLeft className="size-4" /> Home</Link>
      <div>
        <h1 ref={heading} tabIndex={-1} className="text-[26px] font-bold tracking-tightest outline-none">
          {{ blank: "Fill a new form", filling: "Filling your form", review: "Review answers", preview: "Completed form" }[step]}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {step === "blank" ? "This demo simulates matching a new hospital form to your saved details."
            : step === "filling" ? "Matching saved details to the sample form. The declaration stays blank for you."
            : step === "review" ? `${filled} of ${fields.length} fields prefilled. Tap a source to check an answer or edit it below.`
            : "Sample copy for your records. Nothing has been sent to the hospital."}
        </p>
      </div>

      {step === "blank" && <>
        <HospitalForm />
        <div className="px-1 text-sm">
          <p className="font-bold">In your Satchel</p>
          <p className="mt-1 text-muted">{[doctor.name + "’s profile", ...["ahpra", "indemnity"]
            .filter(type => findDoc(documents, doctor.id, type)).map(type => docType(type).name)].join(" · ")}</p>
        </div>
        <button className={action} onClick={() => {
          setAnswers(matchFields(doctor, documents));
          setConfirmed(false);
          setStep(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "review" : "filling");
        }}><Sparkles className="size-5" /> Fill from my Satchel</button>
      </>}

      {step === "filling" && <HospitalForm answers={answers} />}
      <style>{`@keyframes formReveal { from { opacity: 0; transform: translateY(8px) } }`}</style>
      {step === "review" && <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        if (confirmed && complete) setStep("preview");
      }}>
        {answers.map(({ value, source: original, warning }, i) => {
          const { label } = fields[i];
          const edited = original && original.value !== value;
          return (
            <div key={label} className="rounded-2xl bg-white/90 px-4 py-3 shadow-sm motion-safe:animate-[formReveal_.4s_both]" style={{ animationDelay: `${i * 85}ms` }}>
              <label htmlFor={`answer-${i}`} className="text-sm font-bold">{label}</label>
              <input id={`answer-${i}`} required type={i === 0 ? "date" : "text"} value={value}
                min={i === 0 ? new Date().toLocaleDateString("en-CA") : undefined}
                max={i === 0 ? "9999-12-31" : undefined}
                className="mt-1 block min-h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 text-base focus:outline-violet"
                onChange={event => {
                  const next = event.target.value;
                  setAnswers(previous => previous.map((a, j) => i === j ? { ...a, value: next } : a));
                  setConfirmed(false);
                }} />
              {original && <button type="button" aria-label={`View source for ${label}`} onClick={() => setSource(original)}
                className="mt-1 flex min-h-9 items-center gap-1.5 text-left text-[13px] font-semibold text-violet">
                <FileSearch className="size-4 shrink-0" />
                {edited ? "Edited · View original" : `${original.doc ? docType(original.doc.typeId).short : "Profile"} · ${original.label}`}
              </button>}
              {warning && (!value || (original && !edited)) && <p className="mt-1 text-xs text-amber-800">{warning}</p>}
              {!original && value && <p className="mt-1 text-xs text-muted">Entered by you</p>}
            </div>
          );
        })}
        <label className="flex cursor-pointer gap-3 rounded-2xl border border-violet/20 bg-white/80 p-4 text-sm">
          <input required type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-violet" />
          {declaration}
        </label>
        <button disabled={!confirmed || !complete} className={action}>Preview completed form <ArrowRight className="size-4" /></button>
      </form>}

      {step === "preview" && <>
        <HospitalForm answers={answers} confirmed />
        <button className={action} onClick={() => window.print()}><Printer className="size-4" /> Print or save PDF</button>
        <div className="flex justify-between px-2 text-sm font-bold text-violet">
          <button onClick={() => setStep("review")}>Edit answers</button>
          <button onClick={() => setStep("blank")}>Start again</button>
        </div>
        {createPortal(<div id="form-print" className="hidden print:block">
          <style>{`@media print { body > :not(#form-print) { display: none !important } body { background: white !important } @page { size: A4; margin: 18mm } }`}</style>
          <HospitalForm answers={answers} confirmed />
        </div>, document.body)}
      </>}
      <FormSource doctor={doctor} source={source} onClose={() => setSource(null)} />
    </main>
  );
}
