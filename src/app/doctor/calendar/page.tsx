"use client";

import { motion } from "framer-motion";
import { Clock, Eye } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { Button, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { dayKey } from "@/lib/data";
import { fmtDate } from "@/lib/logic";
import { useStore } from "@/lib/store";

export default function CalendarPage() {
  const { me, doctors, shifts, hospitals, toggleDay, setDay } = useStore();
  const doctor = doctors.find((d) => d.id === me.doctorId)!;
  const [mode, setMode] = useState<"free" | "hours">("free");
  const [edit, setEdit] = useState<string | null>(null);
  const [from, setFrom] = useState("08:00");
  const [to, setTo] = useState("12:00");

  const start = new Date();
  start.setHours(12, 0, 0, 0);
  const offset = (start.getDay() + 6) % 7; // monday first
  start.setDate(start.getDate() - offset);
  const days = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const todayKey = dayKey(new Date());
  const booked = shifts.filter((s) => s.doctorId === doctor.id);
  const freeCount = Object.values(doctor.availability).filter((v) => v === "free").length;

  return (
    <div className="min-w-0">
      <h1 className="px-1 text-[30px] font-bold tracking-tightest">Calendar</h1>
      <p className="px-1 text-sm text-muted">Tap the days you&rsquo;re free. Hospitals only see free or busy, never why.</p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(15rem,1fr)]">
        <div className="min-w-0">
          <div className="flex rounded-full bg-slate-200/70 p-1 text-sm font-semibold">
            {(
              [
                ["free", "Free days"],
                ["hours", "Busy hours"],
              ] as const
            ).map(([k, l]) => (
              <button key={k} onClick={() => setMode(k)} className={cn("relative flex-1 cursor-pointer rounded-full py-2 transition-colors", mode === k ? "text-night" : "text-muted")}>
                {mode === k && <motion.span layoutId="cal-seg" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>

          <div className="lg mt-3 p-3 sm:p-5">
            <h2 className="mb-4 px-1 text-base font-bold">{days[0].toLocaleDateString("en-AU", { day: "numeric", month: "short" })} – {days[days.length - 1].toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</h2>
            <div className="grid grid-cols-7 pb-2 text-center text-[11px] font-semibold text-muted">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const k = dayKey(d);
                const past = k < todayKey;
                const state = doctor.availability[k];
                const shift = booked.find((s) => s.date === k);
                const hours = doctor.busyHours[k];
                return (
                  <motion.button
                    key={k}
                    whileTap={{ scale: 0.9 }}
                    disabled={past}
                    onClick={() => {
                      if (mode === "free") toggleDay(doctor.id, k);
                      else setEdit(k);
                    }}
                    aria-label={`${fmtDate(k, { weekday: "long", day: "numeric", month: "long" })}: ${shift ? "booked shift" : state ?? "not set"}`}
                    className={cn(
                      "relative flex aspect-square max-h-16 cursor-pointer flex-col items-center justify-center rounded-2xl text-[15px] font-semibold transition-colors",
                      past && "cursor-default text-slate-300",
                      !past && !state && "bg-white text-night ring-1 ring-line hover:ring-violet/40",
                      state === "free" && "bg-ok text-white",
                      state === "busy" && !shift && "bg-slate-200 text-slate-500",
                      shift && "bg-violet text-white",
                      k === todayKey && "outline-2 outline-offset-2 outline-night",
                    )}
                  >
                    {d.getDate()}
                    {shift && <span className="text-[8px] leading-none font-bold tracking-wide uppercase">Shift</span>}
                    {!shift && hours && <Clock className="size-2.5" />}
                  </motion.button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 px-1 text-[11px] font-semibold text-muted">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-ok" /> Free</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-slate-200" /> Busy</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-violet" /> Booked shift</span>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="lg flex items-center gap-3 p-4">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-lavender-mist text-violet-ink"><Eye className="size-5" /></span>
            <p className="text-sm"><span className="font-semibold">{freeCount} free days</span> showing to hospitals{doctor.available ? "" : ". You're hidden right now, switch on Available on your profile"}.</p>
          </div>

          {booked.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">Booked shifts</p>
              {booked.map((s) => (
                <div key={s.id} className="lg flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold">{hospitals.find((h) => h.id === s.hospitalId)?.name}</p>
                    <p className="text-sm text-muted">{fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · {s.start} to {s.end}</p>
                  </div>
                  <span className="rounded-full bg-lavender-mist px-2.5 py-1 text-xs font-bold text-violet-ink">${s.rate}/h</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit ? fmtDate(edit, { weekday: "long", day: "numeric", month: "long" }) : ""}>
        {edit && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Block out the hours you&rsquo;re busy. Hospitals see the rest of the day as free.</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-muted">Busy from</span>
                <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-medium" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-muted">Until</span>
                <input type="time" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-medium" />
              </label>
            </div>
            <Button
              className="w-full"
              onClick={() => {
                setDay(doctor.id, edit, "free", `${from}-${to}`);
                toast(`Busy ${from} to ${to}, free the rest of the day`);
                setEdit(null);
              }}
            >
              Save hours
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="soft" onClick={() => { setDay(doctor.id, edit, "busy"); setEdit(null); }}>Busy all day</Button>
              <Button variant="ghost" onClick={() => { setDay(doctor.id, edit, null); setEdit(null); }}>Clear day</Button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
