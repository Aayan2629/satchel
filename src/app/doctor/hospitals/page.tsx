"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Clock, ExternalLink, MapPin, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { PIN_STYLE, type HospitalPin, type PinKind } from "@/components/hospitalPins";
import { Button, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { fmtDate, km } from "@/lib/logic";
import { useStore } from "@/lib/store";

const HospitalMap = dynamic(() => import("@/components/HospitalMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

export default function HospitalsPage() {
  const router = useRouter();
  const { me, doctors, hospitals, checklists, shifts, requests, joinHospital } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const [selected, setSelected] = useState<string | null>(null);

  const mapPanel = useRef<HTMLDivElement>(null);

  function pickFromDirectory(id: string) {
    setSelected(id);
    const panel = mapPanel.current;
    if (panel && panel.getBoundingClientRect().bottom < 180) {
      panel.scrollIntoView({ block: "center" });
    }
  }

  const joined = useCallback((hid: string) => doctor.workedAt.includes(hid) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === hid), [doctor, checklists]);
  const pins = useMemo<HospitalPin[]>(
    () =>
      hospitals.map((h) => {
        const asks = requests.filter((r) => r.doctorId === doctor.id && r.status === "pending").map((r) => shifts.find((x) => x.id === r.shiftId)).filter((x) => x?.hospitalId === h.id);
        const c = checklists.find((x) => x.doctorId === doctor.id && x.hospitalId === h.id);
        const approved = c?.approved || (!c && doctor.workedAt.includes(h.id));
        const kind: PinKind = asks.some((x) => x?.urgent) ? "urgent" : asks.length ? "request" : approved ? "approved" : c ? "joined" : "join";
        return { id: h.id, name: h.name, lat: h.lat, lng: h.lng, kind, requests: asks.length, main: /referral/i.test(h.type) };
      }),
    [hospitals, requests, shifts, checklists, doctor],
  );
  const home = useMemo(() => ({ lat: doctor.lat, lng: doctor.lng, initials: doctor.initials, photo: doctor.photo }), [doctor.lat, doctor.lng, doctor.initials, doctor.photo]);
  const onSelect = useCallback((id: string) => setSelected(id), []);

  const status = (hid: string) => {
    const c = checklists.find((x) => x.doctorId === doctor.id && x.hospitalId === hid);
    if (c?.approved || (!c && doctor.workedAt.includes(hid))) return { label: "Approved", cls: "bg-ok-fill text-ok", Icon: Check };
    if (c?.submitted) return { label: "Waiting for approval", cls: "bg-warn-fill text-warn", Icon: Clock };
    return { label: "Checklist to finish", cls: "bg-lavender-mist text-violet-ink", Icon: Clock };
  };

  const h = hospitals.find((x) => x.id === selected);
  const isMine = h ? joined(h.id) : false;
  const s = h && isMine ? status(h.id) : null;
  const open = h ? shifts.filter((x) => x.hospitalId === h.id && x.status === "open") : [];
  const byDistance = [...hospitals].sort((a, b) => km(doctor, a) - km(doctor, b));
  const gmaps = h ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${h.town} NSW`)}` : "#";

  return (
    <div className="space-y-5">
      <h1 className="px-1 text-[30px] font-bold tracking-tightest">Hospitals</h1>
      
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(15rem,1fr)]">
        <div ref={mapPanel} className="relative isolate h-[clamp(350px,55dvh,620px)] min-w-0 overflow-hidden rounded-3xl border border-line bg-white shadow-sm lg:h-[clamp(480px,67dvh,720px)]">
          <HospitalMap pins={pins} me={home} selected={selected} onSelect={onSelect} />

          <div className="pointer-events-none absolute top-3 left-3 z-[500] flex max-w-[calc(100%-24px)] flex-wrap gap-1 text-[10.5px] font-bold">
            <span className="flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 shadow"><span className="size-2.5 rounded-full bg-violet ring-2 ring-violet/30" /> You</span>
            {(["approved", "join", "request", "urgent"] as PinKind[]).map((k) => (
              <span key={k} className="flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 shadow">
                <span className="size-2.5 rounded-full" style={{ background: PIN_STYLE[k].fill, boxShadow: `inset 0 0 0 2px ${PIN_STYLE[k].stroke}` }} /> {PIN_STYLE[k].label}
              </span>
            ))}
          </div>

          <AnimatePresence>
            {h && (
              <motion.div
                key={h.id}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-x-3 bottom-4 z-[500] sm:right-auto sm:w-[min(380px,90%)] rounded-[22px] bg-white p-4 shadow-[0_20px_40px_-16px_rgba(27,22,38,.5)]"
              >
                <button onClick={() => setSelected(null)} aria-label="Close" className="absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-night">
                  <X className="size-4" />
                </button>
                <p className="pr-9 text-[17px] leading-tight font-bold">{h.name}</p>
                <p className="mt-1 flex items-center gap-1 text-[12.5px] text-muted">
                  <MapPin className="size-3" /> {km(doctor, h)} km · {h.type}
                </p>
                {open.length > 0 && (
                  <p className="mt-1 text-[12.5px] font-semibold text-violet-ink">
                    {open.length} open {open.length === 1 ? "shift" : "shifts"} · next {fmtDate(open.map((x) => x.date).sort()[0], { weekday: "short", day: "numeric", month: "short" })}
                  </p>
                )}
                {s && (
                  <span className={cn("mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", s.cls)}>
                    <s.Icon className="size-3" /> {s.label}
                  </span>
                )}
                <div className="mt-3 flex gap-2">
                  <a href={gmaps} target="_blank" rel="noreferrer" className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-[13.5px] font-semibold text-night">
                    <ExternalLink className="size-4" /> Google Maps
                  </a>
                  {isMine ? (
                    <Link href={`/doctor/hospitals/${h.id}`} className="btn-grad flex h-11 flex-[1.4] items-center justify-center gap-1 rounded-2xl text-[14px] font-bold">
                      Open <ChevronRight className="size-4" />
                    </Link>
                  ) : (
                    <Button
                      className="h-11 flex-[1.4]"
                      onClick={() => {
                        joinHospital(doctor.id, h.id);
                        toast(`Joined ${h.short}. Your checklist is ready`);
                        router.push(`/doctor/hospitals/${h.id}`);
                      }}
                    >
                      Join
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <section className="lg min-w-0 overflow-hidden">
          <h2 className="border-b border-line px-4 py-4 text-base font-bold">Nearby hospitals</h2>
          <ul className="divide-y divide-line">
            {byDistance.map((x) => (
              <li key={x.id}>
                <button aria-pressed={selected === x.id} onClick={() => pickFromDirectory(x.id)} className={cn("lg-row flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left", selected === x.id && "bg-lavender-mist/70")}>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-semibold">{x.name}</p>
                    <p className="text-[12.5px] text-muted">{km(doctor, x)} km</p>
                  </div>
                  {joined(x.id) ? (
                    <span className="flex items-center gap-1 text-[12px] font-bold text-ok"><Check className="size-4" /> Joined</span>
                  ) : (
                    <span className="text-[12px] font-bold text-violet-ink">Join</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

    </div>
  );
}
