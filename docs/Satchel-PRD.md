# Satchel: Product Requirements Document (PRD)

Version 1.0, Fri 4 Dec 2026  
Hacks of Kindness (MLAI x Web Directions), rural healthcare brief  
Challenge owner: Dr Anu G

## 1. Overview

### 1.1 One-liner

Satchel is "LinkedIn for doctors": a verified profile that belongs to the doctor and works across every hospital. Doctors stop redoing the same paperwork at each new site, hospitals find and onboard the right doctor fast, and patient transfers take one ticket instead of 5 to 8 calls.

### 1.2 Why the name

Dr Anu's brief says "nothing stays with the doctor". With Satchel, everything travels with them, in their satchel.

### 1.3 The problem (from the brief)

- Credentialling: 3 to 5 hours of paperwork and 2 to 4 weeks of approval, repeated from zero at every hospital.
- Protocols: every hospital has its own, spread across hundreds of PDFs (1,000+ at one hospital).
- Transfers: 5 to 8 phone calls to move one sick patient, repeating the same story on every call.
- Dr Anu has worked across 30+ facilities and paid this cost every time.
- Root cause: nothing stays with the doctor.

### 1.4 Goals

- **G1** Cut time to first shift at a new hospital from weeks to days.
- **G2** Cut doctor paperwork per hospital from 3 to 5 hours to about 10 minutes.
- **G3** Let a hospital find and book a suitable doctor in minutes.
- **G4** Replace 5 to 8 transfer calls with one ticket.
- **G5** Store no patient records.

### 1.5 Success metrics (what we measure in a pilot)

- Time to first shift (Dr Anu's own measure)
- Doctor time spent per hospital onboarding
- Admin time spent per doctor reviewed
- Time from shift request to accepted
- Calls or messages per patient transfer
- Time from transfer request to bed confirmed

### 1.6 Judging criteria this PRD is built around (total 50)

- Innovation 5: improves meaningfully on current alternatives
- Usefulness 10: real user need, material problem
- Viability 10: scalable, cost-effective, easy to adopt
- Technical 10: what's built, and is the vision feasible
- Business 10: could be implemented and attract support or funding
- Sustainability 5: lasting social impact, will it endure

## 2. Users

The MVP has two user types only.

### 2.1 Doctor (phone app)

**Persona:** Dr Priya, emergency doctor and rural locum. Works short stints at different rural hospitals, moves between towns, hates redoing forms.

**Needs:** one profile that's always ready, clear alerts before anything expires, shift offers that suit her, and a fast way to transfer a patient.

### 2.2 Hospital (desktop dashboard)

**Persona:** the medical administration or credentialling officer at a small rural hospital. Needs cover fast, wants complete and verified paperwork, and wants to see at a glance who is ready.

### 2.3 Not users

Patients have no accounts and no records in Satchel. Nurses, paramedics and specialists receive transfer tickets through a link but do not need full accounts in the MVP.

## 3. Scope

### 3.1 In scope for the hackathon build

- Landing website with doctor or hospital sign-in
- Doctor profile with document upload, AI extraction and status badges
- Required vs Optional onboarding with a progress bar
- Availability calendar and "Available for shifts" switch with location
- Hospital profile, requirements and protocol library
- Find a doctor: map, search, ranked results with reasons
- Shortlist and shift requests
- Onboarding checklist and admin approval
- Expiry alerts and shift validity warnings
- Protocol search with source citations
- Bed board
- Transfer tickets from a voice note, with a status tracker
- Gale-Shapley "Match the week" for multiple shifts

### 3.2 Out of scope (mention in the pitch only)

- Real Ahpra, police check or immunisation integrations (mocked)
- Real integrations with bed systems (Patient Flow Portal, SystemView, Kyra Flow, Alcidion, TeleTracking)
- Hospital rostering system integrations
- Full compliance certification
- Native iPhone app (web first)
- Payments and pricing
- Patient accounts or patient records

### 3.3 Data

All synthetic: fictional doctors, hospitals, protocol PDFs and transfer cases. No real patient or doctor data.

## 4. Functional requirements

Each requirement has an ID so it can be turned into a GitHub issue. **Priority:** P0 = must have for the demo, P1 = should have, P2 = nice to have.

### 4.1 Landing website and sign-in

- **FR-1.1** (P0) Landing page explains Satchel: hero, problem, how it works, features for doctors and for hospitals, and a Q&A section at the bottom.
- **FR-1.2** (P0) "Get started" asks "Are you a doctor or a hospital?" and routes to the right sign-up or sign-in.
- **FR-1.3** (P0) Doctors land on the phone-sized doctor app; hospitals land on the desktop dashboard.
- **FR-1.4** (P1) Demo accounts for Dr Priya and Hospital B, so judges can click straight in.

### 4.2 Doctor profile

- **FR-2.1** (P0) LinkedIn-style profile: big photo, name, specialty, years of experience, current town (only while available), verified badges.
- **FR-2.2** (P0) Document library grouped into: Core credentials, Identity and right to work, Checks, Immunisations and training, Admin.
- **FR-2.3** (P0) Each document has: file, extracted fields, issuer, expiry date, and a status of Verified, Expiring soon, Expired or Missing, shown as green, amber, red or grey badges.
- **FR-2.4** (P0) Progress bar split into "Required to work" and "Optional". Optional items never block anything.
- **FR-2.5** (P0) Upload by photo or file. AI reads the document and fills in the fields. The doctor confirms or edits each field before saving.
- **FR-2.6** (P1) Ahpra registration checked against a mocked public register.
- **FR-2.7** (P1) Step-by-step onboarding, one question per screen, skippable optional steps, LinkedIn style.

**Documents the profile supports:**

- Core: Ahpra registration (with any conditions), primary medical degree, specialist fellowship or training status, medical indemnity insurance, CV, two or three referees
- Identity and right to work: passport or driver's licence, citizenship or visa, ID badge photo
- Checks: National Police Check, Working With Children Check
- Immunisations: hepatitis B serology, MMR, chickenpox, whooping cough, flu, COVID, TB screening
- Certificates and training: ALS or APLS, mandatory modules (hand hygiene, fire safety, manual handling, child protection, cultural safety)
- Practice: scope of practice and logbook, CPD records, Medicare provider number and prescriber details, declaration on complaints or conditions
- Admin: tax, super, bank and contract forms

### 4.3 Availability and location

- **FR-3.1** (P0) Calendar where every day starts white; tapping a day turns it green (free); tapping again clears it.
- **FR-3.2** (P1) Open a day to block out busy hours for part-day availability.
- **FR-3.3** (P0) Shifts booked through Satchel block out that time automatically.
- **FR-3.4** (P0) Hospitals see only free (green) or busy (grey), never why.
- **FR-3.5** (P0) "Available for shifts" switch. While on, the doctor's live location is shared with hospitals. While off, nothing is shared and the doctor disappears from the map. Off by default.

### 4.4 Hospital profile

- **FR-4.1** (P0) Basics: name, address, health district or private group, type and size, beds, services and specialties, emergency care level, key contacts.
- **FR-4.2** (P0) Onboarding requirements: the documents it requires (picked from the doctor document list), mandatory training, immunisation rules, scope of practice templates, orientation pack.
- **FR-4.3** (P1) Credentialling details: committee dates, fast-track for urgent cover, which credentials it accepts from other hospitals.
- **FR-4.4** (P0) Protocol library: upload PDFs, mark which ones a new doctor must read and acknowledge.
- **FR-4.5** (P1) Clinical info: escalation pathways, referral hospital, retrieval contacts, what's available and when (pathology, imaging, theatres, specialists on call, telehealth), medicines on site.
- **FR-4.6** (P1) "Your first day" practical info: medical records system and login setup, phone numbers, rosters and handover times, accommodation, travel, car hire, ID badge, keys, parking, Wi-Fi, food, dress code, emergency codes, evacuation map, interpreters, local Aboriginal health service, nearest town.
- **FR-4.7** (P0) Required vs Optional split and progress bar, same as doctors.
- **FR-4.8** (P1) Open shifts list: dates, specialty, rate.

### 4.5 Find and book a doctor

- **FR-5.1** (P0) Map of available doctors (Apple Maps via MapKit JS) beside a scrolling list of profile cards.
- **FR-5.2** (P0) Search and filter by specialty (for example radiology, haematology, cardiology, emergency), dates, distance and credential status.
- **FR-5.3** (P0) Results ranked by match score, "Available now" first, then "Available next". Each card shows the reason, for example "Emergency, 40 km away, already credentialled here".
- **FR-5.4** (P0) Shortlist (pipeline): save doctors for a shift.
- **FR-5.5** (P0) "Request" sends a shift ticket to the doctor: dates, hours, specialty and a required short reason.
- **FR-5.6** (P1) Urgent mode: send to the top three at once; first to accept gets it, the others are told it's filled.
- **FR-5.7** (P0) Doctor accepts or declines in one tap.
- **FR-5.8** (P1) If nobody accepts within a set time, prompt the hospital to try the next doctors on the shortlist.
- **FR-5.9** (P0) On accept: shift goes into both calendars and the onboarding checklist starts.

### 4.6 Matching algorithm

- **FR-6.1** (P0) Match score per doctor per shift, a weighted sum of:
  - specialty and scope of practice match
  - distance and travel time
  - availability (now, or next available)
  - credentials verified and valid until the shift ends
  - has worked at this hospital before
  - this hospital's mandatory training already done
- **FR-6.2** (P1) Hospitals can adjust the weights (for example distance matters more for urgent shifts).
- **FR-6.3** (P0) Every ranking shows a plain-English reason, so it's explainable, not a black box.
- **FR-6.4** (P1) "Match the week": when several hospitals have open shifts, run the Gale-Shapley deferred acceptance algorithm. Hospitals rank doctors by match score, doctors rank shifts by their preferences (pay, distance, dates). Output is a stable matching: no hospital and doctor would both rather swap. Background: the economics behind the US medical residency match; the work won the 2012 Nobel Prize in Economics (Roth and Shapley).

### 4.7 Onboarding checklist and approval

- **FR-7.1** (P0) When a doctor joins a hospital or accepts a shift, a checklist is built from that hospital's requirements.
- **FR-7.2** (P0) Each item is ticked off automatically from the doctor's profile.
- **FR-7.3** (P0) Only missing or expiring items are shown to the doctor to fix.
- **FR-7.4** (P0) The doctor reads and acknowledges the hospital's required protocols.
- **FR-7.5** (P0) The doctor submits one complete pack.
- **FR-7.6** (P0) Admin dashboard lists doctors as Ready, Flagged or Missing items. Opening a pack shows verified items and only the flagged ones to review.
- **FR-7.7** (P0) Admin approves in one click. The credentialling committee still makes the final decision (human sign-off).

### 4.8 Expiry alerts

- **FR-8.1** (P0) Every document with an expiry date is tracked.
- **FR-8.2** (P1) Reminders 90, 60, 30 and 7 days before expiry, by push notification and email (in-app notifications for the demo).
- **FR-8.3** (P0) Badge turns amber when expiring soon, red when expired.
- **FR-8.4** (P0) One tap from the alert opens upload; AI reads the new expiry date.
- **FR-8.5** (P0) When a shift is requested, check every required document is valid until the shift ends. If not, both doctor and hospital see a warning banner before accepting.
- **FR-8.6** (P1) If a required document expires, the doctor shows as "Not ready" for new shifts, and joined hospitals see it on their dashboard.

### 4.9 Protocol search

- **FR-9.1** (P0) Doctor asks a question in plain words and gets a short answer drawn only from that hospital's protocol PDFs.
- **FR-9.2** (P0) Every answer shows the source document and page.
- **FR-9.3** (P0) If nothing relevant is found, answer "Not found in this hospital's protocols" instead of guessing.
- **FR-9.4** (P2) "What's different here?" compares a protocol with the doctor's previous hospital.

### 4.10 Bed board

- **FR-10.1** (P0) Each ward shows free and taken beds, for example "ICU: 2 of 6 free", with plus and minus buttons.
- **FR-10.2** (P0) When a transfer ticket reaches "Bed confirmed", the receiving hospital's count drops by one automatically.
- **FR-10.3** (P1) When creating a transfer, show nearby hospitals with the right bed type free.
- **FR-10.4** (P1) Receiving hospital can tap "No bed available"; the ticket moves to the next hospital on the list.

**Future:** read bed counts from existing systems (Patient Flow Portal in NSW, SystemView in Queensland, Kyra Flow, Alcidion, TeleTracking), following the IHE Bed Management (BED) profile. Only counts per ward, never patient details.

### 4.11 Transfer tickets

- **FR-11.1** (P0) Doctor taps "Transfer patient". The app pre-fills the hospital's referral hospital, retrieval service and on-call contacts from the hospital profiles.
- **FR-11.2** (P0) Doctor records one short voice summary. AI turns it into a structured ticket and removes names, dates of birth and other identifying details.
- **FR-11.3** (P0) The ticket holds only: urgency, age range, main problem, what's needed (bed type, equipment, specialty), transport needed, and the sending hospital's own reference number.
- **FR-11.4** (P0) Sent at once to the receiving specialist, the retrieval or ambulance team and the nurses.
- **FR-11.5** (P0) Shared status tracker: Requested, Accepted, Bed confirmed, Transport booked, On the way, Arrived, Closed.
- **FR-11.6** (P1) If not accepted within a set time, escalate to the next hospital or on-call contact.
- **FR-11.7** (P0) On close, clinical details are deleted; only the timeline is kept for reporting.
- **FR-11.8** (P0) The full medical record is never stored. It stays in the hospital's own system and My Health Record.

### 4.12 Notifications

- **FR-12.1** (P0) In-app notifications for: shift requests, accept or decline, expiry warnings, checklist approved, transfer status changes.
- **FR-12.2** (P2) Push and email delivery.

## 5. Non-functional requirements

- **NFR-1** Privacy: the doctor owns their profile and chooses which hospitals see it. Location only while "Available for shifts" is on.
- **NFR-2** No patient records: transfer tickets carry no identifying details and are deleted after closing.
- **NFR-3** Security: documents encrypted in transit and at rest; role-based access (doctor, hospital admin); every view and approval logged in an audit trail.
- **NFR-4** Data residency: Australian hosting as a design goal (not built for the demo).
- **NFR-5** Human in the loop: AI-extracted fields are confirmed by the doctor; approval is always by a person.
- **NFR-6** Explainability: every ranking and flag shows its reason.
- **NFR-7** Cost: a few cents of AI per document; no hospital IT integration needed to start.
- **NFR-8** Performance: pages load in under 2 seconds on a phone connection; document extraction returns in under 10 seconds.
- **NFR-9** Accessibility: large touch targets, readable contrast, plain language, works one-handed on a phone.
- **NFR-10** Responsive: doctor app designed for phone width; hospital dashboard for desktop.
- **NFR-11** Reliability for the demo: seeded demo data and a reset button, so the demo can be run again from the start.

## 6. Screens

**Website**

- **S1** Landing page (hero, how it works, features, Q&A, Get started)
- **S2** Choose doctor or hospital, then sign in or sign up

**Doctor app (phone)**

- **S3** My profile (photo, specialty, badges, document tiles, progress bar)
- **S4** Add or renew document (photo upload, AI-filled fields to confirm)
- **S5** Availability calendar (tap to turn days green; Available switch)
- **S6** Shift requests inbox (accept or decline, validity warnings)
- **S7** Join hospital checklist (pre-filled, flagged items, protocols to read)
- **S8** My hospitals (joined hospitals, protocol search, first-day info)
- **S9** Transfer patient (record voice note, review ticket, status tracker)

**Hospital dashboard (desktop)**

- **S10** Hospital profile editor (Required vs Optional)
- **S11** Find a doctor (map and ranked list, filters, shortlist)
- **S12** Shortlist and requests (pipeline, send request, urgent mode)
- **S13** Onboarding dashboard (Ready, Flagged, Missing; review and approve)
- **S14** Bed board (wards, free and taken, plus and minus)
- **S15** Transfers (incoming and outgoing tickets, tracker, no bed available)
- **S16** Match the week (open shifts, run matching, results)

**Build first for the pitch board:** S3 My profile and S7 Join hospital checklist. Then S11 Find a doctor and S9 Transfer patient.

## 7. Design

- Name: Satchel. Wordmark "satchel", lowercase, DM Sans Bold, tight letter spacing.
- Logo: map pin with a doctor's bag and medical cross inside. Files in Logos/Final (app icon, teal and white marks, light and dark lockups).
- Colours: Teal #0F766E (primary), Bright teal #14B8A6 (accent and gradients), Deep #0A2E2C (text, dark backgrounds), Cream #F6F4EF (soft backgrounds), white.
- Status colours: green verified, amber expiring soon, red expired, grey missing.
- Style: Vercel-style landing page, lots of white space, rounded cards, smooth transitions. Doctor app feels like LinkedIn on a phone. Hospital dashboard is a split screen: map and ranked doctors on the left, beds and transfers on the right.

## 8. Data model (simplified)

```
Doctor: id, name, photo, specialty, years_experience, ahpra_number, available (bool), location (only while available), preferences
Document: id, doctor_id, type, file_url, extracted_fields, issuer, expiry_date, status
AvailabilityDay: doctor_id, date, status (free or busy), busy_hours
Hospital: id, name, address, district, type, beds, services, contacts, first_day_info
Requirement: hospital_id, document_type, required (bool)
Protocol: id, hospital_id, title, file_url, must_acknowledge (bool)
Shift: id, hospital_id, specialty, start, end, rate, reason, urgent
ShiftRequest: id, shift_id, doctor_id, status, match_score, match_reason
Checklist: id, doctor_id, hospital_id, items, status (ready, flagged, missing, approved)
Ward: id, hospital_id, name, bed_type, total_beds, free_beds
TransferTicket: id, from_hospital_id, to_hospital_id, reference_number, urgency, age_range, problem, needs, transport, status, timeline, created_at, closed_at
AuditLog: actor, action, target, timestamp
```

## 9. AI components

- **AI-1** Document extraction: photo or PDF in, structured fields and expiry date out. Doctor confirms.
- **AI-2** Requirement mapping: match profile documents to each hospital's requirements and flag gaps.
- **AI-3** Protocol search: answers only from that hospital's PDFs, with source and page; "not found" if no source.
- **AI-4** Voice to transfer ticket: speech to text, then structured ticket with identifying details removed.
- **AI-5** Match reasons: turn the score breakdown into a one-line explanation.

Matching itself (score and Gale-Shapley) is deterministic code, not AI, so it is explainable and repeatable.

## 10. Suggested tech stack (team to confirm)

- Frontend: Next.js and Tailwind, deployed on Vercel
- Backend and database: Supabase (Postgres, auth, file storage, realtime for ticket status and bed counts)
- AI: Claude API for document extraction, requirement mapping, protocol search and ticket structuring; a speech-to-text service for voice notes
- Maps: Apple MapKit JS (team has the Apple Developer Program)
- Matching: Gale-Shapley implemented in TypeScript
- Repo: GitHub, satchel

## 11. Demo script (fictional data)

1. Landing page, Get started, choose Hospital.
2. Hospital B searches "Emergency, within 100 km, free Monday". Dr Priya is ranked first, with the reason shown.
3. Hospital B sends a request with a reason.
4. Switch to Dr Priya's phone. An amber warning: her insurance expires before the shift ends. She snaps the renewed certificate; it turns green.
5. She accepts. The Hospital B checklist fills itself in; she reads two required protocols and submits.
6. Hospital B's dashboard shows her as Ready. Admin approves in one click.
7. "Match the week" fills three hospitals' shifts at once.
8. Monday night a patient gets worse. Priya records a 30-second voice note; a ticket goes to the referral hospital, retrieval team and nurses. The tracker moves to Bed confirmed and Transport booked, and the ICU bed count drops by one.
9. Close: 3 to 5 hours of paperwork becomes about 10 minutes, weeks become days, and 5 to 8 calls become one ticket.

## 12. Build plan for Saturday

**Morning**

- Set up repo, Supabase, auth, seeded demo data
- Build S3 My profile and S7 Join hospital checklist (P0)
- Document upload with AI extraction

**Midday**

- S11 Find a doctor with map, ranking and reasons
- Shift requests, accept or decline, expiry warning
- S13 Onboarding dashboard and approve

**Afternoon**

- S9 Transfer tickets and tracker, S14 bed board
- Landing page with Q&A
- Match the week (if time)
- Run the demo end to end twice, then pitch practice

Semi-finals around 3 pm, finals around 5 pm.

## 13. Risks and mitigations

- **R1** "This already exists" (Mercury eCredential, Equifax eCredential). Mitigation: Mercury is a compliance tool locked inside each hospital group. Satchel belongs to the doctor, works across all of them, and adds discovery, protocols and transfers.
- **R2** Incumbents copy the feature. Mitigation: a two-sided network of doctors and hospitals is harder to copy than a feature.
- **R3** Patient data concerns. Mitigation: no patient records stored; tickets de-identified and deleted after closing.
- **R4** AI misreads a document. Mitigation: doctor confirms every field; admin reviews flags; committee decides.
- **R5** Bed counts out of date. Mitigation: "No bed available" button moves the ticket on; later, read counts from existing bed systems.
- **R6** Live location feels invasive. Mitigation: opt-in switch, off by default, doctor controls it.
- **R7** Too much to build in one day. Mitigation: P0 first; screens S3 and S7 are the minimum demo.

## 14. Open questions

- **Q1** Go-to-market: start with rural locums, since each brings many hospitals?
- **Q2** Pricing model (later): per hospital subscription or fee per booking?
- **Q3** Final tech stack and who builds which screens.
- **Q4** Which specialties and hospitals to seed in the demo data.
