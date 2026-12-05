"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, BedDouble, Building2, CalendarCheck2, Check, ChevronDown, Clock3, FileCheck2, MapPin, Mic, PhoneOff, ShieldCheck, Stethoscope, Truck, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Button, Logo, StatusBadge, cn } from "@/components/ui";
import { seedDoctors } from "@/lib/data";

const FACES = seedDoctors();

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

const QA = [
  { q: "Doesn't this already exist?", a: "Credentialling tools like Mercury eCredential live inside each hospital group. Satchel belongs to the doctor and works across all of them, and it adds what they don't: finding and booking doctors, protocols that travel with you, and transfer tickets." },
  { q: "Where do the 3 to 5 hours actually go?", a: "Digging up documents, typing the same details into different forms, chasing referees, finding immunisation records and redoing the same online training modules at every hospital. Satchel keeps all of it in one verified profile." },
  { q: "How do you pick the best doctor?", a: "Every available doctor gets a match score from specialty, distance, availability, verified credentials, past work at the hospital and training done, and we always show why. To fill many shifts at once we use the Gale-Shapley stable matching algorithm, the economics behind the US medical residency match." },
  { q: "Are you storing patient data?", a: "No. Transfer tickets carry no names or identifying details, only what's needed to arrange the move, and clinical details are deleted when the transfer closes. We don't move patient records. We move the request." },
  { q: "Can hospitals track doctors all the time?", a: "No. A doctor's location is only shared while they switch on Available for shifts. It's off by default and the doctor controls it." },
  { q: "What if the AI reads a document wrong?", a: "The doctor confirms every field before it's saved, the hospital reviews anything flagged, and the credentialling committee always makes the final decision." },
  { q: "Do hospitals need to change their IT?", a: "No. To start, a hospital receives a complete, verified pack and a dashboard. Bed counts and rosters can later be read from the systems they already use." },
  { q: "Who pays?", a: "Hospitals and health districts, because faster onboarding and direct booking saves them time and agency fees. Doctors use Satchel free." },
];

export default function Landing() {
  return (
    <main className="overflow-x-clip">
      <Nav />
      <Hero />
      <Numbers />
      <Quote />
      <How />
      <Sides />
      <Matching />
      <Transfers />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}

function Nav() {
  return (
    <header className="theme-panel sticky top-0 z-50 border-b border-white/10 bg-night/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Satchel home">
          <Logo dark />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-white/70 md:flex">
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#doctors" className="hover:text-white">Doctors</a>
          <a href="#hospitals" className="hover:text-white">Hospitals</a>
          <a href="#transfers" className="hover:text-white">Transfers</a>
          <a href="#qa" className="hover:text-white">Q&A</a>
        </nav>
        <Link href="/start">
          <Button size="sm">
            Get started <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="theme-panel relative isolate overflow-hidden bg-night">
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden />
      <div className="pointer-events-none absolute -z-10 right-[-200px] bottom-[-260px] h-[560px] w-[760px] rounded-full bg-violet/35 blur-[140px]" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 pb-20 md:pt-24 lg:grid-cols-[1.1fr_.9fr]">
        <div className="text-white">
          <motion.h1 {...fade} transition={{ ...fade.transition, delay: 0.05 }} className="text-[52px] leading-[0.98] font-bold tracking-tightest text-white sm:text-[72px]">
            <span className="only-original">
              Credentialled once.
              <br />
              Ready <span className="text-coral">anywhere.</span>
            </span>
            <span className="only-new">
              Everything travels
              <br />
              with <span className="text-coral">you.</span>
            </span>
          </motion.h1>
          <motion.p {...fade} transition={{ ...fade.transition, delay: 0.1 }} className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
            <span className="only-original">Satchel is LinkedIn for doctors. One verified profile that travels with the doctor to every hospital, so rural hospitals can find the right doctor and get them working in days, not weeks.</span>
            <span className="only-new">One verified profile that works at every hospital. Do the paperwork once, take it everywhere.</span>
          </motion.p>
          <motion.div {...fade} transition={{ ...fade.transition, delay: 0.15 }} className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/start">
              <Button size="lg" variant="coral">
                Get started <ArrowRight className="size-4" />
              </Button>
            </Link>
            <a href="#how">
              <Button size="lg" variant="ghost" className="theme-ghost !text-white ring-1 ring-white/60 hover:!bg-white/10">
                See how it works
              </Button>
            </a>
          </motion.div>
        </div>
        <HeroPhone />
      </div>
    </section>
  );
}

function Float({ className, delay = 0, children }: { className: string; delay?: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
      transition={{ opacity: { delay, duration: 0.5 }, scale: { delay, duration: 0.5 }, y: { delay: delay + 0.5, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
      className={cn("absolute z-20 rounded-2xl border border-white/60 bg-white/90 p-3.5 shadow-lift backdrop-blur-xl", className)}
    >
      {children}
    </motion.div>
  );
}

function HeroPhone() {
  return (
    <div className="relative mx-auto h-[600px] w-full max-w-[420px]">
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-0 h-[590px] w-[290px] -translate-x-1/2 rounded-[48px] bg-night p-3 shadow-[0_40px_80px_-30px_rgba(111,82,230,.55)] ring-1 ring-lilac/40"
      >
        <div className="relative h-full overflow-hidden rounded-[38px] bg-[#ece4fc]">
          <div className="absolute top-2 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-night" />
          <div className="h-28 bg-lavender" />
          <div className="-mt-12 px-4">
            <Avatar name="Dr Sam Donegan" initials="SD" hue={172} photo={FACES[0].photo} size={84} ring />
            <div className="mt-2 flex items-center gap-1.5">
              <p className="text-lg font-bold tracking-tight">Dr Sam Donegan</p>
              <BadgeCheck className="size-5 fill-violet text-white" />
            </div>
            <p className="text-[13px] text-muted">Emergency physician, rural locum</p>
            <div className="mt-3 flex items-center justify-between rounded-2xl bg-white p-3 shadow-soft">
              <span className="flex items-center gap-2 text-[13px] font-semibold">
                <span className="relative flex size-2.5 text-ok pulse-ring"><span className="relative size-2.5 rounded-full bg-ok" /></span>
                Available for shifts
              </span>
              <span className="h-5 w-9 rounded-full bg-ok p-0.5"><span className="ml-auto block size-4 rounded-full bg-white" /></span>
            </div>
            <div className="mt-3 rounded-2xl bg-white p-3 shadow-soft">
              <div className="mb-2 flex justify-between text-[12px] font-semibold"><span>Required to work</span><span className="text-violet-ink">8 of 8</span></div>
              <div className="h-1.5 rounded-full bg-violet" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ["Ahpra", "verified"],
                ["Indemnity", "expiring"],
                ["Police check", "verified"],
                ["Hep B", "verified"],
              ].map(([n, s]) => (
                <div key={n} className="rounded-2xl bg-white p-2.5 shadow-soft">
                  <FileCheck2 className="mb-1.5 size-4 text-violet-ink" />
                  <p className="text-[12px] font-semibold">{n}</p>
                  <div className="mt-1"><StatusBadge status={s as "verified"} small /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
      <Float className="top-2 -left-2 w-52 sm:-left-20" delay={0.6}>
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">Best match · 96</p>
        <p className="mt-1 text-sm font-semibold">Emergency, free that day</p>
        <p className="text-xs text-muted">350 km away · ready to start</p>
      </Float>
      <Float className="top-[260px] -right-2 w-56 sm:-right-12" delay={0.9}>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-ok-fill text-ok"><Check className="size-4" strokeWidth={3} /></span>
          <div>
            <p className="text-sm font-semibold">Bourke checklist</p>
            <p className="text-xs text-muted">11 of 11 ticked from your Satchel</p>
          </div>
        </div>
      </Float>
      <Float className="bottom-8 left-0 w-60 sm:-left-6" delay={1.2}>
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">Transfer BOU-48211</p>
        <div className="mt-2 flex gap-1">{[1, 1, 1, 0, 0].map((on, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", on ? "bg-violet" : "bg-slate-200")} />)}</div>
        <p className="mt-2 text-sm font-semibold">Bed confirmed at Dubbo</p>
      </Float>
    </div>
  );
}

function Numbers() {
  const rows = [
    { before: "3 to 5 hrs", label: "of paperwork at every new hospital", after: "about 10 min", Icon: FileCheck2 },
    { before: "2 to 4 wks", label: "waiting to be credentialled", after: "days", Icon: CalendarCheck2 },
    { before: "1,000+ PDFs", label: "of protocols at one hospital", after: "5 second answers", Icon: Stethoscope },
    { before: "5 to 8 calls", label: "to transfer one sick patient", after: "1 ticket", Icon: PhoneOff },
  ];
  return (
    <section className="border-y border-line bg-cream/60">
      <div className="mx-auto grid max-w-6xl gap-px overflow-hidden px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {rows.map((r, i) => (
          <motion.div key={r.label} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }} className="py-4">
            <r.Icon className="mb-4 size-6 text-violet-ink" />
            <p className="text-3xl font-bold tracking-tightest text-night/35 line-through decoration-2">{r.before}</p>
            <p className="mt-1 text-sm text-muted">{r.label}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-lg font-bold text-violet-ink">
              <ArrowRight className="size-4" /> {r.after}
            </p>
          </motion.div>
        ))}
      </div>
      <p className="pb-8 text-center text-xs text-muted">Figures from the challenge brief by Dr Anu G, who has worked across 30+ facilities.</p>
    </section>
  );
}

function Quote() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-24 text-center">
      <motion.p {...fade} className="text-4xl leading-tight font-bold tracking-tightest sm:text-5xl">
        &ldquo;Nothing stays with the doctor.&rdquo;
      </motion.p>
      <motion.p {...fade} className="mt-5 text-lg text-muted">
        So everything is repeated, manual and slow. With Satchel, everything travels with them, in their satchel.
      </motion.p>
    </section>
  );
}

function How() {
  const steps = [
    { n: "01", t: "Fill your Satchel once", d: "Upload a photo of each document. AI reads it, you confirm, and it's verified. You get a heads-up before anything expires.", short: "Snap each document once. We remind you before anything expires.", Icon: FileCheck2 },
    { n: "02", t: "Get matched to shifts", d: "Switch on Available. Hospitals see you on the map, ranked by how well you fit, with the reason shown.", short: "Switch on Available. Hospitals see you, with the reason you fit.", Icon: MapPin },
    { n: "03", t: "Start in days", d: "Accept a shift and the hospital's checklist fills itself in. Fix what's flagged, read the local protocols, done.", short: "Accept a shift. The checklist fills itself in.", Icon: Clock3 },
  ];
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
      <motion.h2 {...fade} className="text-center text-4xl font-bold tracking-tightest">How it works</motion.h2>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <motion.div key={s.n} {...fade} transition={{ ...fade.transition, delay: i * 0.08 }} className="group rounded-[28px] border border-line bg-white p-7 shadow-soft transition-shadow hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-lavender-mist text-violet-ink transition-transform group-hover:scale-105"><s.Icon className="size-6" /></span>
              <span className="text-sm font-bold text-slate-300">{s.n}</span>
            </div>
            <h3 className="mt-6 text-xl font-bold tracking-tight">{s.t}</h3>
            <p className="mt-2 leading-relaxed text-muted"><span className="only-original">{s.d}</span><span className="only-new">{s.short}</span></p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Sides() {
  return (
    <section className="theme-panel bg-night py-24 text-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-2">
        <motion.div {...fade} id="doctors" className="scroll-mt-24 rounded-[32px] bg-white/5 p-8 ring-1 ring-white/10">
          <p className="text-sm font-semibold text-lilac">For doctors · on your phone</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tightest">Your whole career, in one profile</h3>
          <ul className="trim-list mt-6 space-y-3.5 text-white/80">
            {["Every credential, immunisation and training module in one place", "Required vs optional, so you always know the minimum", "Alerts 90, 60, 30 and 7 days before anything expires", "Tap the days you're free. Hospitals only see free or busy", "Each hospital's protocols, searchable, with the source page", "A first-day guide: logins, keys, parking, accommodation"].map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-lilac" />{t}</li>
            ))}
          </ul>
        </motion.div>
        <motion.div {...fade} id="hospitals" className="scroll-mt-24 rounded-[32px] bg-violet p-8">
          <p className="text-sm font-semibold text-lavender">For hospitals · on your desktop</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tightest">Find the right doctor in minutes</h3>
          <ul className="trim-list mt-6 space-y-3.5 text-white/85">
            {["A live map of available doctors near you", "Ranked by fit, with the reason shown", "Shortlist, then request with one tap. Urgent goes to your top three", "Onboarding packs arrive complete. Review only what's flagged", "Bed board and transfer tickets in one place", "Match the week fills many shifts at once"].map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-lavender" />{t}</li>
            ))}
          </ul>
        </motion.div>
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
        <p className="text-sm font-semibold text-violet-ink">Matching you can explain</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tightest">The best doctor for the job, and why</h2>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          <span className="only-original">Every available doctor gets a match score, and the reason is always on screen. When many shifts need filling at once, Satchel runs the Gale-Shapley stable matching algorithm, the economics behind the US medical residency match and the 2012 Nobel Prize in Economics. No hospital and doctor are left who would both rather swap.</span>
          <span className="only-new">Every doctor gets a score, with the reason on screen. Many shifts at once? A stable match, like the medical residency match.</span>
        </p>
      </motion.div>
      <motion.div {...fade} className="rounded-[28px] border border-line bg-white p-6 shadow-lift">
        <div className="flex items-center gap-3">
          <Avatar name="Dr Sam Donegan" initials="SD" hue={172} photo={FACES[0].photo} size={48} />
          <div className="flex-1">
            <p className="font-semibold">Dr Sam Donegan</p>
            <p className="text-sm text-muted">Emergency, 350 km away, free that day, ready to start</p>
          </div>
          <span className="rounded-2xl bg-lavender-mist px-3 py-1.5 text-2xl font-bold text-violet-ink">94</span>
        </div>
        <div className="mt-6 space-y-3">
          {parts.map(([l, v], i) => (
            <div key={l} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm">
              <span className="text-muted">{l}</span>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(v / 30) * 100}%` }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, duration: 0.7 }} className="h-full rounded-full bg-violet" />
              </div>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function Transfers() {
  const steps = ["Requested", "Accepted", "Bed confirmed", "Transport booked", "On the way", "Arrived"];
  return (
    <section id="transfers" className="scroll-mt-20 bg-cream/70 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
        <motion.div {...fade} className="order-2 rounded-[28px] border border-line bg-white p-6 shadow-lift lg:order-1">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-bad-fill px-2.5 py-1 text-xs font-semibold text-bad">Urgent</span>
            <span className="text-xs font-semibold text-muted">BOU-48211</span>
          </div>
          <p className="mt-4 text-xl font-bold tracking-tight">Chest pain with STEMI on ECG</p>
          <p className="text-sm text-muted">Age 60 to 69 · needs Cardiology, Cath lab · Coronary care bed</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["Mr J*** S****", "born 4 March 1958"].map((r) => (
              <span key={r} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500 line-through">{r}</span>
            ))}
            <span className="rounded-md bg-lavender-mist px-2 py-1 text-xs font-semibold text-violet-ink">2 identifiers removed by AI</span>
          </div>
          <ol className="mt-6 space-y-2.5">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span className={cn("flex size-6 items-center justify-center rounded-full", i < 3 ? "bg-violet text-white" : "bg-slate-100 text-slate-400")}>{i < 3 ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span>
                <span className={i < 3 ? "font-semibold" : "text-muted"}>{s}</span>
              </li>
            ))}
          </ol>
        </motion.div>
        <motion.div {...fade} className="order-1 lg:order-2">
          <p className="text-sm font-semibold text-violet-ink">Patient transfers</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tightest">One voice note instead of eight phone calls</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            <span className="only-original">The doctor records one summary. AI turns it into a ticket for the specialist, the retrieval team and the nurses at once, and strips out anything that identifies the patient. Everyone sees the same status, and the bed board updates itself.</span>
            <span className="only-new">Record one summary. Everyone sees the same ticket, with no patient names.</span>
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
            {[
              [Mic, "Speak once"],
              [ShieldCheck, "No patient records"],
              [BedDouble, "Beds update live"],
            ].map(([I, t]) => {
              const Icon = I as typeof Mic;
              return (
                <div key={t as string} className="rounded-2xl bg-white p-4 shadow-soft">
                  <Icon className="mb-2 size-5 text-violet-ink" />
                  <p className="font-semibold">{t as string}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-8 text-xl font-bold tracking-tight">We don&rsquo;t move patient records. We move the request.</p>
        </motion.div>
      </div>
    </section>
  );
}

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="qa" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
      <motion.h2 {...fade} className="text-center text-4xl font-bold tracking-tightest">Questions</motion.h2>
      <div className="mt-10 divide-y divide-line rounded-[28px] border border-line bg-white shadow-soft">
        {QA.map((item, i) => (
          <div key={item.q}>
            <button className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="font-semibold">{item.q}</span>
              <ChevronDown className={cn("size-5 shrink-0 text-muted transition-transform duration-300", open === i && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                  <p className="px-6 pb-5 leading-relaxed text-muted">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-5 pb-24">
      <motion.div {...fade} className="relative isolate mx-auto max-w-6xl theme-panel overflow-hidden rounded-[36px] bg-night px-8 py-16 text-center text-white">
        <div className="pointer-events-none absolute -z-10 right-[-120px] bottom-[-180px] h-[420px] w-[520px] rounded-full bg-violet/40 blur-[120px]" aria-hidden />
        <h2 className="text-4xl font-bold tracking-tightest sm:text-5xl">Pack your Satchel.</h2>
        <p className="mx-auto mt-4 max-w-lg text-lg text-white/80"><span className="only-original">Doctors on their phone, hospitals on their desktop. </span>Try both sides of the demo.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/start?as=doctor">
            <Button size="lg" variant="coral">
              <Users className="size-4" /> I&rsquo;m a doctor
            </Button>
          </Link>
          <Link href="/start?as=hospital">
            <Button size="lg" variant="dark" className="ring-1 ring-white/60">
              <Building2 className="size-4" /> I&rsquo;m a hospital
            </Button>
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
        <p className="flex items-center gap-1.5"><Truck className="size-4" /> Built at MLAI Hacks of Kindness 2026.</p>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8 text-[12px] leading-relaxed text-muted">
        <p className="font-semibold text-night/70">Where the data comes from</p>
        <p className="mt-1">Doctor photos: Unsplash. Map: Esri and OpenStreetMap contributors. Hospital names are real NSW sites, but crests, staff and shifts are our own demo designs, not their official branding. Ahpra register checks and NSW bed-state feeds are simulated in this demo and planned for the real build. Doctors and credentials shown are samples.</p>
      </div>
    </footer>
  );
}
