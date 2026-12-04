"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Building2, Monitor, RotateCcw, Smartphone, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, Button, Logo, cn, useHydrated } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

export default function StartPage() {
  return (
    <Suspense>
      <Start />
    </Suspense>
  );
}

function Start() {
  const params = useSearchParams();
  const [role, setRole] = useState<"doctor" | "hospital" | null>((params.get("as") as "doctor" | "hospital") ?? null);
  const hydrated = useHydrated();
  const { doctors, hospitals, me, setMe, reset } = useStore();
  const router = useRouter();

  return (
    <main className="relative min-h-dvh overflow-hidden bg-cream/50">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
      <div className="relative mx-auto flex min-h-dvh max-w-3xl flex-col px-5 py-8">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Back to home"><Logo /></Link>
          <button
            onClick={() => {
              reset();
              toast("Demo reset to the start", "info");
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-black/5"
          >
            <RotateCcw className="size-4" /> Reset demo
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center py-10">
          <AnimatePresence mode="wait">
            {!role ? (
              <motion.div key="pick" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <h1 className="text-center text-4xl font-bold tracking-tightest sm:text-5xl">Are you a doctor or a hospital?</h1>
                <p className="mt-3 text-center text-muted">Pick one to sign in. You can open the other side in a second tab and watch them talk to each other.</p>
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                  {[
                    { id: "doctor" as const, title: "I'm a doctor", sub: "Your profile, shifts and transfers", Icon: Stethoscope, Device: Smartphone, device: "Phone app" },
                    { id: "hospital" as const, title: "I'm a hospital", sub: "Find doctors, onboarding, beds", Icon: Building2, Device: Monitor, device: "Desktop dashboard" },
                  ].map((o) => (
                    <motion.button
                      key={o.id}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setRole(o.id)}
                      className="group cursor-pointer rounded-[28px] border border-line bg-white p-7 text-left shadow-soft transition-shadow hover:shadow-lift"
                    >
                      <span className="flex size-14 items-center justify-center rounded-2xl bg-teal-mist text-teal-brand transition-colors group-hover:bg-teal-brand group-hover:text-white">
                        <o.Icon className="size-7" />
                      </span>
                      <p className="mt-6 text-2xl font-bold tracking-tight">{o.title}</p>
                      <p className="mt-1 text-muted">{o.sub}</p>
                      <p className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-brand">
                        <o.Device className="size-4" /> {o.device} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key={role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <button onClick={() => setRole(null)} className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-muted hover:text-deep">
                  <ArrowLeft className="size-4" /> Back
                </button>
                <h1 className="text-4xl font-bold tracking-tightest">{role === "doctor" ? "Sign in as a doctor" : "Sign in as a hospital"}</h1>
                <p className="mt-2 text-muted">Demo accounts. Pick one to continue.</p>
                <div className="mt-8 space-y-2.5">
                  {hydrated &&
                    (role === "doctor"
                      ? doctors.slice(0, 6).map((d) => (
                          <button
                            key={d.id}
                            onClick={() => {
                              setMe({ doctorId: d.id });
                              router.push("/doctor");
                            }}
                            className={cn("flex w-full cursor-pointer items-center gap-4 rounded-2xl border bg-white p-4 text-left shadow-soft transition hover:border-teal-brand/40 hover:shadow-lift", me.doctorId === d.id ? "border-teal-brand/50" : "border-line")}
                          >
                            <Avatar name={d.name} initials={d.initials} hue={d.hue} size={48} />
                            <div className="flex-1">
                              <p className="font-semibold">{d.name}{d.id === "priya" && <span className="ml-2 rounded-full bg-teal-mist px-2 py-0.5 text-xs text-teal-brand">Demo story</span>}</p>
                              <p className="text-sm text-muted">{d.title} · {d.town}</p>
                            </div>
                            <ArrowRight className="size-5 text-muted" />
                          </button>
                        ))
                      : hospitals.map((h) => (
                          <button
                            key={h.id}
                            onClick={() => {
                              setMe({ hospitalId: h.id });
                              router.push("/hospital");
                            }}
                            className={cn("flex w-full cursor-pointer items-center gap-4 rounded-2xl border bg-white p-4 text-left shadow-soft transition hover:border-teal-brand/40 hover:shadow-lift", me.hospitalId === h.id ? "border-teal-brand/50" : "border-line")}
                          >
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-teal-mist text-teal-brand"><Building2 className="size-6" /></span>
                            <div className="flex-1">
                              <p className="font-semibold">{h.name}{h.id === "bourke" && <span className="ml-2 rounded-full bg-teal-mist px-2 py-0.5 text-xs text-teal-brand">Demo story</span>}</p>
                              <p className="text-sm text-muted">{h.type} · {h.beds} beds · {h.district}</p>
                            </div>
                            <ArrowRight className="size-5 text-muted" />
                          </button>
                        )))}
                </div>
                <div className="mt-8">
                  <Button variant="soft" onClick={() => router.push(role === "doctor" ? "/doctor/onboarding?new=1" : "/hospital/profile?new=1")}>
                    {role === "doctor" ? "Create a new doctor profile" : "Set up a new hospital"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
