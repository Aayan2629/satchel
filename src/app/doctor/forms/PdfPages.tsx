"use client";

import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { widgets } from "./pdf";

const control = "flex size-10 items-center justify-center rounded-full text-night hover:bg-violet/10 disabled:opacity-30";

export function PdfPages({ values, animate = false }: {
  values: Record<string, string>;
  animate?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const fields = Object.entries(widgets).filter(([key, rect]) =>
    rect.page === page && page !== 3 && values[key]?.trim(),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-night/10 bg-slate-100">
      <div className="flex items-center justify-between bg-white px-1">
        <div className="flex items-center">
          <button type="button" className={control} aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft size={18} />
          </button>
          <span className="text-xs font-bold tabular-nums" aria-live="polite">Page {page} of 3</span>
          <button type="button" className={control} aria-label="Next page" disabled={page === 3} onClick={() => setPage(page + 1)}>
            <ChevronRight size={18} />
          </button>
        </div>
        <button type="button" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-violet-ink hover:bg-violet/10" onClick={() => setZoomed(!zoomed)}>
          {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
          {zoomed ? "Fit page" : "Zoom in"}
        </button>
      </div>
      {page === 3 && <p className="pt-2 text-center text-xs font-semibold text-muted">Hospital use only</p>}
      <div className="p-2">
        <div
          key={page}
          className="mx-auto aspect-[595.2/841.92] w-full max-w-[min(100%,440px)] lg:max-w-[min(100%,calc((100dvh-8rem)*0.707))] overflow-auto bg-white shadow-sm"
          tabIndex={zoomed ? 0 : undefined}
          role="region"
          aria-label={`Form preview, page ${page}`}
        >
          <svg viewBox="0 0 595.2 841.92" className="block max-w-none" style={{ width: zoomed ? "320%" : "100%" }}>
            <image href={`/forms/sydney-${page}.webp`} width="595.2" height="841.92" preserveAspectRatio="none" />
            {fields.map(([key, { x, y, width, height }], index) => {
              const answer = values[key].trim();
              const fontSize = Math.min(12, height * 0.65);
              return (
                <svg
                  key={key} x={x} y={y} width={width} height={height} overflow="hidden"
                  className={animate ? "motion-safe:animate-[form-reveal_350ms_ease-out_both]" : undefined}
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <title>{key} — {answer}</title>
                  <rect width={width} height={height} rx="2" fill="#76e3cc" fillOpacity=".4" />
                  <text
                    x={2} y={height / 2} dominantBaseline="central" fill="#103d39"
                    fontFamily="Arial, sans-serif" fontWeight="600" fontSize={fontSize}
                    textLength={answer.length * fontSize * 0.65 > width - 4 ? width - 4 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {answer}
                  </text>
                </svg>
              );
            })}
          </svg>
        </div>
      </div>
      <style>{`@keyframes form-reveal { from { opacity: 0 } to { opacity: 1 } }`}</style>
    </div>
  );
}
