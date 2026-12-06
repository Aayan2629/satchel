"use client";

import { motion } from "framer-motion";
import { ArrowRight, Building2, Monitor, RotateCcw, PanelsTopLeft, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect } from "react";
import { Logo } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { useStore } from "@/lib/store";

export default function StartPage() {
  return (
    <Suspense>
      <Start />
    </Suspense>
  );
}

const DEMO = {
  doctor: { me: { doctorId: "sam" }, href: "/doctor" },
  hospital: { me: { hospitalId: "bourke" }, href: "/hospital" },
} as const;

function Start() {
  const params = useSearchParams();
  const { setMe, reset } = useStore();
  const router = useRouter();

  const enter = useCallback(
    (role: keyof typeof DEMO) => {
      setMe(DEMO[role].me);
      router.push(DEMO[role].href);
    },
    [setMe, router],
  );

  const as = params.get("as");
  useEffect(() => {
    if (as === "doctor" || as === "hospital") enter(as);
  }, [as, enter]);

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
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-center text-4xl font-bold tracking-tightest sm:text-5xl">Are you a doctor or a hospital?</h1>
            <p className="mt-3 text-center text-muted">Pick one to sign in. You can open the other side in a second tab and watch them talk to each other.</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                { id: "doctor" as const, title: "I'm a doctor", sub: "Dr Sam Donegan", Icon: Stethoscope, Device: PanelsTopLeft, device: "Doctor workspace" },
                { id: "hospital" as const, title: "I'm a hospital", sub: "Bourke District Hospital", Icon: Building2, Device: Monitor, device: "Desktop dashboard" },
              ].map((o) => (
                <motion.button
                  key={o.id}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => enter(o.id)}
                  className="group cursor-pointer rounded-[28px] border border-line bg-white p-7 text-left shadow-soft transition-shadow hover:shadow-lift"
                >
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-lavender-mist text-violet-ink transition-colors group-hover:bg-violet group-hover:text-white">
                    <o.Icon className="size-7" />
                  </span>
                  <p className="mt-6 text-2xl font-bold tracking-tight">{o.title}</p>
                  <p className="mt-1 text-muted">{o.sub}</p>
                  <p className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-ink">
                    <o.Device className="size-4" /> {o.device} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
