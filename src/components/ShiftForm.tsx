"use client";

import { useState } from "react";
import { addDays, SPECIALTIES } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Sheet } from "./Sheet";
import { Button, Switch } from "./ui";
import { toast } from "./Toaster";

export function ShiftForm({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (id: string) => void }) {
  const { me, createShift } = useStore();
  const [specialty, setSpecialty] = useState("Emergency");
  const [date, setDate] = useState(addDays(7));
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("20:00");
  const [rate, setRate] = useState(200);
  const [reason, setReason] = useState("");
  const [urgent, setUrgent] = useState(false);
  const input = "mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 font-medium outline-none focus:border-teal-brand focus:ring-4 focus:ring-teal-brand/10";
  return (
    <Sheet open={open} onClose={onClose} variant="dialog" title="New shift">
      <div className="space-y-3">
        <label className="block">
          <span className="text-xs font-semibold text-muted">Specialty needed</span>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className={input}>
            {SPECIALTIES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-3 block sm:col-span-1">
            <span className="text-xs font-semibold text-muted">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">Start</span>
            <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={input} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">End</span>
            <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={input} />
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-semibold text-muted">Rate ($ per hour)</span>
          <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className={input} />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted">Reason (doctors see this)</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="e.g. Weekend ED cover, our usual doctor is on leave" className="mt-1 w-full rounded-xl border border-line p-3 font-medium outline-none focus:border-teal-brand" />
        </label>
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
          <div>
            <p className="text-sm font-semibold">Urgent</p>
            <p className="text-xs text-muted">Send to your top three at once. First to accept gets it.</p>
          </div>
          <Switch checked={urgent} onChange={setUrgent} label="Urgent" />
        </div>
        <Button
          className="w-full"
          disabled={!reason.trim()}
          onClick={() => {
            const id = createShift({ hospitalId: me.hospitalId, specialty, date, start, end, rate, reason, urgent });
            toast("Shift created. Now pick your doctors");
            onCreated?.(id);
            onClose();
          }}
        >
          Create shift
        </Button>
      </div>
    </Sheet>
  );
}
