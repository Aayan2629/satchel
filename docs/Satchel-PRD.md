# Satchel: Product Requirements Document (PRD)

Version 2.7, Sat 5 Dec 2026, 2 PM. New in 2.7: the doctor app redesign from the 5 Dec screenshots (section 7.5): Home leads with the one thing to do now, the quick buttons and the verified card are gone, shift requests are dropdowns with no logos or "Why you" boxes, the Hospitals tab is a Google Map of the real hospitals with clear pins and a "You" marker, and every profile section is a dropdown. Earlier versions added staying current, rural referral pathways, paramedics, AI calls, Australian data residency and compliance, and the NSW transfer flow (section 4A).  
Hacks of Kindness (MLAI x Web Directions), rural healthcare brief  
Challenge owner: Dr Anu G

## 1. Overview

### 1.1 One-liner

Satchel is "LinkedIn for doctors": a verified profile that belongs to the doctor and works across every hospital. Doctors stop redoing the same paperwork at each new site, hospitals find and onboard the right doctor fast, and patient transfers take one ticket instead of 5 to 8 calls.

Approval stays with each hospital. Satchel's job is keeping the doctor's file current everywhere, so nobody has to chase it.

### 1.2 Why the name

Dr Anu's brief says "nothing stays with the doctor". With Satchel, everything travels with them, in their satchel.

### 1.3 The problem (from the brief)

- Credentialling: 3 to 5 hours of paperwork and 2 to 4 weeks of approval, repeated from zero at every hospital.
- Protocols: every hospital has its own, spread across hundreds of PDFs (1,000+ at one hospital).
- Transfers: 5 to 8 phone calls to move one sick patient, repeating the same story on every call.
- Rural care runs as hub and spoke. A small hospital stabilises the patient and sends them to its one big referral hospital (in Western NSW: Dubbo, Orange or Bathurst). If more care is needed, the patient goes on to a city hospital (for example Westmead). Small hospitals don't send patients sideways to other small hospitals.
- Dr Anu has worked across 30+ facilities and paid this cost every time.
- Root cause: nothing stays with the doctor.

### 1.4 Approval vs staying current

Credentialling is already mostly one-time at each hospital. A doctor isn't re-approved for every shift. It just isn't forever, for three reasons.

1. The evidence expires
- Ahpra registration lasts 12 months. Every doctor renews by 30 September each year, or after a one-month late period their name comes off the register.
- Indemnity insurance, police and child checks, immunisations and training certificates all have their own expiry dates.
- A file that was true two years ago may not be true today, so hospitals have to keep checking.

2. The doctor changes
- They learn new skills, or stop doing a procedure and lose recent practice.
- Ahpra can put conditions on a registration, and complaints or health issues happen.
- Scope is also reviewed when the doctor or the hospital wants to change it.

3. The hospital changes
- Scope of practice is what a doctor may do at this hospital. If a hospital closes its theatre or opens a new service, what's safe there changes too.
- Some states (for example WA) also run an unscheduled review when something comes up, separate from the regular renewal.

So there are two things:
- The decision (scope at this hospital): made roughly once per hospital, then reviewed about every 5 years or when something changes. The 5-year figure comes from one NSW health district's procedure and is not yet confirmed in the national standard (see Q5).
- The evidence (documents and checks): has to stay current all the time.

Satchel doesn't replace the decision. It owns the evidence: it watches every expiry date, reminds the doctor before Ahpra renewal or before indemnity runs out, re-checks the register, and sends every hospital the updated file without anyone chasing. By the review, the committee's file is already complete.

Pitch line: "Approval stays with the hospital. Keeping it current is on us."

### 1.5 Goals

G1. Cut time to first shift at a new hospital from weeks to days. G2. Cut doctor paperwork per hospital from 3 to 5 hours to about 10 minutes. G3. Let a hospital find and book a suitable doctor in minutes. G4. Replace 5 to 8 transfer calls with one ticket. G5. Store no patient records. G6. Keep every doctor's file current at every hospital they work at, with nobody chasing paperwork.

### 1.6 Success metrics (what we measure in a pilot)

- Time to first shift (Dr Anu's own measure)
- Doctor time spent per hospital onboarding
- Admin time spent per doctor reviewed
- Time from shift request to accepted
- Calls or messages per patient transfer
- Time from transfer request to bed confirmed
- Documents that lapse while a doctor is working (target: zero)
- Admin emails or calls spent chasing expired documents

### 1.7 Judging criteria this PRD is built around (total 50)

- Innovation 5: improves meaningfully on current alternatives
- Usefulness 10: real user need, material problem
- Viability 10: scalable, cost-effective, easy to adopt
- Technical 10: what's built, and is the vision feasible
- Business 10: could be implemented and attract support or funding
- Sustainability 5: lasting social impact, will it endure

## 2. Users

The MVP has two user types only.

### 2.1 Doctor (phone app)

Persona: Dr Priya, emergency doctor and rural locum. Works short stints at different rural hospitals, moves between towns, hates redoing forms.
Needs: one profile that's always ready, clear alerts before anything expires, shift offers that suit her, and a fast way to transfer a patient.

### 2.2 Hospital (desktop dashboard)

Persona: the medical administration or credentialling officer at a small rural hospital. Needs cover fast, wants complete and verified paperwork, and wants to see at a glance who is ready.

### 2.3 Retrieval and transport (ambulance view)

NSW Ambulance (including its Aeromedical Control Centre) and the Royal Flying Doctor Service are a separate organisation, not a hospital. They are their own party type in Satchel: they see the transfer tickets they're on, confirm transport, and sign off the bedside handover. For the MVP this is a simple ticket view opened from a link.

### 2.4 Not users

Patients have no accounts and no records in Satchel. Receiving specialists, bed managers and ward nurses receive transfer tickets through a link and do not need full accounts in the MVP.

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
- Rural referral pathways (small hospital to its referral hospital, with backups)
- Ambulance view on the transfer ticket
- Transfer flow for NSW urgent (Priority 2) cases: AI-drafted handover, two doctor approvals, shared link, Patient Flow Portal pre-fill, escalation nudges
- AI follow-up calls (ElevenLabs) for unanswered logistics messages only
- Gale-Shapley "Match the week" for multiple shifts

### 3.2 Out of scope (mention in the pitch only)

- Real Ahpra, police check or immunisation integrations (mocked)
- Real integrations with bed systems (Patient Flow Portal, SystemView, Kyra Flow, Alcidion, TeleTracking)
- Hospital rostering system integrations
- Full compliance certification
- Native iPhone app (web first)
- Payments and pricing
- Patient accounts or patient records
- Real connection to NSW Ambulance or the NSW Patient Flow Portal transfer requests (mocked)
- States other than NSW (each runs its own retrieval system; the demo follows NSW)

### 3.3 Data

All synthetic: fictional doctors, hospitals, protocol PDFs and transfer cases. No real patient or doctor data.

## 4. Functional Requirements

Each requirement has an ID so it can be turned into a GitHub issue.
Priority: P0 = must have for the demo, P1 = should have, P2 = nice to have.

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
- **FR-2.5** (P0) Upload by photo or file. AI reads the document and fills in the fields. The doctor confirms or edits each field before saving, using the read-then-approve pattern (FR-11.2b).
- **FR-2.6** (P1) Ahpra registration checked against a mocked public register when added, then re-checked automatically (see FR-8.8).
- **FR-2.7** (P1) Step-by-step onboarding, one question per screen, skippable optional steps, LinkedIn style.
- **FR-2.8** (P1) Any conditions on the doctor's registration are shown on the profile and passed to every joined hospital.

Documents the profile supports:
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
- **FR-4.3** (P1) Credentialling details: committee dates, fast-track for urgent cover, which credentials it accepts from other hospitals, and how often scope is reviewed (default 5 years, editable).
- **FR-4.4** (P0) Protocol library: upload PDFs, mark which ones a new doctor must read and acknowledge.
- **FR-4.5** (P1) Clinical info: escalation pathways, referral hospital, retrieval contacts, what's available and when (pathology, imaging, theatres, specialists on call, telehealth), medicines on site.
- **FR-4.6** (P1) "Your first day" practical info: medical records system and login setup, phone numbers, rosters and handover times, accommodation, travel, car hire, ID badge, keys, parking, Wi-Fi, food, dress code, emergency codes, evacuation map, interpreters, local Aboriginal health service, nearest town.
- **FR-4.7** (P0) Required vs Optional split and progress bar, same as doctors.
- **FR-4.8** (P1) Open shifts list: dates, specialty, rate.
- **FR-4.9** (P0) Referral pathway: the hospital's level (small, regional referral or city), its default referral hospital, one or more backup referral hospitals, and the city hospital above that. Small hospitals never list other small hospitals as transfer destinations.
- **FR-4.10** (P0) Transfer contacts: the on-call specialist, bed manager or patient flow team, and the nurse in charge of each ward, with phone numbers. These are used to pre-fill tickets and AI calls.

### 4.5 Find and book a doctor

- **FR-5.1** (P0) Map of available doctors beside a scrolling list of profile cards. Same map component and pin rules as the doctor's Hospitals map (section 4A.9).
- **FR-5.2** (P0) Search and filter by specialty (for example radiology, haematology, cardiology, emergency), dates, distance and credential status.
- **FR-5.3** (P0) Results ranked by match score, "Available now" first, then "Available next". Each card shows the reason, for example "Emergency, 40 km away, already credentialled here".
- **FR-5.4** (P0) Shortlist (pipeline): save doctors for a shift.
- **FR-5.5** (P0) "Request" sends a shift ticket to the doctor: dates, hours, specialty and a required short reason.
- **FR-5.6** (P1) Urgent mode: send to the top three at once; first to accept gets it, the others are told it's filled.
- **FR-5.7** (P0) Doctor accepts or declines in one tap, from the request's dropdown card on the Shifts tab (7.5.2).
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
- **FR-7.8** (P0) Approval is made once per hospital, not per shift. After that, Satchel keeps the file current (section 4.8) and the doctor can take more shifts there without a new pack.
- **FR-7.9** (P1) Each approval stores its scope review date. Before it's due, the hospital and doctor are reminded, and the committee gets an up-to-date pack with only the changes since last approval.

### 4.8 Staying current (expiry alerts and re-checks)

This is the core of the product. Approval is the hospital's job; keeping the evidence current is Satchel's.


- **FR-8.1** (P0) Every document with an expiry date is tracked.
- **FR-8.2** (P0) Reminders 90, 60, 30 and 7 days before expiry, by push notification and email (in-app notifications for the demo).
- **FR-8.2a** (P0) Ahpra renewal reminder ahead of the 30 September deadline, with a stronger warning during the one-month late period before the name comes off the register.
- **FR-8.3** (P0) Badge turns amber when expiring soon, red when expired.
- **FR-8.4** (P0) One tap from the alert opens upload; AI reads the new expiry date.
- **FR-8.5** (P0) When a shift is requested, check every required document is valid until the shift ends. If not, both doctor and hospital see a warning banner before accepting.
- **FR-8.6** (P1) If a required document expires, the doctor shows as "Not ready" for new shifts, and joined hospitals see it on their dashboard.
- **FR-8.7** (P0) When the doctor renews a document, every hospital they've joined gets the updated file automatically. No forms, no emails, no chasing.
- **FR-8.8** (P1) The Ahpra register is re-checked automatically (mocked for the demo), for example after 30 September and on a regular schedule. Any change in status or new conditions alerts the doctor and every joined hospital.
- **FR-8.9** (P1) Doctor changes: when the doctor adds a new skill or procedure, stops doing one, or makes a new declaration (complaint, condition, health issue), Satchel asks them to update their profile and flags it to joined hospitals for a scope review.
- **FR-8.10** (P2) Hospital changes: when a hospital changes its services (for example closes its theatre or opens a new service), doctors whose scope depends on that service are flagged for review.
- **FR-8.11** (P1) Each hospital's dashboard shows an "Up to date" status per doctor, with a log of what changed and when.

### 4.9 Protocol search

- **FR-9.1** (P0) Doctor asks a question in plain words and gets a short answer drawn only from that hospital's protocol PDFs.
- **FR-9.2** (P0) Every answer shows the source document and page.
- **FR-9.3** (P0) If nothing relevant is found, answer "Not found in this hospital's protocols" instead of guessing.
- **FR-9.4** (P2) "What's different here?" compares a protocol with the doctor's previous hospital.

### 4.10 Bed board

- **FR-10.1** (P0) Each ward shows free and taken beds, for example "ICU: 2 of 6 free", with plus and minus buttons.
- **FR-10.2** (P0) When a transfer ticket reaches "Bed confirmed", the receiving hospital's count drops by one automatically.
- **FR-10.3** (P1) When creating a transfer, show the referral hospital and its backups with the right bed type free. Only bigger hospitals' beds matter for transfers.
- **FR-10.4** (P0) Receiving hospital can tap "No bed available" (or say no on the AI call); the ticket moves to the next backup referral hospital, never sideways to another small hospital.
Future: read bed counts from existing systems (Patient Flow Portal in NSW, SystemView in Queensland, Kyra Flow, Alcidion, TeleTracking), following the IHE Bed Management (BED) profile. Only counts per ward, never patient details.

### 4.11 Transfer tickets

- **FR-11.1** (P0) Doctor taps "Transfer patient". The ticket goes to the hospital's default referral hospital (FR-4.9), with retrieval service and on-call contacts pre-filled from the hospital profiles.
- **FR-11.2** (P0) Doctor records one short voice summary. AI turns it into a structured ticket and removes names, dates of birth and other identifying details.
- **FR-11.2a** (P0) The ticket follows the ISBAR handover structure (Identify, Situation, Background, Assessment, Recommendation), the clinical handover format used in NSW hospitals, in line with the national Communicating for Safety standard. "Identify" carries the hospitals, the doctor and the reference number, never the patient's identity.
- **FR-11.2b** (P0) Read-then-approve: the doctor must approve the ticket before anything is sent or any call is made. Each ISBAR section is shown in turn and must be opened or scrolled through; the Approve button stays disabled until every section has been seen. Then one click approves. The same pattern applies to AI-filled document fields and to the receiving doctor's Accept.
- **FR-11.3** (P0) The ticket holds only: urgency, age range, main problem, what's needed (bed type, equipment, specialty), transport needed, and the sending hospital's own reference number.
- **FR-11.4** (P0) The ticket is shared with every party by link: receiving specialist, bed manager, ambulance (NSW Ambulance control centre or RFDS) and the receiving ward's nurse in charge. Everyone sees the same ticket, so nobody repeats the story.
- **FR-11.4a** (P0) The transfer flow for an urgent (Priority 2) case in NSW, in this order:
  1. Doctor speaks; AI drafts. The sending doctor records a short voice note. The AI drafts the de-identified ISBAR handover and flags gaps (for example "no latest obs" or "allergies not stated") for the doctor to fill.
  2. Sending doctor approves. Required, always. Read-then-approve (FR-11.2b); nothing goes anywhere without this tap.
  3. Critical care advice: the local health district's critical care advice point gets the link to the ticket. The doctor makes a short call if needed.
  4. Receiving ICU: gets the same link. Its doctor accepts in the app or by a short call, and agrees the timeframe for transfer. Required, always. Satchel records who accepted and when, in a form ready to copy into the medical record.
  5. Aeromedical Control Centre: the sending doctor calls the ACC on 1800 650 004. Because the handover is already written, it's about a 2-minute call. Option on the ticket: ask the ACC for a conference call with the receiving ICU and the retrieval consultant.
  6. Bed manager: notified by message, with the link.
  7. Patient Flow Portal: Satchel pre-fills the inter-hospital transfer request fields from the ticket; the doctor checks them and submits in the Portal.
  8. Family: a prompt reminds the doctor to tell the patient's family. Satchel stores nothing about the family.
  9. Status and escalation: every party sees where the transfer is up to on the shared tracker. If acceptance or the next step stalls past the agreed time, Satchel nudges the sending doctor to escalate, with the escalation contacts pre-filled.
- **FR-11.4b** (P0) Each step appears as a checklist item on the ticket with one-tap dialling, pre-filled numbers and a copy button where the doctor needs to paste into another system (medical record, Patient Flow Portal).
- **FR-11.4e** (P0) Retrieval crew access: when the doctor calls the ACC, Satchel sends the ACC the ticket link; the ACC passes it to the crew it sends (text or app notification). The crew opens it with a one-time code, so a forwarded link won't open for anyone else. Read-only: handover, pickup point, timing, equipment. Nothing is saved on the device, and the link stops working when the ticket closes. Patient identity is handed over in person at the bedside, not in Satchel.
- **FR-11.4c** (P0) Handover sign-offs are always by people: at the bedside the sending team and the retrieval team both tap to confirm handover (responsibility passes to the retrieval team), and on arrival the receiving ward taps Arrived.
- **FR-11.4d** (P0) Two approvals are required on every transfer, and both are people: the sending doctor's approval (step 2) and the receiving ICU doctor's acceptance (step 4). Clinical calls (advice point, ICU, ACC) are always made by the doctor, never by AI.
- **FR-11.5** (P0) Shared status tracker: Drafted, Approved, Advice sought, Accepted by ICU (timeframe agreed), ACC called, Bed manager notified, Portal submitted, Family told, Retrieval team at bedside (handover signed), On the way, Arrived, Closed.
- **FR-11.6** (P0) Escalation nudge: if the ICU hasn't accepted, or a step is overdue against the agreed timeframe, Satchel prompts the sending doctor to escalate (escalation contacts from the hospital profile) or to try the next backup referral hospital.
- **FR-11.7** (P0) On close, clinical details are deleted; only the timeline is kept for reporting.
- **FR-11.8** (P0) The full medical record is never stored. It stays in the hospital's own system and My Health Record.

### 4.12 Notifications

- **FR-12.1** (P0) In-app notifications for: shift requests, accept or decline, expiry warnings, checklist approved, transfer status changes.
- **FR-12.2** (P2) Push and email delivery.

### 4.13 AI follow-up calls (ElevenLabs)

In the urgent flow, every clinical call is made by the doctor. AI calls are only a back-up for logistics messages nobody has acknowledged.

- **FR-13.0** (P1) Every AI call opens by saying it's an automated call from Satchel, on behalf of the named sending doctor and hospital, before anything else. It uses a natural, realistic ElevenLabs voice.
- **FR-13.1** (P1) If the bed manager (step 6) or the receiving ward hasn't acknowledged the message within a set time, Satchel can place a follow-up call using an ElevenLabs voice agent over Twilio, with the ticket details passed in. AI never calls the advice point, the ICU doctor or the ACC.
- **FR-13.2** (P1) The AI reads out only the de-identified ticket: hospitals, urgency, age range, main problem, what's needed, timing and the sending hospital's reference number. Never a patient's name.
- **FR-13.3** (P1) Each answer updates the tracker; a "no" (for example no bed) alerts the sending doctor straight away.
- **FR-13.4** (P1) If asked a clinical question, the AI says the doctor will call back and alerts the sending doctor. It never gives clinical advice.
- **FR-13.5** (P1) The AI never approves anything.
- **FR-13.6** (P1) Every call is logged (who, when, outcome). Call recording is off by default; if ever turned on, everyone on the call is told at the start, because NSW law limits recording private conversations.

## 4A. Hospitals and transfers in depth (read this before building)

This section spells out the hospital side and the transfer flow in full, so a developer or coding AI can build it without guessing. Where it and section 4 overlap, they say the same thing; this one adds the detail.

### 4A.0 The rural picture: many small hospitals, one main hospital

This is the most important thing to understand before building.

- A rural area has **many small hospitals** and **one main hospital**.
- Small hospitals can stabilise a patient but can't give ICU or specialist care. When a patient needs more, the small hospital sends them to the main hospital. **Never to another small hospital.**
- So every small hospital in the area sends its sick patients to the **same** main hospital. That is the problem: the main hospital's ICU doctor, its bed manager and its ICU beds are shared by every small hospital around it, and they get phoned by all of them, one story at a time.
- Satchel fixes this from both ends. Each small hospital sends one approved ticket instead of a chain of calls. The main hospital sees every incoming ticket from every small hospital in **one queue**, with priority, timeframe and status, and its bed board shows what's left.

```
 Hospital B ─┐
 Hospital C ─┤
 Hospital D ─┼──►  Main hospital (Western Base Hospital)  ──►  City hospital (only if needed)
 Hospital E ─┤        one ICU, one bed manager
 Hospital F ─┘
```

Build rules that follow from this:
- A small hospital has exactly one main hospital (its referral hospital). The transfer button always targets it.
- A ticket can never be addressed to another small hospital; the UI doesn't offer them.
- A backup main hospital exists only as an edge case, if the main hospital's ICU declines or has no bed (4A.7). It is not part of the normal flow or the demo.
- The main hospital's dashboard (S15) is the incoming queue for the whole area, sorted by priority then time waiting.

### 4A.1 Glossary

- **Small hospital (sending hospital):** one of many small rural hospitals. The patient is here now. In the demo the sending hospital is **Hospital B**.
- **Main hospital (referral hospital):** the one bigger regional hospital that all the small hospitals in an area send patients to (in real life, for example Dubbo in Western NSW). It has the ICU. In the demo this is **Western Base Hospital**.
- **Backup main hospital:** only used if the main hospital can't take the patient. Edge case, not in the demo.
- **City (tertiary) hospital:** above the referral hospital (for example Westmead). Not used in the demo flow.
- **Critical care advice point:** the health district's phone or service that gives senior critical care advice to small sites. Gets a read-only link.
- **ACC:** NSW Ambulance Aeromedical Control Centre, phone 1800 650 004. Arranges retrieval (road, plane or helicopter, including RFDS). The doctor phones it; Satchel never does.
- **Bed manager:** the person at the referral hospital who allocates beds. Gets a message with the link.
- **Patient Flow Portal (PFP):** NSW Health's own system for inter-hospital transfer requests. Satchel does not connect to it; it pre-fills the fields so the doctor can copy them in.
- **Priority 2:** an urgent transfer. Priority 1 is time-critical (see 4A.7).
- **Ticket:** one transfer. De-identified. Shared by link.

### 4A.2 Demo hospitals (fictional seed data)

| Name | Level | Role in demo | Has ICU | Sends to |
|---|---|---|---|---|
| Western Base Hospital | **Main hospital** | Receives every transfer in the area; incoming queue and bed board | Yes (6 beds) | Metro City Hospital (only if needed) |
| Hospital B | Small | Sending hospital in the demo; Dr Priya works here | No | Western Base Hospital |
| Hospital C | Small | Has its own ticket already in Western Base's queue | No | Western Base Hospital |
| Hospital D | Small | Has its own ticket already in the queue | No | Western Base Hospital |
| Hospital E | Small | Seed data | No | Western Base Hospital |
| Hospital F | Small | Seed data | No | Western Base Hospital |
| Metro City Hospital | City | Shown only, not used | Yes | — |
| Ridgeview Base Hospital | Backup main hospital | Edge case only (4A.7) | Yes | Metro City Hospital |

Seed Western Base's queue with one or two tickets from Hospitals C and D, so the demo shows the main hospital juggling several small hospitals at once.

Rules:
- A small hospital's only transfer destination is its main hospital (backup only as an edge case). Never another small hospital.
- Each hospital profile stores its contacts: on-call ICU doctor, bed manager, ward nurse in charge (per ward), escalation contact, and the district advice point. Use fake numbers that ring teammates' phones.

### 4A.3 Who sees and does what

| Party | Has an account? | Sees | Can do |
|---|---|---|---|
| Sending doctor (Dr Priya) | Yes (doctor app) | Full ticket, tracker, all contacts | Record voice note, edit draft, approve, call advice point / ICU / ACC, copy acceptance and Portal fields, tick family told, escalate, sign bedside handover |
| Advice point | No, link only | Ticket (read-only), tracker | Add a short note ("Advice given") |
| Receiving ICU doctor | No, link only (verified by phone code) | Ticket, tracker | Accept or decline, set agreed timeframe, add a note |
| Bed manager | No, link only | Ticket, tracker | Mark bed confirmed or no bed |
| Retrieval team (ACC / RFDS) | No, link only | Ticket, tracker | Mark on the way, sign bedside handover |
| Receiving ward | No, link only | Ticket, tracker | Mark arrived |
| Hospital B admin (dashboard) | Yes | List of its outgoing tickets and their status | View only |
| Western Base admin (dashboard) | Yes | Incoming tickets, bed board | Adjust bed counts |

Patients and families have no access and no data in Satchel.

### 4A.4 Transfer status (state machine)

Statuses in order. Each change is time-stamped with who did it.

| # | Status | Set by | Needs before it can be set | What happens next |
|---|---|---|---|---|
| 1 | Drafted | System, after voice note | Voice note recorded | AI fills ISBAR fields and lists gaps |
| 2 | Approved | Sending doctor | Every ISBAR section viewed; gaps filled or marked "not available" | Link becomes live; advice point and ICU see it |
| 3 | Advice sought | Sending doctor or advice point | Approved | Optional step; can be skipped |
| 4 | Accepted by ICU | Receiving ICU doctor | Approved; timeframe entered | Acceptance record (name, role, time, timeframe) ready to copy |
| 4x | Declined by ICU | Receiving ICU doctor | Approved | Prompt: send to backup referral hospital (new ticket version, same reference) |
| 5 | ACC called | Sending doctor | Accepted | Doctor ticks after the phone call; optional conference call noted |
| 6 | Bed manager notified | System | Accepted | Message with link sent; bed manager can mark Bed confirmed or No bed |
| 7 | Portal submitted | Sending doctor | Accepted | Doctor ticks after pasting pre-filled fields into the Portal |
| 8 | Family told | Sending doctor | Accepted | Reminder only; ticking it stores nothing about the family |
| 9 | Retrieval at bedside | Sending doctor and retrieval team | ACC called | Both tap; responsibility passes to retrieval team |
| 10 | On the way | Retrieval team | Retrieval at bedside | — |
| 11 | Arrived | Receiving ward | On the way | Bed count already dropped at Bed confirmed |
| 12 | Closed | System | Arrived | Clinical fields deleted; timeline kept |

Steps 5 to 8 can happen in any order once the ICU has accepted. Step 6 is automatic.

Escalation (step 9 in FR-11.4a): if the ticket sits in Approved with no acceptance for 15 minutes (demo value), or passes the agreed timeframe without Retrieval at bedside, Satchel shows a banner to the sending doctor: "Escalate?" with the escalation contact and the backup referral hospital.

### 4A.5 What the ticket holds

Example (demo data):

```json
{
  "reference": "HB-2026-0412",
  "priority": 2,
  "from": "Hospital B",
  "to": "Western Base Hospital ICU",
  "sending_doctor": "Dr Priya Shah, Emergency, Hospital B",
  "isbar": {
    "identify": "Dr Priya Shah, Hospital B ED, ref HB-2026-0412",
    "situation": "Adult 60-70, worsening shortness of breath, needs ICU",
    "background": "Known heart failure; admitted 2 days ago",
    "assessment": "Obs worsening despite treatment (latest obs entered by doctor)",
    "recommendation": "ICU bed, retrieval with ventilator support"
  },
  "gaps_flagged": ["latest obs", "allergies"],
  "needs": { "bed_type": "ICU", "equipment": ["ventilator"], "transport": "retrieval" },
  "acceptance": { "by": "Dr Lee, ICU registrar, Western Base", "at": "21:14", "timeframe": "within 2 hours" },
  "status": "Accepted by ICU",
  "timeline": [ { "status": "Drafted", "at": "21:02" }, { "status": "Approved", "at": "21:05" } ]
}
```

Never stored: patient name, date of birth, address, Medicare number, MRN, or any family details. Age is a range. The sending hospital's own reference number is the only link back to the real record.

### 4A.6 Screens for this flow

- **S9 Transfer patient (doctor phone):** record button; draft ISBAR with gaps highlighted in amber; section-by-section review; Approve button (disabled until all sections viewed); then the checklist of steps 3 to 9 with call buttons (advice point, ICU, ACC 1800 650 004), "Ask for conference call" note, copy buttons (acceptance record, Portal fields), family reminder, tracker and escalation banner.
- **S15 Transfers (hospital dashboard):** small hospitals see their outgoing tickets. The main hospital (Western Base) sees **one incoming queue for the whole area**: every ticket from Hospitals B to F, sorted by priority then time waiting, each showing the small hospital it came from, status, agreed timeframe and what's needed.
- **S14 Bed board (Western Base):** ICU 2 of 6 free; drops to 1 when Bed confirmed.
- **Link view (no account):** one page per role showing the ticket, tracker and only that role's buttons (Accept / Decline / timeframe for ICU; Bed confirmed / No bed for bed manager; and so on).

### 4A.7 Edge cases

- **ICU declines:** prompt the doctor to send to the backup main hospital; same reference, new receiving hospital, approval stays. Never to another small hospital.
- **No bed:** bed manager taps No bed; sending doctor is alerted and offered the backup.
- **Priority 1 (time-critical):** the ACC button is at the top of the ticket from step 1. The doctor can call the ACC straight away and the ICU acceptance happens alongside. Not part of the demo.
- **Nobody answers a message:** after a set time, an optional AI follow-up call (section 4.13) to the bed manager or ward; otherwise a "Call manually" button.
- **Satchel or network down:** every ticket shows the phone numbers, so the normal phone process carries on (NFR-16).

### 4A.8 What's real and what's mocked in the build

| Part | Build for the demo |
|---|---|
| Voice note to ISBAR draft and gap flags | Real (speech to text + Claude) |
| Approve, accept, statuses, tracker, links | Real (Supabase realtime) |
| Calls to advice point, ICU, ACC | Real phone dial links to teammates' phones; ACC number shown but a teammate's number used in the demo |
| Bed manager message | Real in-app message plus optional SMS |
| Patient Flow Portal | Mocked: show the pre-filled fields with copy buttons |
| AI follow-up call | Optional (ElevenLabs), only if time |

### 4A.9 Maps (Google Maps)

There are two maps. The **doctor's Hospitals tab is the map**: no list of hospital cards any more. The area map on the hospital side shows "many small hospitals, one main hospital" at a glance (diagram: `Satchel-area-map.svg`, in the same folder as this PRD).

#### Doctor Hospitals tab (S8): the page is the map

- **FR-4A.7** (P0) The Hospitals tab opens straight onto a **Google Map** of the real hospitals near the doctor, at their real locations. The old "Your hospitals" and "Explore" lists with logos are removed.
- **FR-4A.7a** (P0) Tapping a pin (or a hospital name) opens a small card over the bottom of the map: hospital name, distance, type, open shifts (count and next date), the doctor's status there, and one main button:
  - **Join** if the doctor hasn't joined (starts that hospital's checklist and opens it)
  - **Open** if already joined (protocols, checklist, first-day info)
  - a secondary **Google Maps** button opens directions to the real hospital in Google Maps
- **FR-4A.7b** (P1) Under the map, a short list of the same hospitals by distance: name, km, and "Joined" with a tick or "Join". Text only, no logos. Tapping a row selects that pin.

#### Pins: every kind looks different (5 Dec feedback)

Every pin must say what it is at a glance. All pins use the brand colours from 7.1.

| What | How it looks |
|---|---|
| **You (the doctor's base)** | A round "You" marker with the doctor's photo or initials, a Violet ring and a soft pulse. Always drawn on top of every other pin, so it's never hidden. |
| **Main (referral) hospital** | Larger pin, with a small "Main" label under it |
| **Hospital you're approved at** | Violet pin with a white tick |
| **Hospital you've joined, checklist not finished** | Violet outline pin with a clock |
| **Hospital you can join** | White pin with a Night outline and a plus |
| **Hospital with a shift request for you** | Coral pin with the number of requests; **urgent** requests use the red status colour and a lightning badge |
| **Selected pin** | Grows slightly and comes to the front |

- **FR-4A.9** (P0) A small legend sits in a corner of the map (You, Approved, Can join, Shift request, Urgent).
- **FR-4A.10** (P0) Pins never sit on top of each other. When two are close (for example the doctor's base and Orange Hospital), the map zooms to fit with padding and nudges overlapping pins apart; at low zoom, pins close together merge into a numbered cluster that splits when tapped.
- **FR-4A.11** (P0) Hospital names show on tap, not as a permanent label over other pins.

#### Area map (hospital side)

- **FR-4A.1** (P0) Area map on the main hospital's dashboard (S15) and on the doctor's Transfer screen (S9), using the same map component and pin rules.
- **FR-4A.2** (P0) The main hospital is a large Night pin with a Violet glow, labelled "Main hospital" with live ICU beds free (for example "ICU 2 of 6 free").
- **FR-4A.3** (P0) Small hospitals are smaller white pins with a Violet ring. A dashed Violet line runs from each small hospital to the main hospital. No lines between small hospitals.
- **FR-4A.4** (P0) A hospital with an open ticket shows it: the active transfer line is solid and thick, and the pin shows the ticket's status ("Accepted", "In queue"). Tapping a pin opens that hospital's card and its ticket.
- **FR-4A.5** (P1) A faint grey dotted line from the main hospital toward the city hospital, labelled "only if needed".
- **FR-4A.6** (P0) One map component in the code for every map (Hospitals tab, area map, Find a doctor).

Demo hospitals on the doctor's map (real Western NSW hospitals, approximate locations):

| Hospital | Type | Latitude | Longitude |
|---|---|---|---|
| Dubbo Base Hospital | Main (regional referral) | -32.25 | 148.60 |
| Orange Hospital | Main (regional referral) | -33.28 | 149.10 |
| Broken Hill Hospital | Regional | -31.95 | 141.47 |
| Bourke District Hospital | Small rural | -30.09 | 145.94 |
| Cobar District Hospital | Small rural | -31.50 | 145.84 |
| Walgett Hospital | Multipurpose service | -30.02 | 148.12 |

The hospital-side transfer demo keeps its fictional set (Western Base Hospital, Hospitals B to F) at these positions: Dubbo -32.2433, 148.6050; Narromine -32.2333, 148.2400; Gilgandra -31.7100, 148.6600; Wellington -32.5560, 148.9440; Warren -31.7000, 147.8350; Coonabarabran -31.2730, 149.2780; Westmead -33.8020, 150.9870.

- **FR-4A.8** (P0) Fallback: maps use Google Maps when a key is set and switch automatically to OpenStreetMap (Leaflet, already in the repo) when there's no key or Google fails to load. Pins, colours and taps behave the same on both.

Google Maps setup notes for the build:
- Needs a Google Maps JavaScript API key (Google Cloud project with billing on; the monthly free credit covers a demo).
- Put it in `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (in `.env.local` and on Vercel), never committed to the repo.
- Restrict the key by HTTP referrer to localhost and the Vercel URL, and to the Maps JavaScript API only.
- The "Google Maps" button on a hospital card uses a plain Google Maps link and needs no key.

## 5. Non-Functional Requirements

- **NFR-1** Privacy: the doctor owns their profile and chooses which hospitals see it. Location only while "Available for shifts" is on.
- **NFR-2** No patient records: transfer tickets carry no identifying details and are deleted after closing.
- **NFR-3** Security: documents encrypted in transit and at rest; role-based access (doctor, hospital admin, ambulance); every view and approval logged in an audit trail (NFR-15).
- **NFR-4** Data residency: all data is stored and processed in Australia.
  - Database, auth and file storage: Supabase in the Sydney region (ap-southeast-2). Backups stay with the project; avoid writing personal details into logs.
  - AI (Claude): through Amazon Bedrock using the Australian (au.) cross-region profile, called from Sydney, which keeps inference within Sydney and Melbourne. Not the global profile, which can route anywhere.
  - Phone numbers: Twilio with Australian regional routing (au1).
  - Gap: ElevenLabs data residency is offered only in some regions (EU, India, Singapore) and only on Enterprise, so it has no Australian option today. Mitigations: only the de-identified ticket is ever sent to ElevenLabs; its agent uses Claude on Bedrock AU as a custom LLM, so the AI reasoning stays in Australia; Zero Retention Mode so nothing is stored; recording off. Revisit if ElevenLabs adds Australia, or switch to an Australian-hosted voice provider (see Q8).
  - For the demo: only synthetic data, so residency is shown in the architecture slide.
- **NFR-5** Human in the loop: AI-extracted fields are confirmed by the doctor; approval is always by a person.
- **NFR-6** Explainability: every ranking and flag shows its reason.
- **NFR-7** Cost: a few cents of AI per document; no hospital IT integration needed to start.
- **NFR-8** Performance: pages load in under 2 seconds on a phone connection; document extraction returns in under 10 seconds.
- **NFR-9** Accessibility: large touch targets, readable contrast, plain language, works one-handed on a phone.
- **NFR-10** Responsive: doctor app designed for phone width; hospital dashboard for desktop.
- **NFR-11** Reliability for the demo: seeded demo data and a reset button, so the demo can be run again from the start.
- **NFR-12** AI calls: logistics follow-ups only, no identifying patient details spoken, no clinical advice, people make every approval, and no AI call is made until both doctors have approved.
- **NFR-13** Privacy law: designed for the Australian Privacy Principles and NSW health records law (Health Records and Information Privacy Act 2002). Doctors' documents are collected for credentialling only and shared only with hospitals the doctor chooses.
- **NFR-14** Not a medical device: Satchel is administration and logistics only (credentials, scheduling, beds, transport, calls). It never diagnoses, recommends treatment or triages patients. Protocol search only quotes the hospital's own documents with the source. Software that makes clinical recommendations can count as a medical device regulated by the TGA, so any feature like that is out of scope.
- **NFR-15** Audit trail: every tap, approval, document change, call and status change is time-stamped in an append-only log in the back end. This full log is not shown in the app; users only see a short timeline on each ticket (for example "Bed confirmed 9:42 pm").
- **NFR-16** Fallback: if the AI calls, the phone line or Satchel itself fails, every ticket shows the contact numbers with "Call manually" buttons, and the normal phone process carries on. Satchel never becomes the only way to transfer a patient.

## 6. Screens

Website
- **S1** Landing page (hero, how it works, features, Q&A, Get started)
- **S2** Choose doctor or hospital, then sign in or sign up

Doctor app (phone)
- **S3** My profile (photo, specialty, badges; every section a dropdown)
- **S4** Add or renew document (photo upload, AI-filled fields to confirm)
- **S5** Availability calendar (tap to turn days green; Available switch)
- **S6** Shift requests (one dropdown card per request; accept, decline, or renew a document first)
- **S7** Join hospital checklist (pre-filled, flagged items, protocols to read)
- **S8** Hospitals map (the whole tab is a Google Map of the real hospitals; tap a pin to see open shifts and Join; joined hospitals open their protocols and first-day info)
- **S9** Transfer patient (record voice note, review ticket, status tracker)

Hospital dashboard (desktop)
- **S10** Hospital profile editor (Required vs Optional)
- **S11** Find a doctor (map and ranked list, filters, shortlist)
- **S12** Shortlist and requests (pipeline, send request, urgent mode)
- **S13** Onboarding dashboard (Ready, Flagged, Missing; review and approve)
- **S14** Bed board (wards, free and taken, plus and minus)
- **S15** Transfers (incoming and outgoing tickets, tracker, no bed available)
- **S16** Match the week (open shifts, run matching, results)

Ambulance view (link)
- **S17** Transfer ticket for paramedics (ticket details, confirm transport, sign off bedside handover)

Build first for the pitch board: S3 My profile and S7 Join hospital checklist. Then S11 Find a doctor and S9 Transfer patient.

## 7. Design

Source: **Satchel Brand Guidelines v1.0** (Dec 2026). **Scope of the change: colours and wording only.** Keep the current UI in the GitHub repo as it is: layout, components, buttons, cards, animations and navigation all stay. Don't redesign screens.

### 7.1 Colours (swap the old teal for these)

| Name | Hex | Use |
|---|---|---|
| Night | #1B1626 | Text, icons, and any dark surface (replaces the dark teal and navy) |
| Lavender | #E4D8FB | Main light background (app canvas) |
| Peach | #FBECE4 | Warm light background (landing sections) |
| Coral | #F2896A | Accent: one highlighted word per headline, the logo smile. Darker Coral #D9603D for large words on light backgrounds |
| Violet | #6F52E6 | Brand colour on the existing buttons, links, active tab, progress bars, map pins. Lilac #A78BFA on Night |
| White | #FFFFFF | Cards |

Status badges (keep the existing badges, just these colours):

| State | Text | Fill |
|---|---|---|
| Verified | #356B17 | #E6F0D8 |
| Expiring soon | #8A5A00 | #FBEEC4 |
| Expired | #B42318 | #FBE3DF |
| Missing | #55595F | #EBE7E0 |

### 7.2 Light and dark

- **Light** is the default: Lavender or white backgrounds, white cards, Night text.
- **Dark** surfaces use Night (#1B1626) with white text and Lilac accents, never the old teal or navy.
- Replace every teal or navy gradient with a soft Lavender-to-Peach gradient (light) or Night with a faint Violet glow (dark).
- In code: change the colour tokens in `src/app/globals.css` and any hard-coded hex values (for example `from-[#0d9488] via-[#0e7490] to-[#1e3a8a]` on the Shifts cards). Nothing else.

### 7.3 Wording

- Fonts: Inter Tight (Bold, ExtraBold) for headings and big numbers; Atkinson Hyperlegible Next for all other text. Both free on Google Fonts. Replaces DM Sans.
- Less text: one short headline and at most one line under it. Remove helper sentences that don't help the next step.
- Tone: calm and plain. Short sentences, real numbers, the next step first ("Your insurance expires before this shift ends. Upload renewal."). No exclamation marks, no emoji, no "AI-powered". Sentence case, Australian spelling, dates like 14 Dec 2026.
- Never blame: "Insurance is missing", not "You failed to upload insurance".

Example on Doctor > Shifts (`src/app/doctor/shifts/page.tsx`): remove the subtitle "Requests from hospitals, with why they picked you." and shorten the "Fix before this shift" box to one line: "Insurance expires before this shift ends." Keep the existing buttons.

### 7.4 Logo

The smiling bag with the "satchel" wordmark (master files from the brand guidelines). Replaces the old map-pin logo wherever the logo appears. Don't redraw or recolour it.

### 7.5 Doctor app redesign (the new design)

This is the full spec for the doctor app redesign. Colours stay as in 7.1.

#### Goal

The doctor app has too much on every screen. Make each screen show only what the doctor needs next, with less text and fewer boxes.

#### Rules for the whole redesign

- **Colours stay exactly as they are in the repo now.** Night #1B1626, Lavender #E4D8FB, Peach #FBECE4, Coral #F2896A, Violet #6F52E6, plus the four status colours. Defined in `src/app/globals.css`. No new palette, no peach theme.
- **Keep the existing components and buttons.** Restyle by removing things, not by inventing new UI.
- **Less writing.** One short title and at most one short line under it. No helper sentences.
- **No hospital logos** on lists and cards in the doctor app. Show the hospital name in text.
- **No prices** on the home screen and shift lists.
- **Old and new design switch:** a small button in the bottom-left corner flips between the current design ("Old") and this redesign ("New"), so the team can compare. Both use the same colours. The choice is remembered in the browser. Default: Old, until the team decides.

#### 1. Home (`/doctor`)

The first thing the doctor sees must be the most important thing, not a status summary.

Keep:
- Greeting ("Good afternoon") with the date.
- Notifications bell and the doctor's profile photo in the top right.
- "Shifts near you" carousel, text only (no hospital logos, no prices).

Remove:
- The four quick buttons (Add a document, My availability, Patient transfer, Find hospitals), the whole row.
- The status card at the top ("8/8 required documents verified", the bars, "No shifts booked yet").
- Hospital logos everywhere on Home, including the shift request rows (for example Broken Hill's).
- Prices, the "All hospitals" link, "Recent updates" and the "Your profile is X% complete" nudge.

Add, at the top, **one "Do this first" card** (dark Night card, large type, one button). It shows the single most important thing, picked in this order:
1. An **urgent shift request** (for example "Broken Hill wants you for a shift", Urgent badge, "Emergency · Fri 11 Dec", button **Review**).
2. An **expired** document ("Indemnity has expired", button **Renew**).
3. Any other shift request, then a document expiring within 30 days, then an unfinished hospital checklist.
4. If nothing needs the doctor: their **next shift** (day in large type, hospital, hours).
5. If no shift is booked: "Ready to work", "3 shifts near you" in large type, and "Hospitals can see you" or "Hidden from hospitals".

Under it, **"Also needs you"**: the rest of the list, text only, each row with a coloured dot (red urgent or expired, amber expiring, violet new), one line of detail and one button.

At the bottom, one small card replaces the old status card: the **Open to shifts** switch and one line "8 of 8 required documents verified", which opens the profile.

#### 2. Shifts (`/doctor/shifts`)

- Every pending shift request is its own **dropdown card**, stacked, so the doctor can scan several at once. Demo data has at least 3 pending requests from different hospitals (Bourke, Broken Hill, Cobar).
- **Closed** (default): the dark header only: shift date and hours, the hospital name, town and distance, the **Urgent** badge if urgent, and a chevron.
- **Tap to open**: the reason from the hospital in one line (for example "Emergency. Night ED cover, sick leave in the roster.") and two buttons, **Decline** and **Accept**. Tap the header again to close it.
- If a required document expires before that shift, the main button reads **"Renew Indemnity"** (or the document's name) instead of Accept. No extra box explaining it.
- No hospital logos.
- Remove: the subtitle, the "Why you" box, the "Fix before this shift" box and the "Accept anyway and fix it in the checklist" link.
- Decline removes the card with a short animation. Accept moves it to "Earlier" as Accepted.
- Keep the "My calendar" button in the header.

#### 3. Hospitals tab becomes a map (`/doctor/hospitals`)

- **The page is the map.** It opens straight onto a **Google Map** of the real hospitals (section 4A.9), with OpenStreetMap as the fallback when there's no Google key.
- Pins follow the table in 4A.9: a clear **"You"** marker for the doctor's base that is always on top; the main hospital larger; approved, joined, can-join and shift-request hospitals each look different; urgent requests stand out. A small legend in the corner. No overlapping pins.
- Tapping a pin opens a card over the bottom of the map: name, distance, open shifts, status, and **Join** (or **Open** if already joined), plus a **Google Maps** button for directions.
- Under the map, a short list of the same hospitals by distance (name, km, Joined or Join). No logos.
- Remove the old "Your hospitals" and "Explore" lists with crests.

#### 4. Profile (`/doctor/profile`)

- Keep the header (photo, name, specialty, Verified badge, years, hospitals, verified docs).
- Turn every section into a **dropdown** (accordion) that starts closed and shows the title, a count and a one-line summary:
  - About (first line of the bio)
  - Experience · 3 ("Locum Emergency Physician, Cobar District Hospital · +2 more")
  - Education · 2
  - Skills and procedures · 8 (first three skills)
  - Licences and certifications ("12 of 12 verified")
- Tap the title to open or close. Edit and Add buttons stay on each section's header, so they work open or closed.
- "Profile strength" becomes a one-line row above the sections, not a card. Tapping it opens the next missing document.

#### 5. Everything else

- Messages tab: not needed for the demo. Hide it in the new design. Shift details arrive as notifications.
- Patient transfer is no longer a Home button. It stays reachable from a button on the main hospital's page and from "Needs you" when a transfer is in progress.

#### Review checklist (from screenshots, 5 Dec)

- [ ] Home: the row of four buttons (Add a document, My availability, Patient transfer, Find hospitals) is gone completely.
- [ ] Home: the "8/8 required documents verified" card is no longer first. The first thing on screen is the most important action (urgent shift request, expired document), else the next shift, else shifts near you.
- [ ] Home: no hospital logos (for example on the Broken Hill emergency request), text only.
- [ ] Shifts: each request is a dropdown card. No "Why you" box and no "Fix before this shift" box.
- [ ] Hospitals: the page is a Google Map of the real hospitals. Tapping a hospital shows Join.
- [ ] Map: the doctor's base is a clear "You" marker on top; each kind of pin looks different; a legend explains them; no pins overlap.
- [ ] Profile: Experience, Education and every other section are dropdowns.

#### 6. Build order

1. Home (done first, simplest win).
2. Shifts with several requests.
3. Profile dropdowns.
4. Hospitals map (Google Maps, pins and legend).
5. Hide Messages.

Each step goes behind the Old/New switch, so the old design keeps working.

#### 7. Done when

- Every screen above matches this list in the New design.
- The Old design looks exactly like the repo does today.
- `pnpm build` passes and the demo can be clicked through: Home ("Do this first") → Shifts (open a dropdown, accept one, decline one) → Hospitals map (tap a pin, Join) → Profile dropdowns.

## 8. DATA MODEL (simplified)

Doctor: id, name, photo, specialty, years_experience, ahpra_number, available (bool), location (only while available), preferences
Document: id, doctor_id, type, file_url, extracted_fields, issuer, expiry_date, status, last_checked
AvailabilityDay: doctor_id, date, status (free or busy), busy_hours
Hospital: id, name, address, district, type, level (small, regional referral, city), referral_hospital_id, backup_referral_ids, beds, services, contacts, first_day_info
TransportProvider: id, name (NSW Ambulance ACC, RFDS), phone
Requirement: hospital_id, document_type, required (bool)
Protocol: id, hospital_id, title, file_url, must_acknowledge (bool)
Shift: id, hospital_id, specialty, start, end, rate, reason, urgent
ShiftRequest: id, shift_id, doctor_id, status, match_score, match_reason
Checklist: id, doctor_id, hospital_id, items, status (ready, flagged, missing, approved), approved_at, scope_review_due
ChangeEvent: id, doctor_id, type (renewed, expired, register_change, scope_change, hospital_service_change), details, sent_to_hospitals, created_at
Ward: id, hospital_id, name, bed_type, total_beds, free_beds
TransferTicket: id, from_hospital_id, to_hospital_id, transport_provider_id, reference_number, urgency (time-urgent or not), age_range, problem, needs, transport, status, timeline, created_at, closed_at
Call: id, ticket_id, party (doctor, bed manager, paramedics, ward nurse), made_by (person or AI), to_number, outcome, created_at
SignOff: id, ticket_id, step (accept, bedside handover, arrived), signed_by, created_at
AuditLog: actor, action, target, timestamp

## 9. Ai Components

- **AI-1** Document extraction: photo or PDF in, structured fields and expiry date out. Doctor confirms.
- **AI-2** Requirement mapping: match profile documents to each hospital's requirements and flag gaps.
- **AI-3** Protocol search: answers only from that hospital's PDFs, with source and page; "not found" if no source.
- **AI-4** Voice to transfer ticket: speech to text, then structured ticket with identifying details removed.
- **AI-5** Match reasons: turn the score breakdown into a one-line explanation.
- **AI-6** Follow-up calls: ElevenLabs agent that rings the bed manager or ward if a message isn't acknowledged, reads the de-identified ticket, asks for a yes or no, and returns the outcome to the tracker.
- **AI-7** Gap check: when drafting the handover, the AI lists missing items for the doctor to fill. It flags gaps only; it never suggests treatment.
- **AI-8** Portal pre-fill: maps the approved ticket onto the Patient Flow Portal transfer request fields for the doctor to check and submit.

Matching itself (score and Gale-Shapley) is deterministic code, not AI, so it is explainable and repeatable.

## 10. SUGGESTED TECH STACK (team to confirm)

- Frontend: Next.js and Tailwind, deployed on Vercel
- Backend and database: Supabase in the Sydney region (Postgres, auth, file storage, realtime for ticket status and bed counts)
- AI: Claude on Amazon Bedrock with the Australian cross-region profile (Sydney and Melbourne) for document extraction, requirement mapping, protocol search and ticket structuring; a speech-to-text service for voice notes (Australian-hosted where possible)
- Phone calls: ElevenLabs Agents with a Twilio number on Australian routing (au1), using Claude on Bedrock AU as the agent's custom LLM
- Maps: Google Maps JavaScript API for every map (the doctor's Hospitals tab, the area map and Find a doctor), with OpenStreetMap through Leaflet as the keyless fallback (see 4A.9)
- Matching: Gale-Shapley implemented in TypeScript
- Repo: GitHub, satchel

## 11. DEMO SCRIPT (fictional data)

1. Landing page, Get started, choose Hospital.
2. Hospital B searches "Emergency, within 100 km, free Monday". Dr Priya is ranked first, with the reason shown.
3. Hospital B sends a request with a reason.
4. Switch to Dr Priya's phone. An amber warning: her insurance expires before the shift ends. She snaps the renewed certificate; it turns green.
5. She accepts. The Hospital B checklist fills itself in; she reads two required protocols and submits.
6. Hospital B's dashboard shows her as Ready. Admin approves in one click.
7. Fast-forward to September. Satchel reminds Priya her Ahpra renewal is due by 30 September. She renews, the register re-check comes back clean, and Hospital B and her other hospitals get the updated file without a single email.
8. "Match the week" fills three hospitals' shifts at once.
9. Monday night a patient gets worse at small Hospital B (urgent, Priority 2). Priya records a 30-second voice note; the AI drafts the ISBAR handover and flags that the latest obs are missing. She adds them, reads it through and approves. The advice point and the ICU at the referral hospital get the same link; the ICU doctor accepts in the app and agrees a 2-hour timeframe. Priya calls the ACC, and it's a 2-minute call because everything is already written. The bed manager gets a message, the Patient Flow Portal request is pre-filled for her to submit, and a prompt reminds her to call the family. Everyone watches the tracker move; the ICU bed count drops by one.
10. Close: "Approval stays with the hospital. Keeping it current is on us." 3 to 5 hours of paperwork becomes about 10 minutes, weeks become days, and 5 to 8 calls become one ticket.

## 12. Build Plan For Saturday

Morning
- Set up repo, Supabase, auth, seeded demo data
- Build S3 My profile and S7 Join hospital checklist (P0)
- Document upload with AI extraction

Midday
- S11 Find a doctor with map, ranking and reasons
- Shift requests, accept or decline, expiry warning
- S13 Onboarding dashboard and approve

Afternoon
- S9 Transfer tickets and tracker, S14 bed board, S17 ambulance view
- ElevenLabs AI calls (bed manager, paramedics, ward nurse)
- Landing page with Q&A
- Match the week (if time)
- Run the demo end to end twice, then pitch practice

Semi-finals around 3 pm, finals around 5 pm.

## 13. Risks And Mitigations

- **R1** "This already exists" (Mercury eCredential, Equifax eCredential). Mitigation: Mercury is a compliance tool locked inside each hospital group. Satchel belongs to the doctor, works across all of them, and adds discovery, protocols and transfers.
- **R2** Incumbents copy the feature. Mitigation: a two-sided network of doctors and hospitals is harder to copy than a feature.
- **R3** Patient data concerns. Mitigation: no patient records stored; tickets de-identified and deleted after closing.
- **R4** AI misreads a document. Mitigation: doctor confirms every field; admin reviews flags; committee decides.
- **R5** Bed counts out of date. Mitigation: "No bed available" button moves the ticket on; later, read counts from existing bed systems.
- **R6** Live location feels invasive. Mitigation: opt-in switch, off by default, doctor controls it.
- **R7** Too much to build in one day. Mitigation: P0 first; screens S3 and S7 are the minimum demo.
- **R8** "Hospitals still have to re-check doctors, so it isn't one-time." Mitigation: we agree. The decision stays with each hospital; Satchel keeps the evidence current so re-checks and scope reviews take minutes, not weeks.
- **R9** "An AI phoning people in an emergency is risky." Mitigation: doctors make every clinical call (advice point, ICU, ACC); both doctors must approve before anything is sent; the AI only follows up unanswered logistics messages, reads de-identified details, never gives clinical advice, and never approves; unanswered calls fall back to a manual button.
- **R10** Each state runs transfers differently. Mitigation: referral pathways and transport providers are set per hospital, so other states are configuration; the demo follows NSW.
- **R11** Order of steps in an emergency. Mitigation: the flow follows NSW policy for urgent (Priority 2) cases; the ACC number is on every ticket from the start, so the doctor can call it at any point, and a time-critical case can go straight to the ACC.

## 14. Open Questions

- **Q1** Go-to-market: start with rural locums, since each brings many hospitals?
- **Q2** Pricing model (later): per hospital subscription or fee per booking?
- **Q3** Final tech stack and who builds which screens.
- **Q4** Which specialties and hospitals to seed in the demo data.
- **Q5** Confirm the scope review period (5 years per one NSW health district's procedure) in the national standard, and how it differs by state.
- **Q6** Which real numbers the AI calls in the demo (teammates' phones) and whether to show the call transcript on screen.
- **Q7** How transfers and retrieval work in other states (for example Queensland's own retrieval service) before going beyond NSW.
- **Q8** ElevenLabs has no Australian data residency: accept the de-identified-only approach, ask ElevenLabs about Australia, or use an Australian-hosted voice provider for production.
- **Q9** Confirm the flow with Dr Anu, including how it changes for time-critical (Priority 1) cases and which Portal fields to pre-fill.
