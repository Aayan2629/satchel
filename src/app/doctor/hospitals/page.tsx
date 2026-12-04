"use client";

import { Building2, Check, ChevronRight, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, SectionTitle, cn } from "@/components/ui";
import { km } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function HospitalsPage() {
  const router = useRouter();
  const { me, doctors, hospitals, checklists, joinHospital } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const mine = hospitals.filter((h) => doctor.workedAt.includes(h.id) || checklists.some((c) => c.doctorId === doctor.id && c.hospitalId === h.id));
  const others = hospitals.filter((h) => !mine.includes(h)).sort((a, b) => km(doctor, a) - km(doctor, b));

  const status = (hid: string) => {
    const c = checklists.find((x) => x.doctorId === doctor.id && x.hospitalId === hid);
    if (c?.approved || (!c && doctor.workedAt.includes(hid))) return { label: "Approved", cls: "bg-emerald-50 text-emerald-700", Icon: Check };
    if (c?.submitted) return { label: "Waiting for approval", cls: "bg-amber-50 text-amber-700", Icon: Clock };
    return { label: "Checklist to finish", cls: "bg-teal-mist text-teal-brand", Icon: Clock };
  };

  return (
    <div className="px-4 pt-12 lg:pt-14">
      <h1 className="px-1 text-[30px] font-bold tracking-tightest">Hospitals</h1>
      <p className="px-1 text-sm text-muted">Checklists, local protocols and your first-day guide.</p>

      <div className="mt-5">
        <SectionTitle>Your hospitals</SectionTitle>
        <div className="space-y-2.5">
          {mine.map((h) => {
            const s = status(h.id);
            return (
              <Link key={h.id} href={`/doctor/hospitals/${h.id}`} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft transition hover:shadow-lift">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-bright to-teal-brand text-white"><Building2 className="size-6" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{h.name}</p>
                  <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", s.cls)}><s.Icon className="size-3" /> {s.label}</span>
                </div>
                <ChevronRight className="size-5 text-slate-300" />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-7">
        <SectionTitle>Explore</SectionTitle>
        <div className="space-y-2.5">
          {others.map((h) => (
            <div key={h.id} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><Building2 className="size-6" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{h.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted"><MapPin className="size-3" /> {km(doctor, h)} km · {h.type}</p>
              </div>
              <Button size="sm" variant="soft" onClick={() => { joinHospital(doctor.id, h.id); router.push(`/doctor/hospitals/${h.id}`); }}>Join</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
