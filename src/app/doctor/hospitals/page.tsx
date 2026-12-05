"use client";

import { Check, ChevronRight, Clock, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/Sheet";
import { Button, cn } from "@/components/ui";
import type { MapPin as Pin } from "@/components/DoctorMap";
import { fmtDate, km } from "@/lib/logic";
import { useStore } from "@/lib/store";

const AppleMap = dynamic(() => import("@/components/AppleMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });
const OpenMap = dynamic(() => import("@/components/DoctorMap"), { ssr: false, loading: () => <div className="shimmer h-full w-full" /> });

// the bigger hospitals that small ones send patients to
const isMain = (type: string) => /referral|regional/i.test(type);

export default function HospitalsPage() {
  const router = useRouter();
  const { me, doctors, hospitals, checklists, shifts, joinHospital } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const [selected, setSelected] = useState<string | null>(null);
  const [apple, setApple] = useState(true);

  const sorted = useMemo(() => [...hospitals].sort((a, b) => km(doctor, a) - km(doctor, b)), [hospitals, doctor]);
  const joined = (hid: string) => doctor.workedAt.includes(hid) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === hid);

  const pins: Pin[] = useMemo(
    () => [
      { id: "me", lat: doctor.lat, lng: doctor.lng, label: "You", kind: "doctor", photo: doctor.photo, initials: doctor.initials, hue: doctor.hue },
      ...hospitals.map((h) => ({ id: h.id, lat: h.lat, lng: h.lng, label: h.name, kind: "hospital" as const, minor: !isMain(h.type) })),
    ],
    [hospitals, doctor],
  );

  const pick = (id: string) => id !== "me" && setSelected(id);
  const h = hospitals.find((x) => x.id === selected);
  const open = h ? shifts.filter((s) => s.hospitalId === h.id && s.status === "open") : [];

  return (
    <div className="px-4 pt-12 lg:pt-14">
      <h1 className="px-1 text-[30px] font-bold tracking-tightest">Hospitals</h1>

      <div className="lg mt-4 h-[340px] overflow-hidden p-0">
        {apple ? <AppleMap pins={pins} onSelect={pick} onFail={() => setApple(false)} /> : <OpenMap pins={pins} onSelect={pick} />}
      </div>

      <div className="lg mt-4 divide-y divide-night/[.06] overflow-hidden">
        {sorted.map((x) => (
          <button key={x.id} onClick={() => setSelected(x.id)} className="lg-row flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{x.name}</p>
              <p className="flex items-center gap-1 text-[12.5px] text-muted"><MapPin className="size-3" /> {km(doctor, x)} km{isMain(x.type) ? " · Main hospital" : ""}</p>
            </div>
            {joined(x.id) ? <span className="inline-flex items-center gap-1 rounded-full bg-ok-fill px-2 py-0.5 text-[11px] font-bold text-ok"><Check className="size-3" /> Joined</span> : <ChevronRight className="size-4 text-muted" />}
          </button>
        ))}
      </div>

      <Sheet open={!!h} onClose={() => setSelected(null)} title={h?.name}>
        {h && (
          <div className="space-y-4">
            <p className="flex items-center gap-1 text-[14px] text-muted"><MapPin className="size-4" /> {h.town} · {km(doctor, h)} km{isMain(h.type) ? " · Main hospital" : ""}</p>
            {open.length > 0 && (
              <div className="space-y-2">
                {open.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-2xl bg-lavender-mist px-3 py-2.5 text-[13.5px]">
                    <span className="font-semibold">{s.specialty}</span>
                    <span className="flex items-center gap-1 text-muted"><Clock className="size-3.5" /> {fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })}</span>
                  </div>
                ))}
              </div>
            )}
            {joined(h.id) ? (
              <Link href={`/doctor/hospitals/${h.id}`} className={cn("btn-grad flex h-12 w-full items-center justify-center rounded-full font-semibold")}>Open</Link>
            ) : (
              <Button
                className="h-12 w-full"
                onClick={() => {
                  joinHospital(doctor.id, h.id);
                  router.push(`/doctor/hospitals/${h.id}`);
                }}
              >
                Join
              </Button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
