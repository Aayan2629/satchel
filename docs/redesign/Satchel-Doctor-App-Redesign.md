# Satchel: doctor app redesign (PRD)

Version 1.0, Sat 5 Dec 2026. Applies to the doctor phone app in the GitHub repo `Aayan2629/satchel`.

## Goal

The doctor app has too much on every screen. Make each screen show only what the doctor needs next, with less text and fewer boxes.

## Rules for the whole redesign

- **Colours stay exactly as they are in the repo now.** Night #1B1626, Lavender #E4D8FB, Peach #FBECE4, Coral #F2896A, Violet #6F52E6, plus the four status colours. Defined in `src/app/globals.css`. No new palette, no peach theme.
- **Keep the existing components and buttons.** Restyle by removing things, not by inventing new UI.
- **Less writing.** One short title and at most one short line under it. No helper sentences.
- **No hospital logos** on lists and cards in the doctor app. Show the hospital name in text.
- **No prices** on the home screen and shift lists.
- **Old and new design switch:** a small button in the bottom-left corner flips between the current design ("Old") and this redesign ("New"), so the team can compare. Both use the same colours. The choice is remembered in the browser. Default: Old, until the team decides.

## 1. Home (`/doctor`)

Keep:
- Greeting ("Good afternoon") with the date.
- Notifications bell and the doctor's profile photo in the top right.
- "Needs you" list (shift requests, renewals, checklists), without prices.
- "Shifts near you" carousel.

Remove:
- The status card at the top ("8/8 required to work", the bars, "Open to shifts" switch, "No shifts yet").
- The four quick buttons: Add a document, My availability, Patient transfer, Find hospitals.
- Hospital logos and prices on the "Shifts near you" cards.
- The "All hospitals" link.
- "Recent updates" and the "Your profile is X% complete" nudge.

Add, at the top in place of the status card, **one simple card**:
- If the doctor has a booked shift: "Next shift", the day in large type (for example "Friday 11 Dec"), then "Hospital name · 08:00 to 20:00". Tapping opens that hospital.
- If not: "Ready to work" (or "2 documents to fix" in amber if something is missing), then "3 shifts near you" in large type, then "Hospitals can see you" or "Hidden from hospitals". Tapping opens Shifts.

## 2. Shifts (`/doctor/shifts`)

- Show **every** pending shift request as its own card, stacked, so the doctor can go through several. Demo data must include at least 3 pending requests from different hospitals.
- Each card: hospital name and distance, date, hours, one line of reason from the hospital, and two buttons: **Accept** and **Decline**.
- If a required document expires before that shift, the main button reads "Renew insurance" (or the document's name) instead of Accept. No extra box explaining it.
- Remove: the subtitle "Requests from hospitals, with why they picked you", the "Why you" box, the "Fix before this shift" box and the "Accept anyway and fix it in the checklist" link.
- Decline removes the card with a short animation. Accept moves it to "Earlier" as Accepted.
- Keep the "My calendar" button in the header.

## 3. Hospitals tab becomes a map (`/doctor/hospitals`)

- The tab shows a **map of hospitals near the doctor** (Apple Maps via MapKit JS, as in PRD section 4A.9). Until the MapKit key is set up, use the map component already in the repo (Leaflet) so it works in the demo.
- Pins: the main (referral) hospital larger, small hospitals smaller. The doctor's own location as a dot.
- Tapping a pin opens a bottom sheet with the hospital name, distance, any open shifts and a "Join" button (starts that hospital's checklist). Joined hospitals show a tick.
- Under the map, a short list of the same hospitals by distance (name, km, joined or not). No logos.
- Remove the current split list ("Your hospitals" and "Other hospitals" with crests).

## 4. Profile (`/doctor/profile`)

- Keep the header (photo, name, specialty, Verified badges). Tapping the header expands a dropdown with the extra details (years of experience, current town, open to shifts).
- Turn every section into a **dropdown** (accordion) that starts closed, showing just the title and a count:
  - About
  - Experience (for example "Experience · 3")
  - Education ("Education · 2")
  - Skills and procedures
  - Licences and certifications ("12 of 12 verified")
- "Profile strength" becomes a one-line row at the top of the sections, not a card.
- Edit and Add buttons stay inside each section when it's open.

## 5. Everything else

- Messages tab: not needed for the demo. Hide it in the new design. Shift details arrive as notifications.
- Patient transfer stays reachable from a button on the main hospital's page and from "Needs you" when relevant, not from the home screen.

## 6. Build order

1. Home (done first, simplest win).
2. Shifts with several requests.
3. Profile dropdowns.
4. Hospitals map.
5. Hide Messages.

Each step goes behind the Old/New switch, so the old design keeps working.

## 7. Done when

- Every screen above matches this list in the New design.
- The Old design looks exactly like the repo does today.
- `pnpm build` passes and the demo can be clicked through: Home → Shifts (accept one, decline one) → Hospitals map → join a hospital → Profile dropdowns.
