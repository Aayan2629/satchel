import { NextResponse } from "next/server";
import { docType } from "@/lib/data";
import { mockExtract, mockStructure } from "@/lib/ai-mock";

/* Uses Claude when ANTHROPIC_API_KEY is set, otherwise falls back to the offline demo logic */

const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";

async function claude(content: unknown[], system: string) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 800, system, messages: [{ role: "user", content }] }),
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

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
