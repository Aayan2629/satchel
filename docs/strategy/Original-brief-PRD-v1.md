# Satchel: product spec (PRD)

Hacks of Kindness, rural healthcare brief (challenge owner: Dr Anu G). Product name: **Satchel** (final). The concept is "LinkedIn for Doctors". The name answers Dr Anu's line "nothing stays with the doctor": now everything travels with them, in their Satchel. Written Fri 4 Dec 2026, for the build on Sat 5 Dec.

## One-liner

A portable, verified profile that belongs to the doctor and works across every hospital. Doctors stop re-doing the same paperwork at each new site, and hospitals can find and onboard the right doctor fast.

## The problem (from the brief)

- Credentialling takes 3 to 5 hours of paperwork and 2 to 4 weeks of approval, repeated from zero at every hospital.
- Each hospital has its own protocols, spread across hundreds of PDFs (1,000+ at one hospital).
- Dr Anu has worked across 30+ facilities, so he has paid this cost 30+ times.
- Root cause, in his words: nothing stays with the doctor.
- His measure of success: time to first shift.

## Users (MVP is two entities only)

1. **Doctor**, especially rural locums who move between hospitals.
2. **Hospital**, represented by its credentialling or medical admin officer.

Patients are not users and have no accounts. Patient transfers are handled as tickets between hospitals that hold no patient records (see feature 7).

## Core features

### 1. Doctor profile (the "LinkedIn profile")

- Upload documents once: Ahpra registration, photo ID, medical indemnity insurance, plus any extra documents a hospital asks for.
- AI reads each document and fills in the fields: name, registration number, specialty, issuer, expiry date.
- Registration is checked against the public Ahpra register (mocked with sample data in the demo).
- Each document shows a status: verified, expiring soon or expired.
- Expiry alerts, for example "Your indemnity insurance expires in 21 days".
- Availability and location, used by hospital search.

### 2. Hospital page (the "LinkedIn company page")

- Hospital name, location and the onboarding requirements it needs from every doctor.
- The hospital's protocol library (sample PDFs), searchable like a wiki.
- Protocols a new doctor must read and acknowledge before starting.

### 3. Join a hospital (the hero flow)

- The doctor taps "Join Hospital B".
- An onboarding checklist opens, already filled in from the profile.
- Anything missing or expiring is flagged, for example the insurance certificate.
- The doctor fixes the flagged item and acknowledges the required protocols.
- The doctor submits one complete pack.

### 4. Hospital admin dashboard

- A list of doctors joining, each marked ready, flagged or missing items.
- Opening a pack shows the verified documents, with only the flagged items to review.
- The admin approves. The credentialling committee still makes the final decision, because the law requires a human sign-off.

### 5. Protocol search

- The doctor asks a question in plain words and gets a short answer with the source page from that hospital's PDFs.
- If no source is found, it says "not found" instead of guessing.

### 6. Doctor discovery (the business model)

- A hospital searches doctors by specialty, distance and availability.
- It sends a request such as "Can you cover next Monday?"
- When the doctor accepts, the "Join a hospital" flow starts automatically.

### 7. Transfer tickets (hospital to hospital, no patient records stored)

The brief says moving one sick patient takes 5 to 8 phone calls, with the doctor repeating the same story on every call. A transfer ticket replaces those calls.

How it works:
- The doctor taps "Transfer patient". The app already knows the hospital's referral hospital, retrieval service and on-call specialists from the hospital pages.
- The doctor records one short spoken summary. AI turns it into a structured ticket and removes names, dates of birth and other identifying details.
- The ticket holds only what's needed to arrange the move: urgency, age range, the main problem, what's needed (for example an ICU bed, a ventilator or a specialty) and the transport needed. The patient is referred to only by the sending hospital's own reference number.
- It goes to everyone at once: the specialist at the receiving hospital, the retrieval or ambulance team, and the nurses.
- A shared status bar shows progress: Requested, Accepted by specialist, Bed confirmed, Transport booked, On the way, Arrived, Closed.
- If nobody accepts within a set time, it escalates to the next hospital or the on-call contact.
- The full medical record stays where it already lives (the hospital's own records system and My Health Record). We never store it.
- Once the patient arrives, the ticket is closed and its clinical details are deleted, keeping only the timeline for reporting (how long it took and how many steps).

Why this keeps friction and risk low:
- One ticket instead of 5 to 8 calls, and the story is told once.
- Everyone sees the same information at the same time.
- No patient records means little data to store, a much smaller privacy risk, and no need to connect to hospital records systems to start.

How to say it in the pitch: "We don't move patient records. We move the request, and the records stay safely where they already are."

## Website and look

### Landing website
- A clean, Vercel-style landing page: big bold type, lots of white space, one teal accent colour.
- Explains the whole product, with the Q&A (from the judge question bank) at the bottom.
- A **Get started** button asks "Are you a doctor or a hospital?", then sign in or sign up.
- Web browser first, for everything. An iPhone app comes later.

### Look and feel
- White background, teal accent, rounded cards, smooth transitions.
- LinkedIn-style header with the name at the top and a scrolling feed below.
- Doctor side: big photo, green verified badges, and an "Available" toggle at the top.
- Hospital side: split screen, with the map and ranked doctors on the left and beds and transfer tickets on the right.

### Name and logo (final)
- **Name:** Satchel.
- **Logo:** a map pin with a doctor's bag (satchel) and medical cross inside: doctors, wherever they're needed. Files are in the Logos/Final folder (app icon, mark, light and dark lockups, SVG and PNG).
- **Wordmark:** "satchel" in lowercase, DM Sans Bold, tight letter spacing.
- **Colours:** Teal #0F766E (main), Bright teal #14B8A6 (accent and gradients), Deep #0A2E2C (text and dark backgrounds), Cream #F6F4EF (soft backgrounds), white.
- **App icon:** white pin on a teal gradient (#14B8A6 to #0F766E) rounded square.

## Doctor availability calendar

- Doctors don't keep their own calendar; the hospital makes the roster. So the app has a simple calendar section.
- Every day starts white. The doctor taps a day to turn it green, meaning free. Tapping again turns it back.
- For part-day availability, they open the day and block out the hours they're busy.
- Shifts booked through the app block out that time automatically.
- Hospitals only ever see free (green) or busy (grey), never why.
- Later: read rosters straight from hospital rostering systems.

## Finding and booking a doctor (hospital side)

1. **Search** by specialty, for example radiology, haematology or cardiology, plus dates, distance and credential status.
2. **Browse** a scrolling list of doctor profile cards, each showing their availability for the dates searched and the match score with its reason.
3. **Shortlist:** save the doctors they like to a pipeline (shortlist) for this shift.
4. **Request:** tap "Request" to send a shift ticket to the doctor's phone with the dates, hours, specialty and a short reason, for example "ED cover for the weekend, our usual doctor is on leave". A reason is required.
5. **Urgent:** the hospital can send the request to its top three at once. The first to accept gets the shift, and the others are told it's been filled.
6. **Doctor responds:** accept or decline in one tap. If nobody accepts in a set time, the hospital is prompted to try the next doctors on the shortlist.
7. **Accepted:** the shift goes into both calendars and the onboarding checklist starts automatically.

## The onboarding checklist

Everything a hospital needs from a doctor before they can start. When a doctor accepts a shift or joins a hospital:
- Each requirement (registration, ID, insurance, immunisations, the hospital's training modules and so on) is ticked off automatically from the doctor's profile.
- Only what's missing or about to expire is shown to the doctor to fix.
- The hospital admin sees the doctor as ready, flagged or missing items, and approves.

## Expiry alerts

- Every document with an expiry date is tracked.
- Reminders at 90, 60, 30 and 7 days before expiry, by push notification and email.
- The document's badge turns amber when it's expiring soon and red once it has expired.
- One tap from the alert opens the upload screen. The doctor snaps a photo of the renewed document, and AI reads the new expiry date.
- **Checked against shifts:** when a shift is requested, the app checks that every required document is still valid until the shift ends. If something will expire before then, both the doctor and the hospital see a warning before they accept.
- If a required document expires, the doctor shows as "Not ready" for new shifts until it's renewed, and hospitals they're joined with see the change on their dashboard.

## How the best doctor is chosen (matching)

Two layers:

1. **Match score (every request).** Each available doctor gets a score for the shift, made of:
   - specialty and scope of practice match
   - distance and travel time
   - availability (now, or next available)
   - credentials already verified (ready to start)
   - has worked at this hospital before
   - this hospital's training already done
   Hospitals can adjust the weights, for example distance matters more for an urgent shift. The UI always shows **why** a doctor came top ("Emergency, 40 km away, already credentialled here"), so it's explainable, not a black box.

2. **Stable matching (many shifts at once).** When several hospitals need cover in the same week, we use the Gale-Shapley deferred acceptance algorithm. Hospitals rank doctors by match score, doctors rank shifts by their own preferences (pay, distance, dates), and the algorithm finds a matching where no hospital and doctor would both rather swap. It's the economics behind the US medical residency match, and the work on it won the 2012 Nobel Prize in Economics (Roth and Shapley).

Demo: show one hospital's ranked list with the reasons, then one "match the week" button that fills three hospitals' shifts at once.

## UI: two separate apps

### Doctor app (phone)
- A LinkedIn-style profile: big photo, name, specialty, years of experience, verified badges, and current town when sharing is on.
- Documents shown as tiles with green (verified), amber (expiring soon) or red (expired or missing) badges.
- A progress bar split into **Required to work** and **Optional**, so the doctor always knows the minimum they must finish. Optional items never block anything.
- Low-friction onboarding, copied from LinkedIn's step-by-step style: one question per screen, upload a photo of a document and AI fills in the fields, the doctor only confirms. They can skip optional steps and come back later.
- An **Available for shifts** switch. When it's on, the doctor's live location is shared with hospitals. When it's off, nothing is shared.
- Tabs: Profile, Hospitals (ones they've joined, with protocols), Shift requests, Transfers.

### Hospital dashboard (computer)
- Its own editable hospital profile, with the same low-friction onboarding and the same Required vs Optional split.
- **Find a doctor:** a map (Apple Maps, through the Apple Developer Program, which the team already has access to) showing available doctors, with profile cards beside it.
- Search and filter by specialty, distance, availability date and credential status.
- **Best match ranking:** doctors are ranked for the task at hand. "Available now" is highlighted first, then "available next", scored on:
  - specialty and scope of practice matching what's needed
  - distance and travel time
  - credentials already verified (ready to start, versus needing paperwork)
  - has worked at this hospital before
  - the hospital's mandatory training already done
- Admin dashboard: doctors joining, each marked ready, flagged or missing items.
- Bed board and incoming transfers (see below).

## Live location

- Shared only while the doctor has **Available for shifts** switched on. This matters most for rural locums, who move between towns.
- Hospitals see where available doctors are right now, so they can find the closest one.
- Turn it off and the doctor disappears from the map.
- Privacy answer for judges: the doctor controls it, it's opt-in, and it's off by default.

## Beds: who's free, who's taken

### What hospitals use today
Hospitals already track beds in their own patient flow systems:
- **NSW:** the Patient Flow Portal, NSW Health's statewide system for bed management and care coordination. It takes live patient data from each hospital's patient administration system.
- **Queensland:** SystemView (Healthcare Logic), in every Queensland public hospital and also used in SA, Tasmania and Victoria. CSIRO's Patient Admission Prediction Tool forecasts bed demand.
- **Private and other hospitals:** Telstra Health Kyra Flow and Patient Flow Manager (used by Epworth), Alcidion Miya Flow (ACT Health, Alfred Health) and TeleTracking.
- National standard to follow: the Australian Digital Health Agency points to the IHE Bed Management (BED) profile.

### How we handle it
- **Demo:** a simple bed board the hospital updates itself. Each ward shows free and taken beds, for example "ICU: 2 of 6 free", with plus and minus buttons. When a transfer ticket reaches "Bed confirmed", the count drops by one automatically. When a patient is discharged, staff tap plus.
- **Later:** read bed numbers from the hospital's existing system (Patient Flow Portal, SystemView, Kyra Flow and so on) so nobody updates it by hand. We only need counts per ward, never patient details.
- When a doctor creates a transfer ticket, the app shows nearby hospitals with the right bed type free, so the ticket goes to one that can actually take the patient.

## What the doctor uploads (where the 3 to 5 hours go)

The time goes on digging up documents, filling in long forms by hand, chasing referees and redoing online training at every hospital. The exact list varies by hospital. This is what Australian hospitals usually ask for, and the profile should hold all of it.

### Core credentials
- Ahpra registration, including any conditions or undertakings
- Primary medical degree
- Specialist college fellowship (or training program status)
- Medical indemnity insurance certificate
- Up-to-date CV
- Two or three recent referees, often each with a form to fill in

### Identity and right to work
- Passport or driver's licence
- Proof of citizenship, or visa and work rights
- Photo for the ID badge

### Checks
- National Police Check
- Working With Children Check

### The underrated ones (biggest time savers in the pitch)
- Immunisation evidence: hepatitis B serology, MMR, chickenpox, whooping cough, flu, COVID and TB screening. Doctors often have to hunt these down.
- Life support certificates such as ALS or APLS
- Mandatory online training: hand hygiene, fire safety, manual handling, child protection, cultural safety. These alone can take hours and are redone at every hospital.
- Scope of practice request: every procedure they want approval for, sometimes with a logbook
- CPD records
- Medicare provider number for that location, and prescriber details
- Declaration about complaints, conditions or health issues

### Admin at the end
- Tax, super, bank and contract forms
- Requests for access to the hospital's medical records system

Each item in the profile has: the file, the fields AI pulled out, an expiry date where there is one, and a status (verified, expiring soon, expired or missing).

## What the hospital adds

### Basics
- Name, address, and which local health district or private group it belongs to
- Type and size: for example a small rural hospital or a larger regional base hospital, and number of beds
- Services and specialties on site, and what level of emergency care it provides
- Key contacts: medical administration, the credentialling officer, the director of medical services, and after-hours contacts

### Onboarding requirements
- The exact list of documents it requires (picked from the doctor list above)
- Which credentials it accepts from other hospitals (mutual recognition)
- Credentialling committee meeting dates, and whether there is a fast-track pathway for temporary or emergency cover
- Scope of practice templates: which procedures can be done at this site
- Mandatory training modules for this hospital
- Immunisation requirements
- Orientation pack

### Clinical information
- Protocol library (its own PDFs), searchable
- Protocols a new doctor must read and acknowledge before starting
- Local escalation pathways: who to call when a patient gets worse
- Referral hospital, and retrieval and transfer contacts
- What's available and when: pathology, imaging, theatres, specialist on-call, telehealth support
- Medicines kept on site

### The underrated, practical stuff (what locums actually ask)
- Which medical records system it uses, and how logins get set up before day one
- Pager and phone numbers, ward extensions
- Rosters, shift times, on-call expectations and handover times
- Accommodation for visiting doctors, travel and flights, car hire, distance from the airport
- ID badge, access cards, keys and parking
- Wi-Fi, where to eat, dress code
- Local emergency codes and the evacuation map
- Interpreter services, the local Aboriginal health service and cultural information
- The nearest town and what's there

### For discovery
- Open shifts: dates, specialty needed, and rates
- Preferred doctors (ones who have worked there before)

## Screens

Doctor side:
1. My profile (documents and their status)
2. Join Hospital B (onboarding checklist)
3. Protocol search
4. Shift requests inbox
5. Transfer patient (voice note to ticket, plus status tracker)

Hospital side:
6. Hospital page
7. Admin dashboard
8. Find a doctor
9. Incoming transfers (accept, confirm bed, track)

**For the pitch board, finish these two first:** My profile, and Join Hospital B. They show the before and after most clearly. Add Find a doctor if there's time.

## Demo story (fictional data)

1. Dr Priya, a rural locum, already has a verified profile from her last hospital.
2. Hospital B searches for "emergency, within 100 km, free Monday" and finds her. She accepts.
3. She taps "Join Hospital B". The checklist is already filled in, and one item is flagged: her insurance expires next month.
4. She uploads the renewed certificate and it's verified.
5. She acknowledges Hospital B's two required protocols.
6. The admin dashboard shows her as ready. The admin approves in one click.
7. On Monday night a patient gets worse. She taps "Transfer patient" and records one 30-second summary.
8. A ticket goes to the referral hospital's specialist, the retrieval team and the nurses at once. The tracker moves from Accepted to Bed confirmed to Transport booked.
9. Result: 3 to 5 hours of paperwork drops to about 10 minutes, she starts on Monday instead of in 2 to 4 weeks, and a transfer takes one ticket instead of 5 to 8 calls.

## Where AI is used

- Reading uploaded documents and pulling out fields and expiry dates.
- Turning a spoken transfer summary into a structured ticket with identifying details removed.
- Matching profile data to each hospital's different form fields.
- Protocol search with answers that cite the source page.
- Flagging what is missing or about to expire.

## Data

All synthetic: fake doctors, sample hospitals and sample protocol PDFs. No real patient data and no real doctor data.

## Non-functional requirements

- Privacy: the doctor owns the profile and chooses which hospital sees it, with consent for each share.
- Security: documents encrypted at rest and in transit. Every view and approval goes into an audit log.
- Data stays in Australia (a design goal; not built for the demo).
- Low running cost: a few cents of AI per document.
- Accessible and simple: large touch targets, plain language, works on a phone.
- Compliance controls are mentioned in the pitch, not demoed.

## Competitors and our answer

- Mercury eCredential: a portable clinician profile, used by most state health departments and Ramsay.
- Equifax eCredential: a clinician profile shared with health services.
- Others noted by the team: Seagull, HealthStream, Cgov.
- **Our answer:** Mercury is a compliance tool locked inside each hospital group. Ours belongs to the doctor and works across all of them, and it adds discovery, so hospitals can find and book doctors, not only check them.

## If judges ask (in the deck, not the demo)

- **"Isn't patient data risky?"** Tickets carry no identifying details and are deleted once the transfer closes. Full records stay in the hospital's own system and My Health Record. Sharing full records would need patient consent, which is a later step.
- **"Couldn't Mercury just add this?"** That's a real risk. Discovery and the doctor-owned network are harder to copy than a feature.
- **Full compliance:** controls are designed in from day one, and full certification would follow a pilot.

## How it scores against the rubric (out of 50)

- Usefulness (10): a real, costly problem straight from the challenge owner.
- Viability (10): no patient data, no hospital IT integration needed to start, cheap to run.
- Technical (10): working document reading, verification, checklist and protocol search.
- Business (10): hospitals pay for discovery and fast onboarding, instead of locum agency fees.
- Innovation (5): the doctor-owned, cross-hospital layer.
- Sustainability (5): rural hospitals can get cover faster, which keeps rural care running.

## Open questions for Saturday

- Go-to-market: how do we fill the first profiles? (Suggestion: rural locums first, because each one brings many hospitals with them.)
- Final product name.
- Pricing: per hospital, or a fee per successful booking?
- Tech stack and who builds which screen.
