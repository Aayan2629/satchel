"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Ambulance,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck2,
  Check,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  HeartPulse,
  MapPin,
  PhoneOff,
  Plane,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useId, useState, type KeyboardEvent } from "react";
import { Avatar, Logo, cn } from "@/components/ui";
import { seedDoctors } from "@/lib/data";

const FACES = seedDoctors();

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

function linkBtn(variant: "primary" | "coral" | "dark" | "outline", size: "sm" | "lg" = "lg") {
  const v = {
    primary: "btn-grad",
    coral: "btn-coral",
    dark: "bg-night text-white hover:bg-night/90 ring-1 ring-white/60",
    outline: "bg-transparent text-white ring-1 ring-white/60 hover:bg-white/10",
  }[variant];
  const s = size === "sm" ? "h-9 px-4 text-sm" : "h-13 px-7 text-base";
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
    v,
    s,
  );
}

const QA = [
  {
    q: "How does Satchel help doctors, nurses and hospital administrators together?",
    a: "All three groups lose hours to the same broken handoffs. Doctors and nurses share one live patient transfer view, search hospital-specific protocols with source pages, and carry reusable credentials. Hospital administrators receive pre-checked onboarding packs, manage live bed counts, and coordinate incoming transfers without chasing eight phone calls.",
  },
  {
    q: "How does Satchel handle patient privacy and auditability during transfers?",
    a: "Transfer tickets carry vitals, clinical assessment (ISBAR), medications and transport needs—never the patient’s name, address or MRN. Every clinician approval, ICU acceptance, agreed transfer timeframe and bedside handover is recorded with who signed and when, and clinical details are deleted once the transfer closes.",
  },
  {
    q: "Do hospitals need to overhaul their IT systems to get started?",
    a: "No. Teams can start using the shared transfer view, cited protocol search, live bed board and pre-checked onboarding dashboard immediately without changing existing hospital IT, and connect local bed-state or patient systems later.",
  },
  {
    q: "Where do the hours of administrative burden actually go?",
    a: "Repeating the same patient handover over 5 to 8 phone calls during an urgent transfer, searching through 1,000+ pages of site-specific PDFs on a new shift, and spending 3 to 5 hours re-uploading credentials, immunisations and training modules at every new facility. Satchel collapses each of those into minutes.",
  },
  {
    q: "Doesn’t credentialling software like eCredential already exist?",
    a: "Existing credentialling tools sit inside individual hospital groups. Satchel travels with clinicians across sites and connects credentialling directly to the daily critical-care bottlenecks those tools don’t touch: live multi-team patient transfers, cited local protocols, bed visibility and rapid shift matching.",
  },
  {
    q: "What if AI extracts a document or handover field incorrectly?",
    a: "A clinician always reviews and confirms every field before anything is saved or sent. In transfers, every ISBAR section must be opened and explicitly approved by the sending doctor, and the receiving ICU clinician confirms acceptance. For onboarding, administrators review flagged items and the credentialling committee keeps final sign-off.",
  },
  {
    q: "How does Satchel match available clinicians to open shifts?",
    a: "Every available clinician gets a transparent match score based on specialty, distance, availability, verified credentials, prior work at the hospital and completed training—with the exact reasons shown on screen. When filling many shifts at once, Satchel uses the Gale-Shapley stable matching algorithm.",
  },
  {
    q: "Can hospitals track clinicians when they aren’t looking for shifts?",
    a: "No. Location sharing is off by default and only active when a clinician switches on availability for shifts. They stay in control of their profile and availability at all times.",
  },
];

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      <a
        href="#main-content"
        className="skip-link fixed top-3 left-3 z-[60] rounded-full bg-coral px-4 py-2 text-sm font-bold text-night shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Skip to main content
      </a>
      <Nav />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <Numbers />
        <Thesis />
        <Transfers />
        <Workflows />
        <Roles />
        <Matching />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Satchel home">
          <Logo dark />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 text-sm font-medium text-white/75 md:flex">
          <a href="#transfers" className="transition-colors hover:text-white">Transfers</a>
          <a href="#workflows" className="transition-colors hover:text-white">Workflows</a>
          <a href="#roles" className="transition-colors hover:text-white">Who it&rsquo;s for</a>
          <a href="#qa" className="transition-colors hover:text-white">Q&amp;A</a>
        </nav>
        <Link href="/start" className={linkBtn("primary", "sm")}>
          Try the demo <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-night">
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -z-10 right-[-200px] bottom-[-260px] h-[560px] w-[760px] rounded-full bg-violet/35 blur-[140px]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-20 md:pt-20 lg:grid-cols-[1.08fr_.92fr]">
        <div className="text-white">
          <motion.p
            {...fade}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-lavender ring-1 ring-white/15"
          >
            <span className="size-2 rounded-full bg-coral" aria-hidden="true" />
            SaaS for resource-constrained critical care · Starting in NSW
          </motion.p>
          <motion.h1
            {...fade}
            transition={{ ...fade.transition, delay: 0.05 }}
            className="mt-6 text-[50px] leading-[0.98] font-bold tracking-tightest text-white sm:text-[70px]"
          >
            Less admin.
            <br />
            Faster <span className="text-coral">critical care.</span>
          </motion.h1>
          <motion.p
            {...fade}
            transition={{ ...fade.transition, delay: 0.1 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-white/80"
          >
            Satchel reduces administrative burden across doctors, nurses and hospital administrators—bringing patient transfer coordination, hospital-specific protocols and personnel onboarding into one auditable platform.
          </motion.p>
          <motion.div
            {...fade}
            transition={{ ...fade.transition, delay: 0.15 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Link href="/start" className={linkBtn("coral", "lg")}>
              Try the live demo <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a href="#transfers" className={linkBtn("outline", "lg")}>
              See a transfer in action
            </a>
          </motion.div>
          <motion.ul
            {...fade}
            transition={{ ...fade.transition, delay: 0.2 }}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75"
          >
            {[
              "Shared 3-team transfer view",
              "Auditable clinical handovers",
              "Cited hospital protocols & onboarding",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-coral" aria-hidden="true" strokeWidth={2.75} />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}

function Float({ className, delay = 0, children }: { className: string; delay?: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: [0, -7, 0], scale: 1 }}
      transition={{
        opacity: { delay, duration: 0.5 },
        scale: { delay, duration: 0.5 },
        y: { delay: delay + 0.5, duration: 5, repeat: Infinity, ease: "easeInOut" },
      }}
      className={cn(
        "absolute z-20 rounded-2xl border border-white/60 bg-white/95 p-3.5 text-night shadow-lift backdrop-blur-xl",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

function HeroPreview() {
  const vitals = [
    { label: "HR", value: "104", flag: true },
    { label: "BP", value: "98/60", flag: true },
    { label: "SpO2", value: "94%", flag: false },
    { label: "Pain", value: "8/10", flag: true },
  ];
  const teams = [
    { name: "Transferring hospital", detail: "Bourke ED · ISBAR signed 14:12", status: "ok" as const },
    { name: "Transport team", detail: "Aeromedical · 1h 48m ETA", status: "active" as const },
    { name: "Inbound hospital", detail: "Dubbo Base · Cath lab & bed ready", status: "ok" as const },
  ];
  return (
    <div className="relative mx-auto h-[600px] w-full max-w-[430px]">
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-0 left-1/2 h-[585px] w-[308px] -translate-x-1/2 rounded-[48px] bg-night p-3 shadow-[0_40px_80px_-30px_rgba(111,82,230,.55)] ring-1 ring-lilac/40"
      >
        <div className="relative h-full overflow-hidden rounded-[38px] bg-[#ece4fc] text-night">
          <div className="absolute top-2 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-night" aria-hidden="true" />
          <div className="bg-lavender px-4 pt-11 pb-4">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="rounded-full bg-bad px-2.5 py-0.5 text-white">Immediate</span>
              <span className="text-muted">BOU-48211 · De-identified</span>
            </div>
            <p className="mt-2.5 text-[18px] leading-tight font-bold tracking-tight">Trauma / STEMI transfer</p>
            <p className="mt-0.5 text-[12px] text-muted">Bourke District → Dubbo Base · 120 min window</p>
          </div>

          <div className="space-y-2.5 p-3.5">
            {/* live vitals */}
            <div className="rounded-2xl bg-white p-2.5 shadow-soft">
              <p className="mb-1.5 flex items-center justify-between text-[10.5px] font-bold tracking-wide text-muted uppercase">
                <span className="flex items-center gap-1"><HeartPulse className="size-3.5 text-bad" aria-hidden="true" /> Live vitals</span>
                <span>Obs 14:08</span>
              </p>
              <div className="grid grid-cols-4 gap-1 text-center">
                {vitals.map((v) => (
                  <div key={v.label} className="rounded-xl bg-slate-50 py-1.5">
                    <p className="text-[10px] font-semibold text-muted">{v.label}</p>
                    <p className={cn("text-[13px] font-bold", v.flag ? "text-bad" : "text-night")}>{v.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* medical assessment */}
            <div className="rounded-2xl bg-white p-2.5 shadow-soft">
              <p className="text-[10.5px] font-bold tracking-wide text-muted uppercase">Assessment &amp; critical data</p>
              <p className="mt-1 text-[12px] leading-snug font-semibold">ST elevation II, III, aVF · Troponin rising</p>
              <p className="mt-0.5 text-[11.5px] text-muted">Aspirin 300 mg &amp; Heparin IV given · No cath lab at Bourke</p>
            </div>

            {/* 3 teams on one live view */}
            <div className="rounded-2xl bg-white p-2.5 shadow-soft">
              <p className="mb-2 text-[10.5px] font-bold tracking-wide text-violet-ink uppercase">All 3 teams synced live</p>
              <ul className="space-y-2">
                {teams.map((t) => (
                  <li key={t.name} className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full",
                        t.status === "ok" ? "bg-ok text-white" : "bg-violet text-white",
                      )}
                    >
                      {t.status === "ok" ? (
                        <Check className="size-2.5" strokeWidth={3.5} aria-hidden="true" />
                      ) : (
                        <Plane className="size-2.5" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[11.5px] font-bold">{t.name}</span>
                      <span className="block text-[10.5px] text-muted">{t.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.div>

      <Float className="top-4 -left-2 w-56 sm:-left-16" delay={0.55}>
        <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-ok uppercase">
          <ShieldCheck className="size-3.5" aria-hidden="true" /> Auditable trail
        </p>
        <p className="mt-1 text-[13px] font-semibold">ISBAR approved · 14:12</p>
        <p className="text-xs text-muted">ICU accepted 14:16 · 2h window</p>
      </Float>

      <Float className="top-[265px] -right-2 w-56 sm:-right-12" delay={0.85}>
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-ok-fill text-ok">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold">Staff onboarding ready</p>
            <p className="text-xs text-muted">11 of 11 checks + protocols verified</p>
          </div>
        </div>
      </Float>

      <Float className="bottom-6 left-0 w-60 sm:-left-8" delay={1.1}>
        <p className="text-[11px] font-bold tracking-wide text-violet-ink uppercase">Zero phone tag</p>
        <p className="mt-1 text-[13px] font-semibold">1 live ticket replaces 5–8 calls</p>
        <p className="text-xs text-muted">Shared across doctors, nurses &amp; transport</p>
      </Float>
    </div>
  );
}

function Numbers() {
  const rows = [
    { before: "5 to 8 calls", label: "between teams to organise one critical transfer", after: "1 shared view", Icon: PhoneOff },
    { before: "3 to 5 hrs", label: "of onboarding paperwork per clinician at a new site", after: "about 10 min", Icon: FileCheck2 },
    { before: "1,000+ PDFs", label: "of hospital-specific protocols to search on shift", after: "5 sec answers", Icon: BookOpen },
    { before: "2 to 4 wks", label: "waiting for credentialling and shift readiness", after: "days", Icon: CalendarCheck2 },
  ];
  return (
    <section className="border-y border-line bg-cream/60">
      <h2 className="sr-only">Administrative time saved</h2>
      <div className="mx-auto grid max-w-6xl gap-px overflow-hidden px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {rows.map((r, i) => (
          <motion.div key={r.label} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }} className="py-4">
            <r.Icon className="mb-4 size-6 text-violet-ink" aria-hidden="true" />
            <p className="text-3xl font-bold tracking-tightest text-night/35 line-through decoration-2">{r.before}</p>
            <p className="mt-1 text-sm text-muted">{r.label}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-lg font-bold text-violet-ink">
              <ArrowRight className="size-4" aria-hidden="true" /> {r.after}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Thesis() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-24 text-center">
      <motion.h2 {...fade} className="text-4xl leading-tight font-bold tracking-tightest sm:text-5xl">
        Hours spent on admin shouldn&rsquo;t delay critical care.
      </motion.h2>
      <motion.p {...fade} transition={{ ...fade.transition, delay: 0.08 }} className="mt-5 text-lg leading-relaxed text-muted">
        In resource-constrained hospitals, doctors, nurses and hospital administrators spend hours onboarding personnel, tracking down local protocols, and repeating patient transfer documentation over the phone. Satchel replaces that busywork with one shared, auditable workspace.
      </motion.p>
    </section>
  );
}

type TeamView = "sending" | "transport" | "inbound";

const TEAM_TABS: { id: TeamView; label: string; short: string }[] = [
  { id: "sending", label: "Transferring hospital", short: "Sending" },
  { id: "transport", label: "Transport team", short: "Transport" },
  { id: "inbound", label: "Inbound hospital", short: "Inbound" },
];

function Transfers() {
  const [view, setView] = useState<TeamView>("sending");
  const baseId = useId();

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % TEAM_TABS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + TEAM_TABS.length) % TEAM_TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TEAM_TABS.length - 1;
    else return;
    e.preventDefault();
    const target = TEAM_TABS[next];
    setView(target.id);
    document.getElementById(`${baseId}-tab-${target.id}`)?.focus();
  }

  return (
    <section id="transfers" className="scroll-mt-20 bg-cream/70 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
        <motion.div {...fade}>
          <p className="text-sm font-semibold text-violet-ink">Critical care patient transfers</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tightest">One live view for all three teams</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            When a trauma or critical-care patient needs resources only available at a larger hospital, Satchel provides an all-in-one view of the patient&rsquo;s vitals, medical assessment and critical health data—shared live across the transferring hospital, the transport team and the inbound hospital.
          </p>
          <div className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
            {[
              { Icon: PhoneOff, title: "Hours saved", sub: "Replaces 5–8 back-and-forth calls" },
              { Icon: ClipboardCheck, title: "Lower burden of proof", sub: "Structured ISBAR & gap checks" },
              { Icon: ShieldCheck, title: "Auditable access", sub: "Timestamped sign-offs & handovers" },
            ].map(({ Icon, title, sub }) => (
              <div key={title} className="rounded-2xl bg-white p-4 shadow-soft">
                <Icon className="mb-2 size-5 text-violet-ink" aria-hidden="true" />
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-snug text-muted">{sub}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-lg font-bold tracking-tight">
            Up-to-date clinical data for every team. Identifying records stay in your hospital&rsquo;s own system.
          </p>
        </motion.div>

        <motion.div {...fade} className="rounded-[28px] border border-line bg-white p-6 shadow-lift">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-bad-fill px-2.5 py-1 text-xs font-semibold text-bad">Immediate</span>
            <span className="text-xs font-semibold text-muted">BOU-48211 · Bourke → Dubbo Base</span>
          </div>
          <h3 className="mt-3 text-xl font-bold tracking-tight">Heart attack (STEMI) · Trauma / Critical transfer</h3>
          <p className="mt-1 text-sm text-muted">Age 60–69 · Needs Cardiac cath lab · Coronary care bed · 120 min window</p>

          {/* shared vitals strip */}
          <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-slate-50 p-2.5 text-center">
            {[
              { l: "HR", v: "104", bad: true },
              { l: "BP", v: "98/60", bad: true },
              { l: "SpO2", v: "94%", bad: false },
              { l: "Pain", v: "8/10", bad: true },
            ].map((x) => (
              <div key={x.l} className="rounded-xl bg-white py-2 shadow-soft">
                <p className="text-[11px] font-semibold text-muted">{x.l}</p>
                <p className={cn("text-sm font-bold", x.bad && "text-bad")}>{x.v}</p>
              </div>
            ))}
          </div>

          {/* 3-team perspective switcher */}
          <div
            role="tablist"
            aria-label="Choose a team perspective"
            className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-slate-100 p-1 text-xs font-semibold"
          >
            {TEAM_TABS.map((t, i) => {
              const active = view === t.id;
              return (
                <button
                  key={t.id}
                  id={`${baseId}-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`${baseId}-panel-${t.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setView(t.id)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                    active ? "bg-night text-white shadow-sm" : "text-muted hover:text-night",
                  )}
                >
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.short}</span>
                </button>
              );
            })}
          </div>

          <div
            id={`${baseId}-panel-${view}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${view}`}
            className="mt-4 rounded-2xl border border-line bg-slate-50/70 p-4 text-sm"
          >
            {view === "sending" && (
              <div className="space-y-3">
                <p className="font-semibold text-night">Bourke District Hospital · Doctors &amp; nurses</p>
                <ul className="space-y-2 text-muted">
                  <li className="flex gap-2">
                    <Activity className="mt-0.5 size-4 shrink-0 text-violet-ink" aria-hidden="true" />
                    Vitals, ECG findings (ST elevation II, III, aVF) and meds given (Aspirin 300 mg, Heparin IV) pre-filled—nothing retyped.
                  </li>
                  <li className="flex gap-2">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden="true" />
                    ISBAR handover checked for gaps and approved by Dr Sam Donegan at 14:12.
                  </li>
                  <li className="flex gap-2">
                    <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-violet-ink" aria-hidden="true" />
                    Name, MRN and DOB stripped before sending; Patient Flow Portal fields ready to copy.
                  </li>
                </ul>
              </div>
            )}
            {view === "transport" && (
              <div className="space-y-3">
                <p className="font-semibold text-night">Retrieval &amp; transport team · NSW Aeromedical</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white p-3 ring-1 ring-line">
                    <p className="text-xs font-semibold text-muted">Road ambulance</p>
                    <p className="mt-0.5 text-base font-bold text-bad line-through">5h 05m</p>
                    <p className="text-[11px] text-muted">Misses 2h treatment window</p>
                  </div>
                  <div className="rounded-xl bg-lavender-mist p-3 ring-1 ring-violet">
                    <p className="text-xs font-bold text-violet-ink">Aeromedical plane</p>
                    <p className="mt-0.5 text-base font-bold text-night">1h 48m</p>
                    <p className="text-[11px] text-ok">Recommended · arrives in window</p>
                  </div>
                </div>
                <p className="flex items-start gap-2 text-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-ok" strokeWidth={3} aria-hidden="true" />
                  Both sending and retrieval teams sign bedside handover on the ticket before departure.
                </p>
              </div>
            )}
            {view === "inbound" && (
              <div className="space-y-3">
                <p className="font-semibold text-night">Dubbo Base Hospital · Specialists, ICU &amp; ward nurses</p>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ok">
                  <ShieldCheck className="size-4" aria-hidden="true" /> ICU accepted by Dr Lee at 14:16 · Agreed within 2h · CCU bed confirmed
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {["Interventional cardiologist", "Cath lab team", "CCU nurse", "ED resus bay"].map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-ok-fill px-2.5 py-1.5 text-xs font-semibold text-ok"
                    >
                      <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden="true" /> {role}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted">Bed board decrements automatically; sending hospital sees every team member tick ready live.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Workflows() {
  const pillars = [
    {
      n: "01",
      t: "Patient transfer documentation",
      d: "Pull vitals, clinical findings and medications into a structured ISBAR handover—or dictate once. Share one live, auditable status view across sending, transport and inbound teams.",
      Icon: Ambulance,
    },
    {
      n: "02",
      t: "Hospital-specific protocols",
      d: "Stop hunting through 1,000-page binders during a critical shift. Search each hospital’s escalation numbers, sepsis pathways, transfer steps and first-day logistics with exact source pages.",
      Icon: BookOpen,
    },
    {
      n: "03",
      t: "Personnel onboarding",
      d: "Doctors and nurses verify credentials once in Satchel. Hospital checklists fill themselves in, expiry alerts arrive early, and administrators review only what’s flagged.",
      Icon: FileCheck2,
    },
  ];
  return (
    <section id="workflows" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <motion.div {...fade} className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold text-violet-ink">How Satchel cuts admin</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tightest">Three bottlenecks. One platform.</h2>
      </motion.div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {pillars.map((s, i) => (
          <motion.div
            key={s.n}
            {...fade}
            transition={{ ...fade.transition, delay: i * 0.08 }}
            className="group rounded-[28px] border border-line bg-white p-7 shadow-soft transition-shadow hover:shadow-lift"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-lavender-mist text-violet-ink transition-transform group-hover:scale-105">
                <s.Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-slate-300">{s.n}</span>
            </div>
            <h3 className="mt-6 text-xl font-bold tracking-tight">{s.t}</h3>
            <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Roles() {
  const groups = [
    {
      id: "doctors",
      eyebrow: "For doctors",
      title: "Focus on clinical decisions, not phone tag",
      highlight: false,
      Icon: Stethoscope,
      points: [
        "Start urgent transfers from live vitals or one voice note—no repeating handovers across 5–8 calls",
        "Structured ISBAR handovers with automatic gap checks and timestamped clinical sign-off",
        "Instant, cited answers from each hospital’s own protocols on any shift",
        "One reusable verified profile for Ahpra, indemnity, immunisations and expiry alerts",
      ],
    },
    {
      id: "nurses",
      eyebrow: "For nurses",
      title: "Clear handoffs and faster orientation on every ward",
      highlight: false,
      Icon: HeartPulse,
      points: [
        "See incoming patient vitals, meds given, allergies and live transport ETAs in one shared view",
        "Tick off receiving team readiness and confirm ward arrival without chasing switchboards",
        "Look up site-specific escalation calls, sharps/spill protocols and first-day details in seconds",
        "Carry verified checks and mandatory training between facilities without repeating forms",
      ],
    },
    {
      id: "hospitals",
      eyebrow: "For hospital administrators",
      title: "Audit-ready operations without the paperwork backlog",
      highlight: true,
      Icon: Building2,
      points: [
        "Onboarding packs arrive pre-checked—review only flagged items while committees keep final sign-off",
        "Live bed board across your facility and nearby referral hospitals, updated automatically on transfer",
        "Auditable timestamps for every handover approval, ICU acceptance and bedside transfer",
        "Find and match available clinicians transparently—saving hours of agency back-and-forth",
      ],
    },
  ];
  return (
    <section id="roles" className="scroll-mt-20 bg-night py-24 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <motion.div {...fade} className="max-w-2xl">
          <p className="text-sm font-semibold text-lilac">Built for the whole critical care team</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tightest">Less admin on every shift, for every role</h2>
        </motion.div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {groups.map((g, i) => (
            <motion.div
              key={g.id}
              id={g.id}
              {...fade}
              transition={{ ...fade.transition, delay: i * 0.08 }}
              className={cn(
                "scroll-mt-24 rounded-[32px] p-8",
                g.highlight ? "bg-violet text-white" : "bg-white/5 ring-1 ring-white/10",
              )}
            >
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-2xl",
                  g.highlight ? "bg-white/15 text-lavender" : "bg-white/10 text-lilac",
                )}
              >
                <g.Icon className="size-5" aria-hidden="true" />
              </span>
              <p className={cn("mt-5 text-sm font-semibold", g.highlight ? "text-lavender" : "text-lilac")}>{g.eyebrow}</p>
              <h3 className="mt-2 text-2xl leading-tight font-bold tracking-tightest">{g.title}</h3>
              <ul className={cn("mt-6 space-y-3.5 text-sm leading-relaxed", g.highlight ? "text-white/90" : "text-white/80")}>
                {g.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <Check
                      className={cn("mt-0.5 size-4.5 shrink-0", g.highlight ? "text-lavender" : "text-lilac")}
                      aria-hidden="true"
                    />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Matching() {
  const parts = [
    ["Specialty", 30],
    ["Distance", 25],
    ["Availability", 20],
    ["Credentials", 15],
    ["Worked here", 5],
    ["Training", 5],
  ] as const;
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2">
      <motion.div {...fade}>
        <p className="text-sm font-semibold text-violet-ink">Workforce &amp; shift matching</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tightest">Fill critical shifts without the agency scramble</h2>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          When a rural department needs cover, Satchel ranks available clinicians with a transparent fit score and shows every reason on screen. For multi-shift rosters across a region, Gale-Shapley stable matching pairs clinicians and hospitals cleanly—without days of manual phone calls.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-night">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-mist px-3.5 py-1.5 text-violet-ink">
            <MapPin className="size-4" aria-hidden="true" /> Live availability map
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-mist px-3.5 py-1.5 text-violet-ink">
            <Clock3 className="size-4" aria-hidden="true" /> Urgent send-to-top-3
          </span>
        </div>
      </motion.div>
      <motion.div {...fade} className="rounded-[28px] border border-line bg-white p-6 shadow-lift">
        <div className="flex items-center gap-3">
          <Avatar name="Dr Sam Donegan" initials="SD" hue={172} photo={FACES[0].photo} size={48} />
          <div className="flex-1">
            <p className="font-semibold">Dr Sam Donegan</p>
            <p className="text-sm text-muted">Emergency · 6 km away · free that day · credentials verified</p>
          </div>
          <span className="rounded-2xl bg-lavender-mist px-3 py-1.5 text-2xl font-bold text-violet-ink">94</span>
        </div>
        <div className="mt-6 space-y-3">
          {parts.map(([l, v], i) => (
            <div key={l} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm">
              <span className="text-muted">{l}</span>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(v / 30) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.08, duration: 0.7 }}
                  className="h-full rounded-full bg-violet"
                />
              </div>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function FAQ() {
  return (
    <section id="qa" aria-labelledby="qa-heading" className="faq-accordion mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
      <motion.h2 id="qa-heading" {...fade} className="text-center text-4xl font-bold tracking-tightest">
        Questions
      </motion.h2>
      <div className="mt-10 divide-y divide-line rounded-[28px] border border-line bg-white shadow-soft">
        {QA.map((item, i) => (
          <details key={item.q} open={i === 0} className="group">
            <summary className="px-6 py-5 text-left font-semibold text-night focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-violet">
              {item.q}
            </summary>
            <p className="pr-6 pb-5 pl-[3.25rem] leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-5 pb-24">
      <motion.div
        {...fade}
        className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[36px] bg-night px-8 py-16 text-center text-white"
      >
        <div
          className="pointer-events-none absolute -z-10 right-[-120px] bottom-[-180px] h-[420px] w-[520px] rounded-full bg-violet/40 blur-[120px]"
          aria-hidden="true"
        />
        <h2 className="text-4xl font-bold tracking-tightest sm:text-5xl">
          Give your team back hours for patient care.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
          Try both sides of the live demo—open the clinician phone app and hospital desktop dashboard in two tabs and watch transfers, protocols and onboarding sync in real time.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/start?as=doctor" className={linkBtn("coral", "lg")}>
            <Users className="size-4" aria-hidden="true" /> Clinician app (Doctors &amp; Nurses)
          </Link>
          <Link href="/start?as=hospital" className={linkBtn("dark", "lg")}>
            <Building2 className="size-4" aria-hidden="true" /> Hospital dashboard
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row">
        <Logo size="sm" />
        <p className="flex items-center gap-1.5">
          <Ambulance className="size-4 text-violet-ink" aria-hidden="true" /> Reducing administrative burden in critical care · Starting in NSW.
        </p>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8 text-[12px] leading-relaxed text-muted">
        <p className="font-semibold text-night/70">Demo data notice</p>
        <p className="mt-1">
          Clinician photos: Unsplash. Map: Esri and OpenStreetMap contributors. Hospital names reflect NSW locations, while crests, protocols, clinicians, shifts and patient scenarios are fictional demo data. Ahpra checks and NSW bed-state feeds are simulated in this interactive prototype.
        </p>
      </div>
    </footer>
  );
}
