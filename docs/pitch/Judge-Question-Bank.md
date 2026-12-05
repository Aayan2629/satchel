# Judge question bank: Satchel

The likely questions for the 4 to 5 minutes of Q&A after our 3-minute pitch, grouped by judging criterion (total 50 points), with our answers.

## Innovation (5 points): does it meaningfully improve on current alternatives?

**Doesn't this already exist? Mercury eCredential does portable profiles.**
Mercury is a compliance tool locked inside each hospital group. Ours belongs to the doctor and works across all of them. We also add what they don't do: finding and booking doctors, protocols that travel with the doctor, and transfer tickets.

**What's actually new here?**
One doctor-owned profile that does three jobs: credentialling, finding work, and coordinating transfers. Today those are separate phone calls, forms and systems.

**Couldn't Mercury or Equifax just add this as a feature?**
That's a real risk. But a two-sided network of doctors and hospitals is much harder to copy than a feature. Every doctor who joins makes the platform more useful to every hospital.

## Usefulness (10 points): real user need, material problem?

**How do you know this is a real problem?**
It comes straight from Dr Anu, who has worked across 30+ facilities: 3 to 5 hours of paperwork and 2 to 4 weeks of approval at every hospital, 1,000+ protocol PDFs at one site, and 5 to 8 phone calls to transfer one patient.

**Where do the 3 to 5 hours actually go?**
Digging up documents, filling the same details into different forms, chasing referees, finding immunisation records, and redoing the same online training modules at every hospital.

**Who benefits most?**
Rural locum doctors who move between towns, and small rural hospitals that need cover now, not in a month.

## Viability (10 points): scalable, cost-effective, easy to adopt?

**Do hospitals need to change their IT systems?**
No. To start, the hospital just receives a complete, verified pack and a dashboard. Integrations with existing systems come later.

**What does it cost to run?**
A few cents of AI per document. No patient records are stored, so storage and security costs stay low.

**How do you get the first users?**
Rural locums first. Each one works across many hospitals, so every doctor brings several hospitals with them.

**How do you keep bed numbers accurate?**
For the demo, hospitals update a simple bed board, and it updates itself when a transfer is confirmed. Later we read counts from the systems they already use: the Patient Flow Portal in NSW, SystemView in Queensland, and Kyra Flow, Alcidion or TeleTracking elsewhere. We only need counts per ward, never patient details.

**What if a bed board is wrong and a ticket goes to a full hospital?**
The receiving hospital taps "No bed available" and the ticket moves straight to the next hospital on the list.

## Technical (10 points): what's built, and is the vision feasible?

**What algorithm decides which doctor is best?**
Two layers.
1. **Match score:** every available doctor is scored on specialty and scope of practice, distance, availability, verified credentials, whether they've worked at the hospital before, and whether they've done its training. Hospitals can change the weights. The app always shows why a doctor came top.
2. **Stable matching:** when many shifts need filling at once, we use the Gale-Shapley deferred acceptance algorithm. Hospitals rank doctors and doctors rank shifts, and it finds a match where no hospital and doctor would both rather swap. It's the economics behind the US medical residency match, and the work won the 2012 Nobel Prize in Economics.

**Why not just let AI pick?**
Because hospitals need to trust and explain the choice. A clear score plus a proven matching algorithm is explainable. A black box isn't.

**Where is AI used?**
Reading uploaded documents and pulling out the details and expiry dates, filling each hospital's forms, protocol search that shows the source page, and turning a spoken transfer summary into a ticket with identifying details removed.

**What if the AI reads a document wrong?**
The doctor confirms every field before it's saved, and the hospital admin still reviews flagged items. The credentialling committee always makes the final decision.

**How is registration verified?**
Against the public Ahpra register. In the demo this is mocked with sample data.

**What did you actually build today?**
Two apps: a phone app for doctors (profile, documents, availability, join a hospital, transfers) and a desktop dashboard for hospitals (map, ranked doctors, onboarding dashboard, bed board, incoming transfers).

## Business (10 points): could it be implemented and attract support or funding?

**Who pays?**
Hospitals and health districts, because faster onboarding and finding doctors directly saves them time and locum agency fees. Doctors use it free.

**Who would fund or support it?**
Rural health districts, rural doctor workforce agencies and locum agencies. Australia's GP groups have already called for a national database of doctors' credentials, which shows the demand is there.

**What's the path to a pilot?**
One rural health district, a handful of locums, and one referral hospital for transfers. Measure time to first shift and calls per transfer before and after.

## Sustainability (5 points): lasting social impact, will it endure?

**What's the social impact?**
Rural hospitals get cover faster, so rural patients aren't left without a doctor and sick patients get moved sooner.

**Will it last beyond the hackathon?**
Yes. The network grows as doctors and hospitals join, and every new member makes it more useful. Dr Anu is a real user who would pilot it.

## Privacy and safety (comes up under several criteria)

**Can hospitals track doctors all the time?**
No. Location is only shared while the doctor has "Available for shifts" switched on. It's off by default and the doctor controls it.

**Are you storing patient data?**
No. Transfer tickets carry no names or identifying details, only what's needed to arrange the move. Full records stay in the hospital's own system and My Health Record. Tickets are deleted once the transfer closes. In one line: we don't move patient records, we move the request.

**Who sees a doctor's documents?**
Only hospitals the doctor chooses to join or share with. Every view and approval is logged.

**Is this compliant with Australian health rules?**
Privacy and security controls are designed in from day one (consent, encryption, audit log, Australian data storage). Full certification would follow a pilot.
