"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Camera, Check, ChevronLeft, FileCheck2, Loader2, MapPin, Navigation, ShieldCheck, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { Avatar, Button, Logo, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { COVERS, SPECIALTIES } from "@/lib/data";
import { km, uid } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Doctor } from "@/lib/types";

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

const SAMPLE_PHOTOS = ["1594824476967-48c8b964273f", "1622253692010-333f2da6031d", "1770134223774-13b735e29201", "1637059824899-a441006a6875"].map(
  (id) => `https://images.unsplash.com/photo-${id}?w=480&h=480&fit=crop&crop=faces&auto=format&q=80`,
);

/* shrink an uploaded photo so it fits in local storage */
function toSmallDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const s = 320;
      const c = document.createElement("canvas");
      c.width = s;
      c.height = s;
      const ctx = c.getContext("2d")!;
      const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.src = URL.createObjectURL(file);
  });
}

export default function Page() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}

function Onboarding() {
  const router = useRouter();
  const isNew = useSearchParams().get("new") === "1";
  const { me, doctors, saveDoctor } = useStore();
  const base = isNew ? undefined : doctors.find((d) => d.id === me.doctorId);
  const [step, setStep] = useState(isNew ? 0 : 1);
  const [dir, setDir] = useState(1);
  const [photo, setPhoto] = useState<string | undefined>(base?.photo);
  const [name, setName] = useState(base?.name.replace("Dr ", "") ?? "");
  const [specs, setSpecs] = useState<string[]>(base?.specialties ?? []);
  const [town, setTown] = useState(base?.town ?? "");
  const [maxKm, setMaxKm] = useState(base?.maxKm ?? 500);
  const [open, setOpen] = useState(base?.available ?? true);
  const rate = base?.minRate ?? 180;
  const [years, setYears] = useState(String(base?.years ?? ""));
  const [bio, setBio] = useState(base?.bio ?? "");
  const [done, setDone] = useState<Doctor | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [locating, setLocating] = useState(false);
  const [located, setLocated] = useState<{ town: string; km: number } | null>(null);

  // nearest town to the phone's real position, falls back to Dubbo for the demo
  function locate() {
    const pick = (lat: number, lng: number, real: boolean) => {
      const near = TOWNS.map((t) => ({ t, d: km({ lat, lng }, t) })).sort((a, b) => a.d - b.d)[0];
      setTown(near.t.town);
      setLocated({ town: near.t.town, km: near.d });
      setLocating(false);
      if (!real) toast("Location not available here. Using Dubbo for the demo", "info");
    };
    setLocating(true);
    if (!navigator.geolocation) return pick(-32.2, 148.6, false);
    navigator.geolocation.getCurrentPosition((p) => pick(p.coords.latitude, p.coords.longitude, true), () => pick(-32.2, 148.6, false), { timeout: 8000 });
  }

  const full = `Dr ${name.trim().replace(/^Dr\.?\s*/i, "")}`;
  const initials = full.replace("Dr ", "").split(" ").filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "DR";
  const headline = specs.length ? `${specs[0]}${specs[0] === "General practice" ? "r" : ""} doctor${town ? ` · ${town}` : ""}` : "";
  const hue = base?.hue ?? 172;

  const steps = [
    { key: "welcome" },
    { key: "photo", q: "Add a profile photo", hint: "Hospitals are 5x more likely to pick a doctor with a photo. Take a selfie or upload one.", ok: true, optional: true },
    { key: "name", q: "What's your name?", hint: "As it appears on your Ahpra registration.", ok: name.trim().length > 2 },
    { key: "spec", q: "What do you practise?", hint: "Pick your main specialty first, then any others you're credentialled for.", ok: specs.length > 0 },
    { key: "town", q: "Where are you based?", hint: "Hospitals see your distance, only while you're open to shifts.", ok: !!town },
    { key: "open", q: "Open to shifts?", hint: "Turn this on and hospitals can find you and send requests.", ok: true },
    { key: "about", q: "A bit about you", hint: "Optional. A line or two is plenty.", ok: true, optional: true },
  ];
  const s = steps[step];
  const total = steps.length - 1;

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  function finish() {
    const t = TOWNS.find((x) => x.town === town)!;
    const doc: Doctor = {
      ...(base ?? {
        id: uid("doc"),
        ahpra: "MED" + Math.floor(1e9 + Math.random() * 9e9),
        hue: Math.floor(Math.random() * 360),
        workedAt: [],
        trainingDone: [],
        availability: {},
        busyHours: {},
        experience: [],
        education: [],
        skills: [],
        cover: COVERS[Math.floor(Math.random() * COVERS.length)],
      }),
      name: full,
      initials,
      photo,
      specialty: specs[0],
      specialties: specs,
      town: t.town,
      lat: t.lat,
      lng: t.lng,
      years: Number(years) || base?.years || 0,
      title: base?.title && base.specialty === specs[0] ? base.title : `${specs[0]} · ${t.town}`,
      bio: bio || "New to Satchel.",
      available: open,
      maxKm,
      minRate: rate,
    };
    saveDoctor(doc);
    if (base) {
      toast("Profile updated");
      router.push("/doctor");
    } else setDone(doc);
  }

  if (done) return <Celebrate doctor={done} />;

  if (s.key === "welcome") {
    return (
      <div className="relative flex min-h-full flex-col overflow-hidden bg-gradient-to-b from-[#ecfeff] via-white to-white px-6 pt-14 pb-8">
        <div className="absolute -top-24 -left-20 size-72 rounded-full bg-[#5eead4]/40 blur-[70px]" aria-hidden />
        <div className="absolute top-40 -right-24 size-72 rounded-full bg-[#93c5fd]/40 blur-[70px]" aria-hidden />
        <div className="relative"><Logo /></div>
        <div className="relative mt-8 h-64">
          {[
            { y: 0, x: 0, r: -4, d: 0.1, title: "Ahpra registration", sub: "Verified · to Feb 2028", tone: "from-[#7dd3fc] to-[#0284c7]" },
            { y: 74, x: 34, r: 3, d: 0.25, title: "Indemnity insurance", sub: "Expires in 5 days · renew", tone: "from-[#fcd34d] to-[#d97706]" },
            { y: 148, x: 6, r: -2, d: 0.4, title: "Bourke checklist", sub: "11 of 11 ticked for you", tone: "from-[#5eead4] to-[#0f766e]" },
          ].map((c) => (
            <motion.div key={c.title} initial={{ opacity: 0, y: c.y + 30, rotate: 0 }} animate={{ opacity: 1, y: c.y, rotate: c.r }} transition={{ delay: c.d, type: "spring", stiffness: 160, damping: 18 }} className="absolute flex w-[260px] items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_18px_40px_-20px_rgba(10,46,44,.45)] ring-1 ring-black/5" style={{ left: c.x }}>
              <span className={cn("flex size-11 items-center justify-center rounded-xl bg-gradient-to-br text-white", c.tone)}><FileCheck2 className="size-5" /></span>
              <div>
                <p className="text-[14px] font-bold">{c.title}</p>
                <p className="text-[12.5px] text-muted">{c.sub}</p>
              </div>
              <BadgeCheck className="ml-auto size-5 fill-teal-brand text-white" />
            </motion.div>
          ))}
        </div>
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="relative mt-4 text-[34px] leading-[1.05] font-bold tracking-tightest">
          Your career, <span className="text-acc">in one Satchel.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }} className="relative mt-3 text-[15.5px] leading-relaxed text-muted">
          Add your documents once. Every hospital can use them. Get shifts that fit, and start in days, not weeks.
        </motion.p>
        <div className="relative mt-auto space-y-2.5 pt-8">
          <Button size="lg" className="w-full" onClick={() => go(1)}>Get started <ArrowRight className="size-4" /></Button>
          <Link href="/start?as=doctor" className="block text-center text-[14px] font-semibold text-teal-brand">I already have a profile</Link>
          <p className="flex items-center justify-center gap-1.5 pt-1 text-[11.5px] text-muted"><ShieldCheck className="size-3.5" /> Takes about 2 minutes. You control who sees what.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-white px-5 pt-12 lg:pt-14">
      <div className="flex items-center justify-between">
        <button onClick={() => (step > (isNew ? 0 : 1) ? go(step - 1) : router.back())} aria-label="Back" className="-ml-2 flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-black/5">
          <ChevronLeft className="size-6" />
        </button>
        <Logo size="sm" />
        <span className="w-10 text-right text-[13px] font-semibold text-muted">{step}/{total}</span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0ea5e9]" animate={{ width: `${(step / total) * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 20 }} />
      </div>

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step} custom={dir} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="mt-8 flex-1">
          <h1 className="text-[30px] leading-tight font-bold tracking-tightest">{s.q}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.hint}</p>

          <div className="mt-7">
            {s.key === "photo" && (
              <div className="flex flex-col items-center">
                <input ref={file} type="file" accept="image/*" capture="user" className="hidden" onChange={async (e) => e.target.files?.[0] && setPhoto(await toSmallDataUrl(e.target.files[0]))} />
                <button onClick={() => file.current?.click()} className="group relative cursor-pointer" aria-label="Upload a photo">
                  {photo ? (
                    <motion.div key={photo} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <Avatar name={full} initials={initials} hue={hue} photo={photo} size={168} open={open} />
                    </motion.div>
                  ) : (
                    <span className="flex size-[168px] items-center justify-center rounded-full border-2 border-dashed border-teal-brand/40 bg-teal-mist/60 text-teal-brand transition group-hover:border-teal-brand"><Camera className="size-12" /></span>
                  )}
                  <span className="absolute right-2 bottom-2 flex size-11 items-center justify-center rounded-full bg-teal-brand text-white shadow-lift ring-4 ring-white"><Upload className="size-5" /></span>
                </button>
                <p className="mt-6 mb-2 text-[13px] font-semibold text-muted">Or use a sample photo for the demo</p>
                <div className="flex gap-2.5">
                  {SAMPLE_PHOTOS.map((p) => (
                    <button key={p} onClick={() => setPhoto(p)} className={cn("cursor-pointer rounded-full ring-2 ring-offset-2 transition", photo === p ? "ring-teal-brand" : "ring-transparent hover:ring-teal-brand/40")}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p} alt="Sample doctor" className="size-14 rounded-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {s.key === "name" && (
              <label className="block">
                <span className="text-xs font-semibold text-muted">Full name</span>
                <div className="mt-1 flex h-14 items-center rounded-2xl border border-line bg-white px-4 focus-within:border-teal-brand focus-within:ring-4 focus-within:ring-teal-brand/10">
                  <span className="mr-1 font-semibold text-muted">Dr</span>
                  <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && s.ok && go(step + 1)} className="h-full flex-1 bg-transparent text-lg font-semibold outline-none" />
                </div>
              </label>
            )}

            {s.key === "spec" && (
              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map((sp) => {
                  const on = specs.includes(sp);
                  return (
                    <motion.button whileTap={{ scale: 0.94 }} key={sp} onClick={() => setSpecs(on ? specs.filter((x) => x !== sp) : [...specs, sp])} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold ring-1 transition", on ? "btn-grad ring-transparent" : "bg-white ring-line hover:ring-teal-brand/40")}>
                      {on && <Check className="size-4" strokeWidth={3} />} {sp}
                      {on && specs[0] === sp && <span className="ml-1 rounded-full bg-white/25 px-1.5 text-[10px]">Main</span>}
                    </motion.button>
                  );
                })}
              </div>
            )}

            {s.key === "town" && (
              <div className="space-y-5">
                <button onClick={locate} disabled={locating} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-gradient-to-br from-[#f0fdfa] to-[#eff6ff] p-4 text-left ring-1 ring-teal-brand/20 transition hover:ring-teal-brand/50">
                  <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-teal-brand text-white">
                    {!locating && located && <span className="absolute inset-0 animate-ping rounded-full bg-teal-brand/40" />}
                    {locating ? <Loader2 className="size-5 animate-spin" /> : <Navigation className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{located ? `Near ${located.town}` : "Use my live location"}</span>
                    <span className="block text-[13px] text-muted">{located ? `${located.km} km away · picked for you` : "Finds the nearest town. Only shared while you're open to shifts."}</span>
                  </span>
                  {located && <Check className="size-5 text-teal-brand" strokeWidth={3} />}
                </button>
                <p className="text-center text-[12px] font-semibold text-muted">or pick a town</p>
                <div className="grid grid-cols-2 gap-2">
                  {TOWNS.map((t) => (
                    <motion.button whileTap={{ scale: 0.96 }} key={t.town} onClick={() => setTown(t.town)} className={cn("flex h-14 cursor-pointer items-center justify-center gap-1.5 rounded-2xl text-[15px] font-semibold ring-1 transition", town === t.town ? "btn-grad ring-transparent" : "bg-white ring-line hover:ring-teal-brand/40")}>
                      <MapPin className="size-4" /> {t.town}
                    </motion.button>
                  ))}
                </div>
                <label className="block rounded-2xl bg-slate-50 p-4">
                  <span className="flex justify-between text-sm font-semibold">Happy to travel up to <span className="text-teal-brand">{maxKm} km</span></span>
                  <input type="range" min={50} max={1000} step={50} value={maxKm} onChange={(e) => setMaxKm(Number(e.target.value))} className="mt-3 w-full accent-teal-700" />
                </label>
              </div>
            )}

            {s.key === "open" && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#f0fdfa] to-[#eff6ff] p-4 ring-1 ring-teal-brand/10">
                  <Avatar name={full} initials={initials} hue={hue} photo={photo} size={84} open={open} />
                  <div className="min-w-0">
                    <p className="truncate text-[17px] font-bold">{full}</p>
                    <p className="truncate text-[13.5px] text-muted">{headline}</p>
                    <p className="mt-1 text-[12.5px] font-semibold text-teal-brand">{open ? "Visible to hospitals" : "Hidden"}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-line p-4">
                  <div>
                    <p className="font-semibold">Open to shifts</p>
                    <p className="text-[13px] text-muted">Location shared only while this is on</p>
                  </div>
                  <Switch checked={open} onChange={setOpen} label="Open to shifts" />
                </div>
              </div>
            )}

            {s.key === "about" && (
              <div className="space-y-3">
                <input value={years} onChange={(e) => setYears(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Years of experience" className="h-12 w-full rounded-2xl border border-line bg-white px-4 font-medium outline-none focus:border-teal-brand" />
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} placeholder="e.g. Emergency doctor who loves small-town EDs. Happy to cover weekends anywhere west of the Divide." className="w-full rounded-2xl border border-line bg-white p-4 font-medium outline-none focus:border-teal-brand" />
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="space-y-2 pt-6 pb-8">
        <Button size="lg" className="w-full" disabled={!s.ok} onClick={() => (step < total ? go(step + 1) : finish())}>
          {step < total ? "Continue" : base ? "Save profile" : "Create my Satchel"} <ArrowRight className="size-4" />
        </Button>
        {s.optional && (
          <Button variant="ghost" className="w-full" onClick={() => (step < total ? go(step + 1) : finish())}>
            Skip for now
          </Button>
        )}
      </div>
    </div>
  );
}

function Celebrate({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const bits = Array.from({ length: 28 });
  return (
    <div className="relative flex min-h-full flex-col items-center overflow-hidden bg-gradient-to-b from-[#ecfeff] via-white to-white px-6 pt-20 pb-8 text-center">
      {bits.map((_, i) => (
        <motion.span
          key={i}
          className="absolute top-24 size-2 rounded-sm"
          style={{ left: "50%", background: ["#14b8a6", "#0ea5e9", "#f59e0b", "#6366f1", "#10b981"][i % 5] }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: (Math.cos((i / bits.length) * Math.PI * 2) * (90 + (i % 4) * 30)), y: Math.sin((i / bits.length) * Math.PI * 2) * (70 + (i % 3) * 30) + 140, opacity: 0, rotate: 360 }}
          transition={{ duration: 1.6, ease: "easeOut", delay: 0.2 }}
        />
      ))}
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
        <Avatar name={doctor.name} initials={doctor.initials} hue={doctor.hue} photo={doctor.photo} size={150} open={doctor.available} />
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-6 text-[30px] leading-tight font-bold tracking-tightest">
        Welcome, <span className="text-acc">{doctor.name}</span>
      </motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-2 text-[15px] text-muted">
        Your Satchel is ready. Add your Ahpra registration next. It takes 20 seconds and AI reads it for you.
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-8 w-full space-y-2.5">
        {["Photo and name", "Specialties and location", doctor.available ? "Open to shifts" : "Hidden for now"].map((t) => (
          <p key={t} className="flex items-center gap-2.5 rounded-2xl bg-white p-3 text-left text-[14.5px] font-semibold shadow-soft ring-1 ring-black/5">
            <span className="flex size-6 items-center justify-center rounded-full bg-teal-brand text-white"><Check className="size-3.5" strokeWidth={3} /></span> {t}
          </p>
        ))}
        <p className="flex items-center gap-2.5 rounded-2xl border border-dashed border-teal-brand/40 bg-teal-mist/50 p-3 text-left text-[14.5px] font-semibold text-teal-brand">
          <Sparkles className="size-5" /> Next: Ahpra registration
        </p>
      </motion.div>
      <div className="mt-auto w-full space-y-2 pt-8">
        <Button size="lg" className="w-full" onClick={() => router.push("/doctor/documents/ahpra?return=/doctor")}>
          <Camera className="size-4" /> Add Ahpra registration
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => router.push("/doctor")}>Go to my profile</Button>
      </div>
    </div>
  );
}
