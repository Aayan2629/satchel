# Satchel

LinkedIn for doctors. One verified profile that travels with the doctor to every hospital, so rural hospitals can find the right doctor and get them working in days, not weeks.

Built at MLAI x Web Directions **Hacks of Kindness 2026** for the rural healthcare brief (Dr Anu G). All people, hospitals and data in this demo are fictional.

## Docs

The product spec, pitch, go-to-market plan and brand files are in [`docs/`](docs/README.md):

- [Product spec (PRD)](docs/Satchel-PRD.md)
- [Pitch script](docs/pitch/Satchel-pitch-script.md), [pitch deck](docs/pitch/Satchel-pitch-deck.html) and [judge Q&A](docs/pitch/Judge-Question-Bank.md)
- [Go-to-market playbook](docs/strategy/Satchel-GTM-playbook.md)
- [Clickable prototype](docs/prototype/Satchel-prototype.html)
- [Brand guidelines](docs/Satchel-Brand-Guidelines-Night.pdf) and [logos](docs/brand/logos/)

## Run it

```bash
pnpm install
pnpm dev           # http://localhost:3000
```

`pnpm dev` runs `scripts/dev.mjs`, which wraps `next dev`. Source changes hot-reload as usual. Changes to `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `package.json`, `pnpm-lock.yaml` or `.env*` restart the server. If `.next` is deleted or replaced while the server runs (for example by a `next build` in the same folder), it restarts on a clean `.next`. It also restarts if `next dev` crashes. Extra arguments go to `next dev` (`pnpm dev -p 3100`); `pnpm dev:next` runs plain `next dev`.

Optional: real AI. Without a key, the demo uses offline logic that behaves the same.

```bash
ANTHROPIC_API_KEY=sk-...   # Claude reads uploaded documents and structures transfer tickets
CLAUDE_MODEL=claude-sonnet-5-5
```

## What's in it

| Route | What it is |
|---|---|
| `/` | Landing page with the Q&A |
| `/start` | Choose doctor or hospital, pick a demo account, reset the demo |
| `/doctor` | Phone app: profile, Satchel documents, expiry alerts, Available switch |
| `/doctor/calendar` | Tap days free, block busy hours |
| `/doctor/shifts` | Shift requests with "why you" and a warning if a document expires before the shift |
| `/doctor/hospitals/[id]` | Onboarding checklist, protocol search with source page, first-day guide |
| `/doctor/messages` | Chats with hospitals. Accepting a shift opens one with the welcome pack, flight and stay; quick replies get answers |
| `/doctor/transfer` | Live patient list from the hospital's system. Tap a patient: why they can't stay, best hospital, road vs plane, team to get ready. Voice note for anyone not listed |
| `/hospital` | Overview (glass dashboard, Ctrl K search) |
| `/hospital/find` | Map + ranked doctors with reasons, shortlist, request, adjustable weights |
| `/hospital/requests` | Shifts and pipeline, urgent send-to-top-3 |
| `/hospital/onboarding` | Packs arrive checked, review only flags, approve |
| `/hospital/beds` | Bed board, nearby free beds |
| `/hospital/messages` | Same chats from the hospital side, synced live, with admin quick replies |
| `/hospital/transfers` | Full picture plus a 'Get the team ready' checklist the doctor sees live. Accept, confirm bed, transport, close (details deleted) |
| `/hospital/match` | Gale-Shapley stable matching across all open shifts |
| `/hospital/profile` | Requirements, protocols, first-day guide |

Open `/doctor` and `/hospital` in two tabs. They share state through localStorage and update live.

## Demo script

1. Hospital (Bourke) → Find a doctor → Request Dr Priya Sharma.
2. Doctor → Shifts: amber warning, indemnity expires before the shift ends → Renew → sample document → save → Accept.
3. Checklist fills itself in → read two protocols → Submit.
4. Hospital → Onboarding → Review → Approve.
5. Doctor → Transfer → tap "Heart attack (STEMI)" at Bourke. Show: no cath lab at Bourke, Dubbo picked, road 5h too slow so plane 1h48m → Send to Dubbo now.
6. Hospital → switch to Dubbo → Transfers → tick the cath lab team and cardiologist ready (doctor's phone updates live) → Accept → Confirm bed (coronary care count drops).
7. Hospital → Match the week → Run matching.

## Stack

Next.js 15, Tailwind CSS 4, Framer Motion, Zustand, Leaflet (CARTO tiles), lucide icons. Dashboard glass styling ported from the Tampkit staff app.
