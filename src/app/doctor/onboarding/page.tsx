"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Logo, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { SPECIALTIES } from "@/lib/data";
import { uid } from "@/lib/logic";
import { useStore } from "@/lib/store";

const TOWNS = [
  { town: "Dubbo", lat: -32.24, lng: 148.6 },
  { town: "Orange", lat: -33.28, lng: 149.1 },
  { town: "Bathurst", lat: -33.42, lng: 149.58 },
  { town: "Broken Hill", lat: -31.95, lng: 141.46 },
  { town: "Tamworth", lat: -31.09, lng: 150.93 },
  { town: "Wagga Wagga", lat: -35.12, lng: 147.37 },
  { town: "Sydney", lat: -33.87, lng: 151.21 },
  { town: "Newcastle", lat: -32.93, lng: 151.78 },
];

export default function Page() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}

function Onboarding() {
  const router = useRouter();
  const { me, doctors, saveDoctor } = useStore();
  const editing = doctors.find((d) => d.id === me.doctorId);
  const isNew = useSearchParams().get("new") === "1";
  const base = isNew ? undefined : editing;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(base?.name.replace("Dr ", "") ?? "");
  const [specs, setSpecs] = useState<string[]>(base?.specialties ?? []);
  const [town, setTown] = useState(base?.town ?? "");
  const [years, setYears] = useState(String(base?.years ?? ""));
  const [title, setTitle] = useState(base?.title ?? "");
  const [bio, setBio] = useState(base?.bio ?? "");

  const steps = [
    { q: "What's your name?", hint: "As it appears on your Ahpra registration.", required: true, ok: name.trim().length > 2 },
    { q: "What do you practise?", hint: "Pick your main specialty first. Add any others you're credentialled for.", required: true, ok: specs.length > 0 },
    { q: "Where are you based?", hint: "Hospitals see your distance, only while you're available.", required: true, ok: !!town },
    { q: "Tell hospitals a bit about you", hint: "Optional. You can do this later.", required: false, ok: true },
  ];
  const s = steps[step];

  function finish() {
    const t = TOWNS.find((x) => x.town === town)!;
    const full = `Dr ${name.trim().replace(/^Dr\.?\s*/i, "")}`;
    const doc = {
      ...(base ?? { id: uid("doc"), available: false, ahpra: "MED" + Math.floor(1e9 + Math.random() * 9e9), hue: Math.floor(Math.random() * 360), workedAt: [], trainingDone: [], minRate: 180, maxKm: 600, availability: {}, busyHours: {} }),
      name: full,
      initials: full.replace("Dr ", "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase(),
      specialty: specs[0],
      specialties: specs,
      town: t.town,
      lat: t.lat,
      lng: t.lng,
      years: Number(years) || 0,
      title: title || `${specs[0]} doctor`,
      bio: bio || "New to Satchel.",
    };
    saveDoctor(doc);
    toast(base ? "Profile updated" : "Welcome to Satchel. Add your first document");
    router.push(base ? "/doctor" : "/doctor/documents/ahpra");
  }

  return (
    <div className="flex min-h-full flex-col px-5 pt-12 lg:pt-14">
      <div className="flex items-center justify-between">
        <button onClick={() => (step ? setStep(step - 1) : router.back())} aria-label="Back" className="-ml-2 flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-black/5">
          <ChevronLeft className="size-6" />
        </button>
        <Logo size="sm" />
        <span className="w-10 text-right text-sm font-semibold text-muted">{step + 1}/{steps.length}</span>
      </div>
      <div className="mt-4 flex gap-1.5">
        {steps.map((_, i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i <= step ? "bg-teal-brand" : "bg-slate-200")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="mt-10 flex-1">
          <h1 className="text-[30px] leading-tight font-bold tracking-tightest">{s.q}</h1>
          <p className="mt-2 text-[15px] text-muted">{s.hint}</p>
          <div className="mt-7">
            {step === 0 && (
              <label className="block">
                <span className="text-xs font-semibold text-muted">Full name</span>
                <div className="mt-1 flex h-14 items-center rounded-2xl border border-line bg-white px-4 focus-within:border-teal-brand focus-within:ring-4 focus-within:ring-teal-brand/10">
                  <span className="mr-1 font-semibold text-muted">Dr</span>
                  <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="h-full flex-1 bg-transparent text-lg font-semibold outline-none" />
                </div>
              </label>
            )}
            {step === 1 && (
              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map((sp) => {
                  const on = specs.includes(sp);
                  return (
                    <button key={sp} onClick={() => setSpecs(on ? specs.filter((x) => x !== sp) : [...specs, sp])} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold ring-1 transition", on ? "bg-teal-brand text-white ring-teal-brand" : "bg-white ring-line hover:ring-teal-brand/40")}>
                      {on && <Check className="size-4" strokeWidth={3} />} {sp}
                      {on && specs[0] === sp && <span className="ml-1 rounded-full bg-white/20 px-1.5 text-[10px]">Main</span>}
                    </button>
                  );
                })}
              </div>
            )}
            {step === 2 && (
              <div className="grid grid-cols-2 gap-2">
                {TOWNS.map((t) => (
                  <button key={t.town} onClick={() => setTown(t.town)} className={cn("h-14 cursor-pointer rounded-2xl text-[15px] font-semibold ring-1 transition", town === t.town ? "bg-teal-brand text-white ring-teal-brand" : "bg-white ring-line hover:ring-teal-brand/40")}>
                    {t.town}
                  </button>
                ))}
              </div>
            )}
            {step === 3 && (
              <div className="space-y-3">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Headline, e.g. Emergency physician, rural locum" className="h-12 w-full rounded-2xl border border-line bg-white px-4 font-medium outline-none focus:border-teal-brand" />
                <input value={years} onChange={(e) => setYears(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Years of experience" className="h-12 w-full rounded-2xl border border-line bg-white px-4 font-medium outline-none focus:border-teal-brand" />
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} placeholder="A line or two about the work you like to do" className="w-full rounded-2xl border border-line bg-white p-4 font-medium outline-none focus:border-teal-brand" />
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="space-y-2 pb-8">
        <Button size="lg" className="w-full" disabled={!s.ok} onClick={() => (step < steps.length - 1 ? setStep(step + 1) : finish())}>
          {step < steps.length - 1 ? "Continue" : base ? "Save profile" : "Create my Satchel"} <ArrowRight className="size-4" />
        </Button>
        {!s.required && step === steps.length - 1 && (
          <Button variant="ghost" className="w-full" onClick={finish}>
            Skip for now
          </Button>
        )}
      </div>
    </div>
  );
}
