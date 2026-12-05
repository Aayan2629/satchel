import { NextResponse } from "next/server";
import { docType } from "@/lib/data";
import { mockExtract, mockStructure, redact, type StructuredTicket } from "@/lib/ai-mock";
import { buildHandover, findGaps, type RecordForHandover } from "@/lib/handover";
import type { HandoverGap, Isbar, IsbarSection } from "@/lib/types";

/* Uses Claude when ANTHROPIC_API_KEY is set, otherwise falls back to the offline demo logic */

const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";

async function claude(content: unknown[], system: string, maxTokens = 800) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages: [{ role: "user", content }] }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}`);
  const data = await res.json();
  const text: string = data.content?.find((c: { type: string }) => c.type === "text")?.text ?? "";
  const json = text.match(/\{[\s\S]*\}/);
  if (!json) throw new Error("No JSON in response");
  return JSON.parse(json[0]);
}

export async function POST(req: Request) {
  const body = await req.json();
  const live = Boolean(process.env.ANTHROPIC_API_KEY);

  if (body.action === "extract") {
    const t = docType(body.typeId);
    const fallback = mockExtract(body.typeId, body.doctor);
    if (!live || !body.image) return NextResponse.json({ ...fallback, source: "demo" });
    try {
      const out = await claude(
        [
          { type: "image", source: { type: "base64", media_type: body.mediaType || "image/jpeg", data: body.image } },
          { type: "text", text: `This is a "${t.name}". Extract these fields: ${t.fields.join(", ")}. Also the issuer and the expiry date (yyyy-mm-dd) if there is one. Reply with JSON only: {"fields":{...},"issuer":"","expiry":""}` },
        ],
        "You read credential documents for a doctor credentialling app. Only report what is visible. Use empty strings for anything you cannot read.",
      );
      return NextResponse.json({ fields: { ...fallback.fields, ...out.fields }, issuer: out.issuer || undefined, expiry: out.expiry || fallback.expiry, confidence: 0.9, source: "claude" });
    } catch {
      return NextResponse.json({ ...fallback, source: "demo" });
    }
  }

  if (body.action === "structure") {
    const fallback = mockStructure(body.transcript || "");
    if (!live) return NextResponse.json({ ...fallback, source: "demo" });
    try {
      const out = await claude(
        [
          {
            type: "text",
            text: `Turn this spoken transfer handover into a de-identified transfer ticket. Remove names, dates of birth, addresses and any ID numbers, and list exactly what you removed. Reply with JSON only:
{"urgency":"Immediate|Urgent|Semi-urgent","ageRange":"e.g. 60 to 69","problem":"short","needs":["..."],"bedType":"ICU|HDU|Medical|Surgical|Paediatric|Coronary care|Emergency","transport":"short","redactions":["..."]}

Handover: """${body.transcript}"""`,
          },
        ],
        "You structure inter-hospital transfer requests. Never include patient identifying details in any field except redactions.",
      );
      return NextResponse.json({ ...fallback, ...out, source: "claude" });
    } catch {
      return NextResponse.json({ ...fallback, source: "demo" });
    }
  }

  if (body.action === "handover") {
    const record: RecordForHandover | null = body.record ?? null;
    const { text: note, redactions: noteRedactions } = redact(body.note || "");
    // a patient from the hospital's system brings its own ticket fields; otherwise read them from the note
    const base: StructuredTicket = body.base ? { ...body.base, redactions: [...body.base.redactions, ...noteRedactions] } : mockStructure(body.note || "");
    const fallback = { ticket: base, isbar: buildHandover(base, record, note), gaps: findGaps(record, note, base) };
    if (!live) return NextResponse.json({ ...fallback, source: "demo" });
    try {
      const out = await claude(
        [
          {
            type: "text",
            text: `Write the ISBAR clinical handover for an inter-hospital transfer, from the de-identified record and the doctor's note below. Leave out Identify; the app fills it in.
Then list any gaps: things a receiving ICU or retrieval team would expect that are missing (for example allergies, latest obs and their time, medicines given, a child's weight). Only flag what is missing. Never suggest a diagnosis, test or treatment.${body.base ? "" : `
Also fill the ticket fields from the note.`}
Reply with JSON only:
{"isbar":{"situation":"","background":"","assessment":"","recommendation":""},"gaps":[{"label":"short, e.g. Allergies not stated","section":"situation|background|assessment|recommendation","prompt":"what to type"}],"redactions":["anything identifying you removed"]${body.base ? "" : `,"ticket":{"urgency":"Immediate|Urgent|Semi-urgent","ageRange":"e.g. 60 to 69","problem":"short","needs":["..."],"bedType":"ICU|HDU|Medical|Surgical|Paediatric|Coronary care|Emergency","transport":"short"}`}}

Record: ${JSON.stringify(record)}
Doctor's note: """${note}"""`,
          },
        ],
        "You write de-identified clinical handovers for NSW inter-hospital transfers in plain, short sentences. Never include a name, date of birth, address or ID number. You flag gaps only; you never give clinical advice.",
        1500,
      );
      const ticket: StructuredTicket = body.base ? base : { ...base, ...out.ticket, redactions: [...base.redactions, ...(out.redactions ?? [])] };
      const sections: IsbarSection[] = ["situation", "background", "assessment", "recommendation"];
      const isbar = Object.fromEntries(sections.map((k) => [k, typeof out.isbar?.[k] === "string" && out.isbar[k].trim() ? out.isbar[k] : fallback.isbar[k]])) as Isbar;
      // the fixed rules always run; the model can add gaps they miss
      const gaps: HandoverGap[] = [...fallback.gaps];
      for (const [i, g] of (Array.isArray(out.gaps) ? out.gaps : []).entries()) {
        const label = String(g?.label ?? "").trim();
        const known = gaps.some((x) => x.label.toLowerCase().split(" ")[0] === label.toLowerCase().split(" ")[0]);
        if (label && !known && sections.includes(g.section)) gaps.push({ id: `ai-${i}`, label, section: g.section, prompt: String(g.prompt ?? "") });
      }
      return NextResponse.json({ ticket, isbar, gaps, source: "claude" });
    } catch {
      return NextResponse.json({ ...fallback, source: "demo" });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
