"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Check, Clock, Inbox, MapPin, X, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Crest, Empty, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { checklistItems, daysUntil, fmtDate, km } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function ShiftsPage() {
  const router = useRouter();
  const { me, doctors, requests, shifts, hospitals, documents, respond, checklists } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const mine = requests.filter((r) => r.doctorId === doctor.id);
  const pending = mine.filter((r) => r.status === "pending");
  const past = mine.filter((r) => r.status !== "pending");

  return (
    <div className="px-4 pt-12 lg:pt-14">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-[30px] font-bold tracking-tightest">Shifts</h1>
        <Link href="/doctor/calendar" className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-violet-ink shadow-[0_6px_18px_-8px_rgba(27,22,38,.3)]"><CalendarDays className="size-4" /> My calendar</Link>
      </div>

      {pending.length === 0 && (
        <div className="lg mt-6">
          <Empty icon={<Inbox className="size-6" />} title="No requests right now" text={doctor.available ? "You're visible to hospitals. Requests will land here." : "Switch on Available on your profile so hospitals can find you."} />
        </div>
      )}

      <div className="mt-5 space-y-4">
        <AnimatePresence>
          {pending.map((r) => {
            const s = shifts.find((x) => x.id === r.shiftId)!;
            const h = hospitals.find((x) => x.id === s.hospitalId)!;
            const issues = checklistItems(documents, doctor.id, h, s.date).filter((i) => i.state === "expires-before-shift" || i.state === "expired" || i.state === "missing");
            return (
              <motion.div key={r.id} layout initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }} className="lg overflow-hidden">
                <div className="border-b border-line bg-gradient-to-br from-lavender-mist to-peach/70 p-5 text-night">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted">{fmtDate(r.createdAt.slice(0, 10))} · new request</span>
                    {s.urgent && <span className="inline-flex items-center gap-1 rounded-full bg-night px-2.5 py-1 text-[11px] font-bold text-white"><Zap className="size-3" /> Urgent</span>}
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <Crest name={h.name} short={h.short} hue={h.hue} size={48} />
                    <div className="min-w-0">
                      <p className="text-xl leading-tight font-bold tracking-tight">{h.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" /> {h.town} · {km(doctor, h)} km from you</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-slate-50 p-2.5"><CalendarDays className="mx-auto size-4 text-violet-ink" /><p className="mt-1 text-[13px] font-bold">{fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })}</p></div>
                    <div className="rounded-2xl bg-slate-50 p-2.5"><Clock className="mx-auto size-4 text-violet-ink" /><p className="mt-1 text-[13px] font-bold">{s.start} to {s.end}</p></div>
                    <div className="rounded-2xl bg-slate-50 p-2.5"><span className="block text-sm font-bold text-violet-ink">$</span><p className="text-[13px] font-bold">{s.rate}/hour</p></div>
                  </div>
                  <p className="text-[15px] leading-snug"><span className="font-semibold">{s.specialty}.</span> {s.reason}</p>
                  <div className="flex gap-2 pt-1">
                    <Button variant="ghost" className="flex-1 bg-slate-100" onClick={() => { respond(r.id, false); toast("Declined. The hospital will ask someone else", "info"); }}>
                      <X className="size-4" /> Decline
                    </Button>
                    {issues.length > 0 ? (
                      <Button className="flex-[1.6]" onClick={() => router.push(`/doctor/documents/${issues[0].type.id}?return=/doctor/shifts`)}>
                        Renew {issues[0].type.short}
                      </Button>
                    ) : (
                      <Button
                        className="flex-[1.6]"
                        onClick={() => {
                          respond(r.id, true);
                          toast(`Shift accepted. ${h.short} will email you the details`);
                          router.push(`/doctor/hospitals/${h.id}`);
                        }}
                      >
                        <Check className="size-4" /> Accept shift
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {past.length > 0 && (
        <div className="mt-6 space-y-2">
          <p className="px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">Earlier</p>
          {past.map((r) => {
            const s = shifts.find((x) => x.id === r.shiftId)!;
            const h = hospitals.find((x) => x.id === s.hospitalId)!;
            const chk = checklists.find((c) => c.doctorId === doctor.id && c.hospitalId === h.id);
            return (
              <Link key={r.id} href={r.status === "accepted" ? `/doctor/hospitals/${h.id}` : "#"} className="lg flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{h.name}</p>
                  <p className="text-sm text-muted">{s.specialty} · {fmtDate(s.date)} {daysUntil(s.date) >= 0 ? `(in ${daysUntil(s.date)} days)` : ""}</p>
                </div>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold capitalize", r.status === "accepted" ? "bg-ok-fill text-ok" : "bg-slate-100 text-slate-500")}>
                  {r.status === "accepted" ? (chk?.approved ? "Approved" : "Accepted") : r.status === "filled" ? "Filled by someone else" : "Declined"}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
