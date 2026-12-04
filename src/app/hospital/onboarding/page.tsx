"use client";

import { IssuerTile } from "@/components/IssuerTile";
import { motion } from "framer-motion";
import { BookOpen, Check, CircleAlert, ClipboardCheck, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { Avatar, Button, Card, Empty, StatusBadge, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { checklistItems, fmtDate } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Checklist, Doctor } from "@/lib/types";

type Status = "Ready" | "Flagged" | "Missing items" | "In progress" | "Approved";

export default function OnboardingPage() {
  const { me, hospitals, doctors, documents, checklists, shifts, approveChecklist } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<Status | "All">("All");

  const rows = checklists
    .filter((c) => c.hospitalId === h.id)
    .map((c) => {
      const shift = shifts.find((s) => s.id === c.shiftId);
      const items = checklistItems(documents, c.doctorId, h, shift?.date);
      const missing = items.filter((i) => i.state === "missing" || i.state === "expired").length;
      const flagged = items.filter((i) => i.state === "expires-before-shift").length;
      const mustRead = h.protocols.filter((p) => p.mustRead);
      const read = mustRead.filter((p) => c.acknowledged.includes(p.id)).length;
      const status: Status = c.approved ? "Approved" : missing ? "Missing items" : flagged ? "Flagged" : c.submitted ? "Ready" : "In progress";
      return { c, d: doctors.find((x) => x.id === c.doctorId)!, shift, items, missing, flagged, read, mustRead: mustRead.length, status };
    });
  const counts = (s: Status) => rows.filter((r) => r.status === s).length;
  const shown = rows.filter((r) => filter === "All" || r.status === filter);
  const cur = rows.find((r) => r.c.id === open);

  const tone: Record<Status, string> = {
    Ready: "bg-emerald-50 text-emerald-700",
    Flagged: "bg-amber-50 text-amber-700",
    "Missing items": "bg-red-50 text-red-700",
    "In progress": "bg-slate-100 text-slate-600",
    Approved: "bg-teal-brand text-white",
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Onboarding</h1>
        <p className="text-muted lg:hidden">Packs arrive already checked. You only review what&rsquo;s flagged. Your credentialling committee still makes the final call.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(["Ready", "Flagged", "Missing items", "Approved"] as Status[]).map((s) => (
          <button key={s} onClick={() => setFilter(filter === s ? "All" : s)} className={cn("cursor-pointer rounded-card border bg-white p-4 text-left shadow-soft transition", filter === s ? "border-teal-brand ring-4 ring-teal-brand/10" : "border-line")}>
            <p className="text-sm font-semibold text-muted">{s}</p>
            <p className="mt-1 text-3xl font-bold tracking-tightest">{counts(s)}</p>
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {shown.length === 0 ? (
          <Empty icon={<ClipboardCheck className="size-6" />} title="Nothing here yet" text="When a doctor accepts a shift or joins, their checklist shows up here, already filled in." />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50/70 text-xs font-semibold tracking-wide text-muted uppercase">
              <tr>
                <th className="px-5 py-3">Doctor</th>
                <th className="hidden px-3 py-3 md:table-cell">Shift</th>
                <th className="px-3 py-3">Documents</th>
                <th className="hidden px-3 py-3 md:table-cell">Protocols</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <motion.tr layout key={r.c.id} className="border-b border-line last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.d.name} initials={r.d.initials} hue={r.d.hue} photo={r.d.photo} size={38} />
                      <div>
                        <p className="font-semibold">{r.d.name}</p>
                        <p className="text-xs text-muted">{r.d.specialty}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3.5 md:table-cell">{r.shift ? fmtDate(r.shift.date, { weekday: "short", day: "numeric", month: "short" }) : "Joined"}</td>
                  <td className="px-3 py-3.5 font-semibold">{r.items.length - r.missing - r.flagged} of {r.items.length}</td>
                  <td className="hidden px-3 py-3.5 md:table-cell">{r.read} of {r.mustRead} read</td>
                  <td className="px-3 py-3.5"><span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", tone[r.status])}>{r.status}</span></td>
                  <td className="px-5 py-3.5 text-right">
                    <Button size="sm" variant={r.status === "Ready" ? "primary" : "ghost"} className={r.status === "Ready" ? "" : "ring-1 ring-line"} onClick={() => setOpen(r.c.id)}>
                      {r.status === "Approved" ? "View" : "Review"}
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Sheet open={!!cur} onClose={() => setOpen(null)} variant="drawer" title="Onboarding pack">
        {cur && (
          <Pack
            row={cur}
            onApprove={(c) => {
              approveChecklist(c.id);
              toast(`${cur.d.name} approved`);
              setOpen(null);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

function Pack({ row, onApprove }: { row: { c: Checklist; d: Doctor; items: ReturnType<typeof checklistItems>; missing: number; flagged: number; read: number; mustRead: number; status: Status }; onApprove: (c: Checklist) => void }) {
  const { c, d, items } = row;
  const ok = items.filter((i) => i.state === "ok" || i.state === "expiring");
  const bad = items.filter((i) => !(i.state === "ok" || i.state === "expiring"));
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Avatar name={d.name} initials={d.initials} hue={d.hue} photo={d.photo} size={56} />
        <div>
          <p className="text-lg font-bold tracking-tight">{d.name}</p>
          <p className="text-sm text-muted">{d.title}</p>
        </div>
      </div>
      {bad.length > 0 && (
        <div>
          <p className="mb-2 text-[13px] font-semibold tracking-wide text-amber-700 uppercase">Needs your review</p>
          <div className="space-y-2">
            {bad.map((i) => (
              <div key={i.type.id} className="flex items-center justify-between rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">
                <span className="flex items-center gap-2.5 text-sm font-semibold"><IssuerTile typeId={i.type.id} issuer={i.doc?.issuer} size={30} /> {i.type.name}</span>
                <span className="text-xs font-semibold text-amber-800">{i.state === "missing" ? "Missing" : i.state === "expired" ? "Expired" : `Expires ${fmtDate(i.doc!.expiry!)}, before the shift ends`}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">The doctor has been asked to fix these in their app.</p>
        </div>
      )}
      <div>
        <p className="mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">Verified by Satchel ({ok.length})</p>
        <div className="overflow-hidden rounded-2xl border border-line">
          {ok.map((i) => (
            <div key={i.type.id} className="flex items-center justify-between border-b border-line px-4 py-2.5 text-sm last:border-0">
              <span className="flex items-center gap-2.5"><IssuerTile typeId={i.type.id} issuer={i.doc?.issuer} size={28} /> {i.type.name} <Check className="size-3.5 text-emerald-600" strokeWidth={3} /></span>
              {i.state === "expiring" ? <StatusBadge status="expiring" small /> : <span className="text-xs text-muted">{i.doc?.expiry ? `to ${fmtDate(i.doc.expiry, { month: "short", year: "numeric" })}` : "On file"}</span>}
            </div>
          ))}
        </div>
      </div>
      <p className="flex items-center gap-2 text-sm"><BookOpen className="size-4 text-teal-brand" /> {row.read} of {row.mustRead} required protocols read and acknowledged</p>
      <div className="rounded-2xl bg-slate-50 p-4 text-sm">
        <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4 text-teal-brand" /> Human sign-off</p>
        <p className="mt-1 text-muted">Approving here records your review. The credentialling committee still makes the final decision.</p>
      </div>
      {c.approved ? (
        <p className="rounded-2xl bg-emerald-50 p-4 text-center font-semibold text-emerald-700">Approved</p>
      ) : (
        <Button size="lg" className="w-full" disabled={!c.submitted || bad.length > 0} onClick={() => onApprove(c)}>
          <Check className="size-5" /> {!c.submitted ? "Waiting for the doctor to submit" : bad.length ? "Waiting on flagged items" : "Approve"}
        </Button>
      )}
    </div>
  );
}
