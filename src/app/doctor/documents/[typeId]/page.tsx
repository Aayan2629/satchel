"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, ChevronLeft, FileUp, ScanText, ShieldCheck, Sparkles } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { CredentialPreview } from "@/components/CredentialPreview";
import { IssuerTile } from "@/components/IssuerTile";
import { Button } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { docType } from "@/lib/data";
import { docStatus, findDoc, fmtDate } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function Page() {
  return (
    <Suspense>
      <AddDocument />
    </Suspense>
  );
}

function AddDocument() {
  const { typeId } = useParams<{ typeId: string }>();
  const back = useSearchParams().get("return");
  const router = useRouter();
  const { me, doctors, documents, upsertDocument } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const t = docType(typeId);
  const existing = findDoc(documents, doctor.id, typeId);
  const [stage, setStage] = useState<"pick" | "reading" | "review">("pick");
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [expiry, setExpiry] = useState("");
  const [issuer, setIssuer] = useState("");
  const [source, setSource] = useState("demo");
  const input = useRef<HTMLInputElement>(null);

  async function read(file?: File) {
    setStage("reading");
    setFileName(file?.name ?? `${t.short.toLowerCase().replace(/\s+/g, "-")}-sample.jpg`);
    let image: string | undefined;
    let mediaType: string | undefined;
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      const buf = await file.arrayBuffer();
      image = btoa(new Uint8Array(buf).reduce((a, b) => a + String.fromCharCode(b), ""));
      mediaType = file.type;
    }
    const started = Date.now();
    let out: { fields: Record<string, string>; expiry?: string; issuer?: string; source?: string } = { fields: {} };
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "extract", typeId, doctor: { ahpra: doctor.ahpra, name: doctor.name, specialty: doctor.specialty }, image, mediaType }) });
      out = await res.json();
    } catch {
      /* offline: leave fields for the doctor to fill */
    }
    // keep the reading animation on screen long enough to follow
    await new Promise((r) => setTimeout(r, Math.max(0, 1800 - (Date.now() - started))));
    setFields(out.fields ?? {});
    setExpiry(out.expiry ?? "");
    setIssuer(out.issuer ?? "");
    setSource(out.source ?? "demo");
    setStage("review");
  }

  function save() {
    upsertDocument({ id: `${doctor.id}-${typeId}`, doctorId: doctor.id, typeId, fields, issuer: issuer || undefined, expiry: t.hasExpiry ? expiry || undefined : undefined, uploadedAt: new Date().toISOString().slice(0, 10), fileName });
    toast(`${t.short} verified and saved`);
    if (back) router.push(back);
    else router.push("/doctor/profile");
  }

  return (
    <div className="mx-auto w-full max-w-4xl rounded-3xl border border-line bg-white p-4 sm:p-6">
      <button onClick={() => router.back()} className="-ml-2 inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-1.5 text-[15px] font-semibold text-violet-ink">
        <ChevronLeft className="size-5" /> Back
      </button>
      <p className="mt-3 text-[13px] font-semibold text-muted">{existing ? "Renew licence or certification" : "Add licence or certification"}</p>
      <div className="mt-2 flex items-center gap-3">
        <IssuerTile typeId={t.id} size={52} />
        <h1 className="text-[24px] leading-tight font-bold tracking-tightest">{t.name}</h1>
      </div>
      {existing?.expiry && (
        <p className="mt-1 text-sm text-muted">
          Current one {docStatus(existing) === "expired" ? "expired" : "expires"} {fmtDate(existing.expiry, { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}

      <AnimatePresence mode="wait">
        {stage === "pick" && (
          <motion.div key="pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 max-w-xl space-y-3">
            <input ref={input} type="file" accept="image/*,application/pdf" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
            <button onClick={() => input.current?.click()} className="flex w-full cursor-pointer flex-col items-center rounded-[28px] border-2 border-dashed border-violet/30 bg-lavender-mist/60 px-6 py-10 text-center transition hover:border-violet/60">
              <span className="flex size-16 items-center justify-center rounded-3xl bg-violet text-white shadow-lift"><Camera className="size-8" /></span>
              <p className="mt-4 text-lg font-bold">Upload a document</p>
              <p className="mt-1 text-sm text-muted">Choose a photo or PDF, then review the details.</p>
            </button>
            <Button variant="soft" className="w-full" onClick={() => read()}>
              <FileUp className="size-4" /> Use a sample document
            </Button>
            <p className="flex items-start gap-2 pt-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-violet-ink" /> Stored encrypted. Only hospitals you join can see it.
            </p>
          </motion.div>
        )}

        {stage === "reading" && (
          <motion.div key="reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
            <div className="lg relative overflow-hidden p-5">
              {preview ? <img src={preview} alt="Your document" className="h-40 w-full rounded-2xl object-cover opacity-80" /> : <div className="shimmer h-40 rounded-2xl" />}
              <motion.div className="absolute inset-x-5 h-0.5 bg-lilac shadow-[0_0_16px_4px_rgba(111,82,230,.6)]" initial={{ top: 20 }} animate={{ top: 180 }} transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.1, ease: "easeInOut" }} />
              <div className="mt-5 space-y-2.5">
                {["Reading the document", "Pulling out the details", t.id === "ahpra" ? "Checking the Ahpra register" : "Checking the expiry date"].map((s, i) => (
                  <motion.p key={s} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.5 }} className="flex items-center gap-2 text-sm font-medium">
                    <ScanText className="size-4 text-violet-ink" /> {s}
                  </motion.p>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {stage === "review" && (
          <motion.div key="review" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-4">
            <div className="flex items-center gap-2 rounded-2xl bg-lavender-mist px-3.5 py-2.5 text-sm font-semibold text-violet-ink">
              <Sparkles className="size-4" /> {source === "claude" ? "Read by Claude." : "Details filled in."} Check each one, then save.
            </div>
            <div className="grid items-start gap-4 md:grid-cols-2">
              <CredentialPreview
                doctor={doctor}
                doc={{ id: `${doctor.id}-${typeId}`, doctorId: doctor.id, typeId, fields, issuer: issuer || undefined, expiry: t.hasExpiry ? expiry || undefined : undefined, uploadedAt: new Date().toISOString().slice(0, 10) }}
              />
              <div className="min-w-0 space-y-3">
                <div className="space-y-3 rounded-[28px] bg-lavender-mist p-4 ring-1 ring-black/5">
                  {t.fields.map((f) => (
                    <label key={f} className="block">
                      <span className="text-xs font-semibold text-muted">{f}</span>
                      <input value={fields[f] ?? ""} onChange={(e) => setFields({ ...fields, [f]: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-[15px] font-medium outline-none focus:border-violet focus:ring-4 focus:ring-violet/10" />
                    </label>
                  ))}
                  {t.hasExpiry && (
                    <label className="block">
                      <span className="text-xs font-semibold text-muted">Expiry date</span>
                      <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-[15px] font-medium outline-none focus:border-violet focus:ring-4 focus:ring-violet/10" />
                    </label>
                  )}
                </div>
                <Button className="w-full" size="lg" onClick={save} disabled={t.hasExpiry && !expiry}>
                  <Check className="size-5" /> Looks right, save
                </Button>
                <Button variant="ghost" className="w-full" onClick={() => setStage("pick")}>
                  Try another photo
                </Button>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
