"use client";

import { BookOpen, Check, FileUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Card, Crest, Progress, Switch, cn } from "@/components/ui";
import { toast } from "@/components/Toaster";
import { DOC_TYPES, SPECIALTIES } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { DocCategory } from "@/lib/types";

const input = "mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 font-medium outline-none focus:border-teal-brand focus:ring-4 focus:ring-teal-brand/10";

export default function HospitalProfile() {
  const { me, hospitals, updateHospital } = useStore();
  const h = hospitals.find((x) => x.id === me.hospitalId)!;
  const up = (patch: Partial<typeof h>) => updateHospital(h.id, patch);
  const [newP, setNewP] = useState({ title: "", text: "", mustRead: false });

  const required = [
    { label: "Basics", done: !!(h.name && h.town && h.beds && h.services.length) },
    { label: "Document requirements", done: h.requiredDocs.length > 0 },
    { label: "Protocols", done: h.protocols.length > 0 },
  ];
  const optional = [
    { label: "First-day guide", done: h.firstDay.length > 3 },
    { label: "Contacts", done: h.contacts.length > 0 },
    { label: "Training modules", done: h.training.length > 0 },
  ];
  const cats = [...new Set(DOC_TYPES.map((t) => t.category))] as DocCategory[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tightest lg:hidden">Hospital profile</h1>
        <p className="text-muted lg:hidden">What doctors see before they arrive. Changes save as you type.</p>
      </div>

      <Card className="hero-glass flex flex-wrap items-center gap-5 p-6">
        <Crest name={h.name} short={h.short} hue={h.hue} size={84} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold tracking-[0.18em] text-teal-brand uppercase">NSW Health · {h.district} Local Health District</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tightest">{h.name}</h2>
          <p className="mt-1 text-muted">{h.motto} · {h.type} · {h.emergencyLevel} · {h.beds} beds</p>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="mb-2 flex justify-between text-sm font-semibold"><span>Required</span><span className="text-teal-brand">{required.filter((r) => r.done).length} of {required.length}</span></div>
          <Progress value={required.filter((r) => r.done).length} max={required.length} />
          <div className="mt-3 flex flex-wrap gap-2">{required.map((r) => <Chip key={r.label} {...r} />)}</div>
        </Card>
        <Card className="p-5">
          <div className="mb-2 flex justify-between text-sm font-semibold text-muted"><span>Optional</span><span>{optional.filter((r) => r.done).length} of {optional.length}</span></div>
          <Progress value={optional.filter((r) => r.done).length} max={optional.length} tone="slate" />
          <div className="mt-3 flex flex-wrap gap-2">{optional.map((r) => <Chip key={r.label} {...r} />)}</div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold tracking-tight">Basics</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block"><span className="text-xs font-semibold text-muted">Hospital name</span><input value={h.name} onChange={(e) => up({ name: e.target.value })} className={input} /></label>
          <label className="block"><span className="text-xs font-semibold text-muted">Town</span><input value={h.town} onChange={(e) => up({ town: e.target.value })} className={input} /></label>
          <label className="block"><span className="text-xs font-semibold text-muted">Health district or group</span><input value={h.district} onChange={(e) => up({ district: e.target.value })} className={input} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="text-xs font-semibold text-muted">Type</span><input value={h.type} onChange={(e) => up({ type: e.target.value })} className={input} /></label>
            <label className="block"><span className="text-xs font-semibold text-muted">Beds</span><input type="number" value={h.beds} onChange={(e) => up({ beds: Number(e.target.value) })} className={input} /></label>
          </div>
          <label className="block"><span className="text-xs font-semibold text-muted">Emergency care level</span><input value={h.emergencyLevel} onChange={(e) => up({ emergencyLevel: e.target.value })} className={input} /></label>
          <label className="block"><span className="text-xs font-semibold text-muted">Retrieval service</span><input value={h.retrieval} onChange={(e) => up({ retrieval: e.target.value })} className={input} /></label>
        </div>
        <p className="mt-5 text-xs font-semibold text-muted">Services and specialties on site</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => {
            const on = h.services.includes(s);
            return (
              <button key={s} onClick={() => up({ services: on ? h.services.filter((x) => x !== s) : [...h.services, s] })} className={cn("inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ring-1 transition", on ? "bg-teal-brand text-white ring-teal-brand" : "bg-white ring-line hover:ring-teal-brand/40")}>
                {on && <Check className="size-3.5" strokeWidth={3} />} {s}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold tracking-tight">What every doctor needs to give you</h2>
        <p className="text-sm text-muted">Satchel ticks these off from each doctor&rsquo;s profile automatically. {h.requiredDocs.length} selected.</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {cats.map((c) => (
            <div key={c}>
              <p className="mb-2 text-xs font-semibold text-muted">{c}</p>
              <div className="space-y-1.5">
                {DOC_TYPES.filter((t) => t.category === c).map((t) => {
                  const on = h.requiredDocs.includes(t.id);
                  return (
                    <label key={t.id} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50">
                      <input type="checkbox" checked={on} onChange={() => up({ requiredDocs: on ? h.requiredDocs.filter((x) => x !== t.id) : [...h.requiredDocs, t.id] })} className="size-4 accent-teal-700" />
                      <span className="text-sm font-medium">{t.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold tracking-tight">Protocols</h2>
        <p className="text-sm text-muted">Doctors can search these from their phone. Mark the ones every new doctor must read.</p>
        <div className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {h.protocols.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3">
              <BookOpen className="size-4 text-teal-brand" />
              <span className="flex-1 text-sm font-semibold">{p.title}</span>
              <span className="text-xs text-muted">Must read</span>
              <Switch checked={p.mustRead} onChange={(v) => up({ protocols: h.protocols.map((x) => (x.id === p.id ? { ...x, mustRead: v } : x)) })} label={`${p.title} must read`} />
              <button onClick={() => up({ protocols: h.protocols.filter((x) => x.id !== p.id) })} aria-label={`Remove ${p.title}`} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <input value={newP.title} onChange={(e) => setNewP({ ...newP, title: e.target.value })} placeholder="Protocol title" className={input + " mt-0"} />
            <textarea value={newP.text} onChange={(e) => setNewP({ ...newP, text: e.target.value })} rows={3} placeholder="Paste the protocol text, or upload the PDF" className="w-full rounded-xl border border-line bg-white p-3 font-medium outline-none focus:border-teal-brand" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold ring-1 ring-line hover:bg-slate-100">
              <FileUp className="size-4" /> Upload PDF
              <input type="file" accept="application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setNewP({ ...newP, title: f.name.replace(/\.pdf$/i, ""), text: newP.text || "Uploaded PDF. Text is indexed for search." }); toast("PDF added. Give it a title and save"); } }} />
            </label>
            <Button
              disabled={!newP.title || !newP.text}
              onClick={() => {
                up({ protocols: [...h.protocols, { id: `p-${Date.now()}`, title: `${h.town}: ${newP.title}`, mustRead: newP.mustRead, pages: newP.text.split(/\n\s*\n/).map((t, i) => ({ page: i + 1, text: t.trim() })) }] });
                setNewP({ title: "", text: "", mustRead: false });
                toast("Protocol added and searchable");
              }}
            >
              <Plus className="size-4" /> Add protocol
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold tracking-tight">First-day guide <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-muted">Optional</span></h2>
        <p className="text-sm text-muted">The practical things locums always ask about.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {h.firstDay.map((f, i) => (
            <label key={f.label} className="block">
              <span className="text-xs font-semibold text-muted">{f.label}</span>
              <input value={f.value} onChange={(e) => up({ firstDay: h.firstDay.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} className={input} />
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Chip({ label, done }: { label: string; done: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", done ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500")}>
      {done && <Check className="size-3" strokeWidth={3} />} {label}
    </span>
  );
}
