import { FileText, UserRound } from "lucide-react";
import { Sheet } from "@/components/Sheet";
import { docType } from "@/lib/data";
import { fmtDate } from "@/lib/logic";
import type { Doctor, DoctorDocument } from "@/lib/types";

export type Source = {
  doc?: DoctorDocument;
  label: string;
  value: string;
};

function SourceExcerpt({ source, doctor }: { source: Source; doctor: Doctor }) {
  const { doc, label, value } = source;
  const Icon = doc ? FileText : UserRound;
  const displayValue = label === "Policy expiry date"
    ? fmtDate(value, { day: "numeric", month: "long", year: "numeric" })
    : value;
  const otherFields = Object.entries(doc?.fields ?? {})
    .filter(([name, detail]) => name !== label && detail?.trim());

  return (
    <div className="pt-2 [overflow-wrap:anywhere]">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white text-night shadow-sm">
        <header className="flex items-start gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-violet-ink" />
          <div>
            <h3 className="text-sm font-bold">{doc ? docType(doc.typeId).name : "Doctor profile"}</h3>
            {doc && <p className="mt-0.5 text-sm text-slate-600">{doctor.name}</p>}
            {doc?.fileName && <p className="text-xs text-slate-600">{doc.fileName}</p>}
          </div>
        </header>
        <dl className="space-y-3 p-4">
          <div className="rounded-lg border-l-4 border-amber-400 bg-amber-50 px-3 py-2.5">
            <dt className="text-xs font-semibold text-amber-900">{label}</dt>
            <dd className="mt-0.5 text-base font-bold">
              <mark className="bg-amber-200 text-night">{displayValue}</mark>
            </dd>
          </div>
          {otherFields.map(([name, detail]) => (
            <div key={name} className="px-1">
              <dt className="text-xs text-slate-600">{name}</dt>
              <dd className="text-sm font-semibold">{detail}</dd>
            </div>
          ))}
        </dl>
      </article>
      {doc && <p className="mt-3 text-xs text-muted">This excerpt is reconstructed from the document fields saved in Satchel.</p>}
    </div>
  );
}

export function FormSource({ source, doctor, onClose }: {
  source: Source | null;
  doctor: Doctor;
  onClose: () => void;
}) {
  return (
    <Sheet open={!!source} title="Answer source" onClose={onClose}>
      {source && <SourceExcerpt source={source} doctor={doctor} />}
    </Sheet>
  );
}
