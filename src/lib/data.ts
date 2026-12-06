import type { Doctor, DoctorDocument, DocType, Hospital, Protocol, Shift, Ward } from "./types";

/* All people, hospitals, figures and protocols here are fictional demo data */

export const SPECIALTIES = [
  "Emergency",
  "General practice",
  "General medicine",
  "Anaesthetics",
  "Radiology",
  "Cardiology",
  "Paediatrics",
  "Haematology",
  "Medical oncology",
  "Obstetrics",
];

export function dayKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(n: number, from = new Date()) {
  const d = new Date(from);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export const DOC_TYPES: DocType[] = [
  { id: "ahpra", name: "Ahpra registration", short: "Ahpra", category: "Core credentials", required: true, hasExpiry: true, fields: ["Registration number", "Registration type", "Conditions", "Initial NSW registration date"] },
  { id: "degree", name: "Primary medical degree", short: "Medical degree", category: "Core credentials", required: true, hasExpiry: false, fields: ["Degree", "University", "Year"] },
  { id: "fellowship", name: "Specialist fellowship", short: "Fellowship", category: "Core credentials", required: false, hasExpiry: false, fields: ["College", "Fellowship", "Year"] },
  { id: "indemnity", name: "Medical indemnity insurance", short: "Indemnity", category: "Core credentials", required: true, hasExpiry: true, fields: ["Insurer", "Policy number", "Cover"] },
  { id: "cv", name: "Curriculum vitae", short: "CV", category: "Core credentials", required: true, hasExpiry: false, fields: ["Last updated", "Pages", "Professional address", "Prescriber number", "Postal address", "Practice telephone", "Home telephone", "Mobile", "Email", "Provider number"] },
  { id: "referees", name: "Referees (2 to 3)", short: "Referees", category: "Core credentials", required: false, hasExpiry: false, fields: ["Referee 1", "Referee 2"] },
  { id: "id", name: "Passport or driver's licence", short: "Photo ID", category: "Identity and right to work", required: true, hasExpiry: true, fields: ["Document", "Number", "Residential address", "Date of birth"] },
  { id: "workrights", name: "Citizenship or visa", short: "Work rights", category: "Identity and right to work", required: false, hasExpiry: false, fields: ["Status"] },
  { id: "photo", name: "ID badge photo", short: "Badge photo", category: "Identity and right to work", required: false, hasExpiry: false, fields: ["Format"] },
  { id: "police", name: "National Police Check", short: "Police check", category: "Checks", required: true, hasExpiry: true, fields: ["Reference", "Result"] },
  { id: "wwcc", name: "Working With Children Check", short: "WWCC", category: "Checks", required: true, hasExpiry: true, fields: ["WWC number", "Type"] },
  { id: "hepb", name: "Hepatitis B serology", short: "Hep B", category: "Immunisations", required: true, hasExpiry: false, fields: ["Result", "Date tested"] },
  { id: "mmr", name: "MMR evidence", short: "MMR", category: "Immunisations", required: false, hasExpiry: false, fields: ["Evidence"] },
  { id: "varicella", name: "Chickenpox (varicella)", short: "Varicella", category: "Immunisations", required: false, hasExpiry: false, fields: ["Evidence"] },
  { id: "pertussis", name: "Whooping cough (dTpa)", short: "dTpa", category: "Immunisations", required: false, hasExpiry: true, fields: ["Date given"] },
  { id: "flu", name: "Influenza vaccine", short: "Flu", category: "Immunisations", required: false, hasExpiry: true, fields: ["Season"] },
  { id: "tb", name: "TB screening", short: "TB", category: "Immunisations", required: false, hasExpiry: false, fields: ["Result"] },
  { id: "als", name: "Advanced Life Support (ALS)", short: "ALS", category: "Certificates and training", required: false, hasExpiry: true, fields: ["Provider", "Certificate number"] },
  { id: "hand", name: "Hand hygiene module", short: "Hand hygiene", category: "Certificates and training", required: false, hasExpiry: true, fields: ["Provider"] },
  { id: "fire", name: "Fire safety module", short: "Fire safety", category: "Certificates and training", required: false, hasExpiry: true, fields: ["Provider"] },
  { id: "child", name: "Child protection module", short: "Child protection", category: "Certificates and training", required: false, hasExpiry: true, fields: ["Provider"] },
  { id: "cultural", name: "Cultural safety module", short: "Cultural safety", category: "Certificates and training", required: false, hasExpiry: true, fields: ["Provider"] },
  { id: "scope", name: "Scope of practice and logbook", short: "Scope", category: "Practice", required: false, hasExpiry: false, fields: ["Procedures"] },
  { id: "cpd", name: "CPD records", short: "CPD", category: "Practice", required: false, hasExpiry: false, fields: ["Hours this year"] },
  { id: "medicare", name: "Medicare provider number", short: "Medicare", category: "Practice", required: false, hasExpiry: false, fields: ["Provider number"] },
  { id: "declaration", name: "Declaration (complaints, conditions)", short: "Declaration", category: "Practice", required: false, hasExpiry: false, fields: ["Declared"] },
  { id: "tax", name: "Tax, super and bank forms", short: "Payroll forms", category: "Admin", required: false, hasExpiry: false, fields: ["Completed"] },
];

export const docType = (id: string) => DOC_TYPES.find((d) => d.id === id)!;

/* protocols: process-level demo text only, not clinical guidance */
const commonProtocols = (town: string): Protocol[] => [
  {
    id: "escalation",
    title: "Clinical deterioration and escalation",
    mustRead: true,
    pages: [
      { page: 1, text: `This demo protocol describes how staff at ${town} escalate a deteriorating patient. Use the observation chart colour zones. A single observation in the red zone requires a rapid response call.` },
      { page: 2, text: `Rapid response call: dial 2222 from any ward phone. After hours the on-call medical officer is paged through switch on 0. If no medical officer is on site, call the virtual rural ED support line and the retrieval service.` },
      { page: 3, text: `Escalation to the referral hospital: discuss with the on-call specialist at the referral hospital early. If transfer is likely, start a Satchel transfer ticket at the same time so the bed and transport are arranged in parallel.` },
    ],
  },
  {
    id: "transfer",
    title: "Inter-hospital transfer",
    mustRead: true,
    pages: [
      { page: 1, text: `Transfers out of ${town} are coordinated with the referral hospital and the retrieval service. The treating doctor provides one handover covering urgency, the main problem, what is needed and transport.` },
      { page: 2, text: `Patient identifying details are not included in the transfer ticket. Clinical records stay in the local medical records system and are shared through existing secure channels once the receiving team accepts.` },
      { page: 3, text: `If the referral hospital has no suitable bed, the ticket escalates to the next nearest hospital with a free bed of the right type.` },
    ],
  },
  {
    id: "sharps",
    title: "Sharps injury and blood exposure",
    mustRead: false,
    pages: [
      { page: 1, text: `After a needlestick or sharps injury, wash the area with soap and running water. Do not squeeze the wound. Report to the nurse in charge immediately.` },
      { page: 2, text: `Complete an incident report and contact the staff health line. Source patient testing is arranged with consent through the nurse in charge. Follow-up blood tests are arranged by staff health.` },
    ],
  },
  {
    id: "chemical",
    title: "Chemical spill",
    mustRead: false,
    pages: [
      { page: 1, text: `For a chemical spill, clear the area and stop others entering. Find the safety data sheet in the spill kit folder. Spill kits are kept in the pharmacy store and the emergency department utility room.` },
      { page: 2, text: `Large spills or any exposure: call 2222 and notify the nurse in charge. Do not clean a spill you are not trained for.` },
    ],
  },
  {
    id: "sepsis",
    title: "Sepsis pathway",
    mustRead: false,
    pages: [
      { page: 1, text: `Screen any adult with suspected infection using the local sepsis screening tool. A positive screen triggers the sepsis pathway and a medical review within 30 minutes.` },
      { page: 2, text: `Follow the antibiotic guideline in the local formulary and document the time of first antibiotic. Escalate early to the referral hospital if the patient is not improving.` },
    ],
  },
  {
    id: "codeblack",
    title: "Code Black (personal threat)",
    mustRead: false,
    pages: [{ page: 1, text: `Call 2222 and state Code Black and the location. Move to a safe area. Duress alarms are at the ED triage desk and nurses station. Police are contacted by switch.` }],
  },
];

const firstDay = (town: string, emr: string): Hospital["firstDay"] => [
  { label: "Medical records system", value: `${emr}. Login set up before day one by the IT service desk` },
  { label: "Switch", value: "Dial 0 from any ward phone" },
  { label: "Rapid response", value: "2222" },
  { label: "Shift times", value: "Day 08:00 to 20:00, night 20:00 to 08:00. Handover 07:45 and 19:45" },
  { label: "On call", value: "Overnight on call from the doctors' house, 5 minutes away" },
  { label: "Accommodation", value: `Furnished doctors' house next to the hospital, ${town}` },
  { label: "Travel", value: "Regional flights booked by medical workforce. Hire car included" },
  { label: "ID badge and keys", value: "Collect from main reception on arrival" },
  { label: "Parking", value: "Staff car park behind the ED" },
  { label: "Wi-Fi", value: "Staff network, password from reception" },
  { label: "Food", value: "Staff kitchen. Cafe in town opens 7am" },
  { label: "Dress code", value: "Scrubs provided" },
  { label: "Interpreters", value: "Phone interpreter service via switch" },
  { label: "Aboriginal health", value: "Aboriginal Liaison Officer on weekdays" },
];

const H = (h: Omit<Hospital, "protocols" | "firstDay" | "contacts"> & { emr?: string }): Hospital => ({
  ...h,
  protocols: commonProtocols(h.town),
  firstDay: firstDay(h.town, h.emr ?? "eMR"),
  contacts: [
    { role: "Medical administration", value: "Mon to Fri, 8:30am to 5pm" },
    { role: "Credentialling officer", value: "Medical workforce unit" },
    { role: "Director of medical services", value: "Via switch" },
    { role: "After hours", value: "Nurse in charge via switch" },
  ],
});

export const HOSPITALS: Hospital[] = [
  H({ id: "bourke", hue: 172, motto: "Care at the edge of the outback", name: "Bourke District Hospital", short: "Bourke", town: "Bourke", lat: -30.09, lng: 145.94, district: "Western NSW", type: "Small rural hospital", beds: 18, services: ["Emergency", "General practice", "Obstetrics"], emergencyLevel: "Level 2 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb", "mmr", "als", "hand"], training: ["Hand hygiene", "Fire safety", "Cultural safety"], referralId: "dubbo", retrieval: "Aeromedical retrieval service" }),
  H({ id: "cobar", hue: 28, motto: "Small town, whole-hearted care", name: "Cobar District Hospital", short: "Cobar", town: "Cobar", lat: -31.5, lng: 145.84, district: "Western NSW", type: "Small rural hospital", beds: 14, services: ["Emergency", "General medicine"], emergencyLevel: "Level 2 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb"], training: ["Hand hygiene"], referralId: "dubbo", retrieval: "Aeromedical retrieval service" }),
  H({ id: "walgett", hue: 205, motto: "Care for country and community", name: "Walgett Hospital", short: "Walgett", town: "Walgett", lat: -30.02, lng: 148.12, district: "Western NSW", type: "Multipurpose service", beds: 16, services: ["Emergency", "General practice", "Obstetrics"], emergencyLevel: "Level 2 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb", "child"], training: ["Child protection", "Cultural safety"], referralId: "dubbo", retrieval: "Aeromedical retrieval service" }),
  H({ id: "brokenhill", hue: 8, motto: "Silver City's hospital", name: "Broken Hill Hospital", short: "Broken Hill", town: "Broken Hill", lat: -31.95, lng: 141.47, district: "Far West", type: "Regional hospital", beds: 90, services: ["Emergency", "General medicine", "Radiology", "Anaesthetics", "Paediatrics", "CT scanner", "Intensive care", "General surgery"], emergencyLevel: "Level 4 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb", "fellowship"], training: ["Hand hygiene", "Fire safety"], referralId: "dubbo", retrieval: "Aeromedical retrieval service" }),
  H({ id: "dubbo", hue: 158, motto: "Western NSW referral centre", name: "Dubbo Base Hospital", short: "Dubbo", town: "Dubbo", lat: -32.25, lng: 148.6, district: "Western NSW", type: "Regional referral hospital", beds: 200, services: ["Emergency", "Cardiology", "Cardiac cath lab", "Radiology", "CT scanner", "Stroke team", "Anaesthetics", "Paediatrics", "Paediatric surgery", "Haematology", "General medicine", "General surgery", "Orthopaedics", "Intensive care"], emergencyLevel: "Level 5 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb", "fellowship"], training: ["Hand hygiene"], referralId: "orange", retrieval: "Aeromedical retrieval service" }),
  H({ id: "orange", hue: 222, motto: "Central West referral hospital", name: "Orange Hospital", short: "Orange", town: "Orange", lat: -33.28, lng: 149.1, district: "Western NSW", type: "Regional referral hospital", beds: 180, services: ["Emergency", "Cardiology", "Cardiac cath lab", "Anaesthetics", "Radiology", "CT scanner", "Stroke team", "General medicine", "Medical oncology", "General surgery", "Orthopaedics", "Intensive care"], emergencyLevel: "Level 5 emergency", requiredDocs: ["ahpra", "degree", "indemnity", "cv", "id", "police", "wwcc", "hepb", "fellowship"], training: ["Hand hygiene"], retrieval: "Aeromedical retrieval service" }),
];

export const WARDS: Ward[] = [
  { id: "w1", hospitalId: "bourke", name: "Emergency", bedType: "Emergency", total: 4, free: 2 },
  { id: "w2", hospitalId: "bourke", name: "General ward", bedType: "Medical", total: 12, free: 3 },
  { id: "w3", hospitalId: "cobar", name: "Emergency", bedType: "Emergency", total: 3, free: 1 },
  { id: "w4", hospitalId: "cobar", name: "General ward", bedType: "Medical", total: 10, free: 4 },
  { id: "w5", hospitalId: "walgett", name: "General ward", bedType: "Medical", total: 12, free: 2 },
  { id: "w6", hospitalId: "brokenhill", name: "ICU", bedType: "ICU", total: 6, free: 0 },
  { id: "w7", hospitalId: "brokenhill", name: "Medical", bedType: "Medical", total: 40, free: 6 },
  { id: "w8", hospitalId: "brokenhill", name: "Children's ward", bedType: "Paediatric", total: 10, free: 3 },
  { id: "w9", hospitalId: "dubbo", name: "ICU", bedType: "ICU", total: 10, free: 2 },
  { id: "w10", hospitalId: "dubbo", name: "Coronary care", bedType: "Coronary care", total: 8, free: 1 },
  { id: "w11", hospitalId: "dubbo", name: "Medical", bedType: "Medical", total: 60, free: 7 },
  { id: "w12", hospitalId: "dubbo", name: "Surgical", bedType: "Surgical", total: 50, free: 4 },
  { id: "w13", hospitalId: "dubbo", name: "Children's ward", bedType: "Paediatric", total: 16, free: 5 },
  { id: "w14", hospitalId: "orange", name: "ICU", bedType: "ICU", total: 12, free: 3 },
  { id: "w15", hospitalId: "orange", name: "Coronary care", bedType: "Coronary care", total: 8, free: 2 },
  { id: "w16", hospitalId: "orange", name: "Medical", bedType: "Medical", total: 55, free: 9 },
];

type Seed = Omit<Doctor, "availability" | "busyHours" | "initials" | "photo"> & { freeDays?: number[]; img: string };

const U = (id: string, w = 480) => (id.startsWith("/") ? id : `https://images.unsplash.com/photo-${id}?w=${w}&h=${w}&fit=crop&crop=faces&auto=format&q=80`);
export const COVERS = [
  /* profile banners: brand grounds only; Night carries the Violet glow in its corner */
  "radial-gradient(70% 140% at 100% 100%, rgba(111,82,230,.6), transparent 65%), #1B1626",
  "#E4D8FB",
  "#FBECE4",
  "radial-gradient(70% 140% at 0% 100%, rgba(111,82,230,.55), transparent 65%), #1B1626",
];

const DOCTOR_SEED: Seed[] = [
  {
    id: "sam", name: "Dr Sam Donegan", title: "Emergency Physician · Rural locum across Western NSW", specialty: "Emergency", specialties: ["Emergency", "General practice"], years: 9, town: "North Bourke", lat: -30.04, lng: 145.95, available: true,
    bio: "FACEM emergency physician who has worked across 20+ rural sites in NSW. I love small-town EDs, teaching juniors and getting sick patients to the right place fast. Happy to do weekend ED cover anywhere west of the Divide.",
    ahpra: "MED0001234567", hue: 172, img: "/doctors/sam-donegan.png", cover: COVERS[0], workedAt: ["cobar", "walgett"], trainingDone: ["cobar", "walgett"], minRate: 180, maxKm: 600, freeDays: [1, 2, 4, 5, 6, 7, 9, 12, 13, 14],
    experience: [
      { org: "Cobar District Hospital", hospitalId: "cobar", role: "Locum Emergency Physician", from: "Mar 2025", place: "Cobar, NSW" },
      { org: "Walgett Hospital", hospitalId: "walgett", role: "Locum Emergency Physician", from: "Jul 2024", to: "Feb 2025", place: "Walgett, NSW" },
      { org: "Westmead Hospital", role: "Emergency Registrar", from: "2019", to: "2024", place: "Sydney, NSW" },
    ],
    education: [{ school: "Australasian College for Emergency Medicine", degree: "FACEM", years: "2024" }, { school: "University of Sydney", degree: "MBBS", years: "2011 – 2016" }],
    skills: ["Airway management", "Point-of-care ultrasound", "Paediatric resuscitation", "Trauma", "Procedural sedation", "Retrieval coordination"],
  },
  {
    id: "james", name: "Dr Arjun Mehta", title: "Emergency Physician · Far West ED and retrieval", specialty: "Emergency", specialties: ["Emergency"], years: 14, town: "Louth", lat: -30.53, lng: 145.11, available: true,
    bio: "Covers Far West emergency departments and aeromedical retrieval shifts. Interested in remote trauma systems.", ahpra: "MED0002345678", hue: 205, img: "1612349317150-e413f6a5b16d", cover: COVERS[1], workedAt: ["brokenhill"], trainingDone: ["brokenhill"], minRate: 200, maxKm: 900, freeDays: [3, 7, 10, 11],
    experience: [{ org: "Broken Hill Hospital", hospitalId: "brokenhill", role: "Senior Staff Specialist, Emergency", from: "2018", place: "Broken Hill, NSW" }, { org: "Royal Adelaide Hospital", role: "Emergency Registrar", from: "2012", to: "2018", place: "Adelaide, SA" }],
    education: [{ school: "University of Adelaide", degree: "MBBS", years: "2005 – 2010" }],
    skills: ["Trauma", "Retrieval medicine", "Airway management", "Ultrasound"],
  },
  {
    id: "liam", name: "Dr Liam Patel", title: "Emergency Registrar · Keen on rural ED blocks", specialty: "Emergency", specialties: ["Emergency", "General medicine"], years: 5, town: "Bathurst", lat: -33.42, lng: 149.58, available: true,
    bio: "Advanced trainee in emergency medicine looking for rural ED blocks between terms.", ahpra: "MED0003456789", hue: 260, img: "1622253692010-333f2da6031d", cover: COVERS[3], workedAt: [], trainingDone: [], minRate: 150, maxKm: 800, freeDays: [2, 3, 4, 5, 8],
    experience: [{ org: "Bathurst Health Service", role: "Emergency Registrar", from: "2023", place: "Bathurst, NSW" }, { org: "Nepean Hospital", role: "Resident Medical Officer", from: "2021", to: "2023", place: "Penrith, NSW" }],
    education: [{ school: "Western Sydney University", degree: "MBBS", years: "2014 – 2019" }],
    skills: ["Emergency medicine", "Fracture management", "Suturing"],
  },
  {
    id: "aisha", name: "Dr Aisha Rahman", title: "Rural Generalist · Advanced skills in obstetrics", specialty: "General practice", specialties: ["General practice", "Obstetrics", "Emergency"], years: 11, town: "Byrock", lat: -30.66, lng: 146.40, available: true,
    bio: "Rural generalist with advanced skills in obstetrics. Delivers babies, runs the clinic and covers ED.", ahpra: "MED0004567890", hue: 330, img: "1770134223774-13b735e29201", cover: COVERS[2], workedAt: ["walgett", "bourke"], trainingDone: ["walgett", "bourke"], minRate: 170, maxKm: 400, freeDays: [1, 4, 5, 8, 11],
    experience: [{ org: "Walgett Hospital", hospitalId: "walgett", role: "Rural Generalist (VMO)", from: "2020", place: "Walgett, NSW" }, { org: "Bourke District Hospital", hospitalId: "bourke", role: "Locum Rural Generalist", from: "2019", to: "2020", place: "Bourke, NSW" }],
    education: [{ school: "ACRRM", degree: "FACRRM, Advanced Skills in Obstetrics", years: "2019" }, { school: "University of Newcastle", degree: "BMed", years: "2008 – 2013" }],
    skills: ["Obstetrics", "Emergency", "Women's health", "Aboriginal health"],
  },
  {
    id: "sarah", name: "Dr Sarah Wilson", title: "General Physician · Regional inpatient cover", specialty: "General medicine", specialties: ["General medicine"], years: 12, town: "Fords Bridge", lat: -29.75, lng: 145.43, available: true,
    bio: "General physician covering regional inpatient wards and outreach clinics.", ahpra: "MED0005678901", hue: 20, img: "1659353888906-adb3e0041693", cover: COVERS[1], workedAt: ["cobar"], trainingDone: ["cobar"], minRate: 190, maxKm: 500, freeDays: [3, 4, 5, 6, 10],
    experience: [{ org: "Cobar District Hospital", hospitalId: "cobar", role: "Visiting General Physician", from: "2021", place: "Cobar, NSW" }],
    education: [{ school: "RACP", degree: "FRACP", years: "2020" }],
    skills: ["General medicine", "Diabetes", "Heart failure"],
  },
  {
    id: "tom", name: "Dr Omar Siddiqui", title: "Anaesthetist · Regional theatre lists", specialty: "Anaesthetics", specialties: ["Anaesthetics"], years: 16, town: "Orange", lat: -33.27, lng: 149.09, available: false,
    bio: "Anaesthetist covering regional theatre lists and obstetric epidurals.", ahpra: "MED0006789012", hue: 230, img: "1712215544003-af10130f8eb3", cover: COVERS[3], workedAt: ["orange", "dubbo"], trainingDone: ["orange", "dubbo"], minRate: 230, maxKm: 300, freeDays: [5, 6, 12],
    experience: [{ org: "Orange Hospital", hospitalId: "orange", role: "Staff Specialist Anaesthetist", from: "2015", place: "Orange, NSW" }],
    education: [{ school: "ANZCA", degree: "FANZCA", years: "2014" }],
    skills: ["General anaesthesia", "Regional blocks", "Obstetric anaesthesia"],
  },
  {
    id: "mei", name: "Dr Amara Nwosu", title: "Radiologist · On-site and teleradiology", specialty: "Radiology", specialties: ["Radiology"], years: 10, town: "Brewarrina", lat: -29.96, lng: 146.86, available: true,
    bio: "Radiologist providing on-site and teleradiology cover to Western NSW.", ahpra: "MED0007890123", hue: 290, img: "1784652952101-5a10c5202270", cover: COVERS[0], workedAt: ["dubbo"], trainingDone: ["dubbo"], minRate: 220, maxKm: 700, freeDays: [2, 5, 6, 7, 9],
    experience: [{ org: "Dubbo Base Hospital", hospitalId: "dubbo", role: "Radiologist", from: "2019", place: "Dubbo, NSW" }],
    education: [{ school: "RANZCR", degree: "FRANZCR", years: "2018" }],
    skills: ["CT", "Ultrasound", "Emergency imaging"],
  },
  {
    id: "daniel", name: "Dr Daniel Haddad", title: "Cardiologist · Regional outreach clinics", specialty: "Cardiology", specialties: ["Cardiology", "General medicine"], years: 13, town: "Orange", lat: -33.29, lng: 149.11, available: true,
    bio: "Interventional cardiologist running regional outreach clinics across the Central West.", ahpra: "MED0008901234", hue: 0, img: "1637059824899-a441006a6875", cover: COVERS[2], workedAt: ["orange"], trainingDone: ["orange"], minRate: 240, maxKm: 500, freeDays: [3, 4, 6, 9],
    experience: [{ org: "Orange Hospital", hospitalId: "orange", role: "Interventional Cardiologist", from: "2017", place: "Orange, NSW" }],
    education: [{ school: "RACP", degree: "FRACP (Cardiology)", years: "2016" }],
    skills: ["Echocardiography", "Coronary angiography", "Heart failure"],
  },
  {
    id: "hannah", name: "Dr Hannah Brooks", title: "Paediatrician · Neonatal resuscitation", specialty: "Paediatrics", specialties: ["Paediatrics"], years: 8, town: "Tamworth", lat: -31.09, lng: 150.93, available: true,
    bio: "General paediatrician with neonatal resuscitation experience. Happy to cover regional children's wards.", ahpra: "MED0009012345", hue: 45, img: "1673865641073-4479f93a7776", cover: COVERS[1], workedAt: [], trainingDone: [], minRate: 200, maxKm: 700, freeDays: [1, 2, 6, 7, 8],
    experience: [{ org: "Tamworth Rural Referral Hospital", role: "Paediatrician", from: "2020", place: "Tamworth, NSW" }],
    education: [{ school: "RACP", degree: "FRACP (Paediatrics)", years: "2019" }],
    skills: ["Neonatal resuscitation", "General paediatrics", "Child protection"],
  },
  {
    id: "ravi", name: "Dr Kenji Tanaka", title: "Haematologist · Outreach and telehealth", specialty: "Haematology", specialties: ["Haematology", "General medicine"], years: 15, town: "Wagga Wagga", lat: -35.12, lng: 147.37, available: true,
    bio: "Clinical haematologist running outreach and telehealth clinics for regional patients.", ahpra: "MED0000123456", hue: 120, img: "1560250097-0b93528c311a", cover: COVERS[3], workedAt: [], trainingDone: [], minRate: 230, maxKm: 800, freeDays: [4, 5, 6, 11],
    experience: [{ org: "Wagga Wagga Base Hospital", role: "Haematologist", from: "2016", place: "Wagga Wagga, NSW" }],
    education: [{ school: "RACP and RCPA", degree: "FRACP FRCPA", years: "2015" }],
    skills: ["Transfusion medicine", "Anticoagulation", "Telehealth"],
  },
  {
    id: "ben", name: "Dr Ben Carter", title: "Medical Oncologist · Central West cancer outreach", specialty: "Medical oncology", specialties: ["Medical oncology", "General medicine"], years: 7, town: "Orange", lat: -33.3, lng: 149.07, available: true,
    bio: "Medical oncologist running chemotherapy clinics and telehealth follow-up for rural patients across the Central West.", ahpra: "MED0001122334", hue: 190, img: "1758691463582-11aea602cd4a", cover: COVERS[0], workedAt: ["orange"], trainingDone: ["orange"], minRate: 185, maxKm: 600, freeDays: [3, 4, 5, 9],
    experience: [{ org: "Orange Hospital", hospitalId: "orange", role: "Staff Specialist, Medical Oncology", from: "2022", place: "Orange, NSW" }],
    education: [{ school: "University of Sydney", degree: "MD", years: "2013 – 2017" }],
    skills: ["Chemotherapy", "Immunotherapy", "Oncological emergencies"],
  },
  {
    id: "grace", name: "Dr Grace Mensah", title: "Emergency Physician · Locum, open to remote", specialty: "Emergency", specialties: ["Emergency"], years: 6, town: "Sydney", lat: -33.87, lng: 151.21, available: true,
    bio: "Sydney-based emergency physician who does regular rural locum blocks. Open to remote sites.", ahpra: "MED0002233445", hue: 340, img: "1765005204058-10418f5123c5", cover: COVERS[2], workedAt: [], trainingDone: [], minRate: 200, maxKm: 900, freeDays: [4, 5, 6, 7],
    experience: [{ org: "Royal Prince Alfred Hospital", role: "Emergency Physician", from: "2023", place: "Sydney, NSW" }],
    education: [{ school: "ACEM", degree: "FACEM", years: "2023" }],
    skills: ["Emergency", "Toxicology", "Ultrasound"],
  },
];

export function seedDoctors(): Doctor[] {
  return DOCTOR_SEED.map(({ freeDays = [], img, ...d }) => {
    const availability: Record<string, "free" | "busy"> = {};
    for (let i = 0; i < 21; i++) availability[addDays(i)] = freeDays.includes(i) ? "free" : i % 3 === 0 ? "busy" : (undefined as never);
    Object.keys(availability).forEach((k) => availability[k] === undefined && delete availability[k]);
    const initials = d.name.replace("Dr ", "").split(" ").map((p) => p[0]).join("").slice(0, 2);
    return { ...d, photo: U(img), initials, availability, busyHours: {} };
  });
}

const issuers: Record<string, string> = {
  ahpra: "Ahpra (Medical Board of Australia)",
  indemnity: "Avant Mutual",
  police: "Australian Federal Police",
  wwcc: "Office of the Children's Guardian",
  als: "Australian Resuscitation Council",
  id: "Service NSW",
  workrights: "Department of Home Affairs",
  hepb: "NSW Health Pathology",
  mmr: "Australian Immunisation Register",
  varicella: "Australian Immunisation Register",
  pertussis: "Australian Immunisation Register",
  flu: "Australian Immunisation Register",
  tb: "NSW Health",
  hand: "Hand Hygiene Australia",
  fire: "HETI (My Health Learning)",
  child: "HETI (My Health Learning)",
  cultural: "HETI (My Health Learning)",
  medicare: "Services Australia",
  tax: "Australian Taxation Office",
};

export function seedDocuments(doctors: Doctor[]): DoctorDocument[] {
  const docs: DoctorDocument[] = [];
  const uploaded = addDays(-120);
  for (const d of doctors) {
    for (const t of DOC_TYPES) {
      // each doctor is missing a couple of optional items
      const common = ["mmr", "als", "hand", "child", "fellowship", "fire", "cultural"];
      if (!t.required && !common.includes(t.id) && (t.id.length + d.id.length) % 4 === 0) continue;
      if (d.id === "sam" && (t.id === "referees" || t.id === "medicare" || t.id === "tax")) continue;
      let expiry: string | undefined;
      if (t.hasExpiry) {
        expiry = addDays(200 + ((t.id.length * 37 + d.id.length * 13) % 500));
        if (d.id === "sam" && t.id === "indemnity") expiry = addDays(5);
        if (d.id === "sam" && t.id === "als") expiry = addDays(40);
        if (d.id === "liam" && t.id === "police") expiry = addDays(-3);
      }
      const fields: Record<string, string> = {};
      t.fields.forEach((f) => (fields[f] = sampleField(t.id, f, d)));
      if (t.id === "cv") {
        fields["Postal address"] = `PO Box 42, ${d.town}`;
        fields["Practice telephone"] = "02 5550 0123";
        fields["Home telephone"] = "02 5550 0456";
        fields.Mobile = "0491 570 006";
        fields.Email = `${d.id}@example.com`;
        fields["Prescriber number"] = "DEMO" + d.ahpra.slice(-4);
        fields["Professional address"] = `12 Sample Street, ${d.town}`;
      }
      if (t.id === "cv" && d.id === "sam") fields["Provider number"] = "DEMO678A";
      if (t.id === "id") fields["Date of birth"] = "17/04/1984";
      if (t.id === "id") fields["Residential address"] = `8 Example Road, ${d.town}`;
      if (t.id === "ahpra") fields["Initial NSW registration date"] = "15/03/2018";
      docs.push({ id: `${d.id}-${t.id}`, doctorId: d.id, typeId: t.id, fields, issuer: t.id === "degree" ? d.education.find((e) => !/^(ACEM|RACP|ANZCA|RANZCR|ACRRM|Australasian)/.test(e.school))?.school ?? "Australian Medical Council" : t.id === "fellowship" ? d.education.find((e) => /^(ACEM|RACP|ANZCA|RANZCR|ACRRM|Australasian)/.test(e.school))?.school ?? "Specialist college" : issuers[t.id], expiry, uploadedAt: uploaded, fileName: `${t.short.toLowerCase().replace(/\s+/g, "-")}.pdf` });
    }
  }
  return docs;
}

export function sampleField(typeId: string, field: string, d: Pick<Doctor, "ahpra" | "name" | "specialty">): string {
  const map: Record<string, string> = {
    "Registration number": d.ahpra,
    "Registration type": "General and specialist",
    "Initial NSW registration date": "",
    "Prescriber number": "",
    "Professional address": "",
    "Postal address": "",
    "Practice telephone": "",
    "Home telephone": "",
    Mobile: "",
    Email: "",
    "Residential address": "",
    Conditions: "None",
    Degree: "MBBS",
    University: "University of Sydney (demo)",
    Year: "2015",
    College: d.specialty === "Emergency" ? "ACEM" : "RACP",
    Fellowship: `Fellow, ${d.specialty}`,
    Insurer: "Demo Mutual Indemnity",
    "Policy number": "POL-48213",
    Cover: "Occurrence-based, $20m",
    "Last updated": addDays(-30),
    Pages: "4",
    "Referee 1": "Dr A. Lee, Director of ED",
    "Referee 2": "Dr B. Moore, Medical Superintendent",
    Document: "NSW driver licence",
    Number: "1234 5678",
    Status: "Australian citizen",
    Format: "JPEG, passport style",
    Reference: "NPC-2026-55821",
    Result: typeId === "hepb" ? "Immune" : typeId === "tb" ? "Negative" : "No disclosable outcomes",
    "WWC number": "WWC1234567E",
    Type: "Employee",
    "Date tested": addDays(-400),
    Evidence: "Serology on file",
    "Date given": addDays(-300),
    Season: "2026",
    Provider: "Demo training provider",
    "Certificate number": "ALS-88231",
    Procedures: "Airway, central lines, chest drains",
    "Hours this year": "52",
    "Date of birth": "",
    "Provider number": typeId === "medicare" ? "2481736A" : "",
    Declared: "Nothing to declare",
    Completed: "Yes",
  };
  return map[field] ?? "On file";
}

export function seedShifts(): Shift[] {
  return [
    { id: "s1", hospitalId: "bourke", specialty: "Emergency", date: addDays(6), start: "08:00", end: "20:00", rate: 210, reason: "Weekend ED cover. Our usual doctor is on leave.", urgent: false, status: "open" },
    { id: "s2", hospitalId: "cobar", specialty: "General medicine", date: addDays(4), start: "08:00", end: "18:00", rate: 195, reason: "Inpatient ward round cover while the physician is at a conference.", urgent: false, status: "open" },
    { id: "s3", hospitalId: "walgett", specialty: "Obstetrics", date: addDays(5), start: "08:00", end: "20:00", rate: 200, reason: "Two women due this week and no GP obstetrician on call.", urgent: true, status: "open" },
    { id: "s4", hospitalId: "brokenhill", specialty: "Emergency", date: addDays(6), start: "20:00", end: "08:00", rate: 230, reason: "Night ED cover, sick leave in the roster.", urgent: true, status: "open" },
    { id: "s6", hospitalId: "orange", specialty: "Emergency", date: addDays(5), start: "08:00", end: "20:00", rate: 220, reason: "ED day shift, two registrars off sick.", urgent: false, status: "open" },
    { id: "s7", hospitalId: "cobar", specialty: "Emergency", date: addDays(4), start: "20:00", end: "08:00", rate: 205, reason: "Overnight ED cover.", urgent: false, status: "open" },
    { id: "s5", hospitalId: "dubbo", specialty: "Radiology", date: addDays(5), start: "09:00", end: "17:00", rate: 220, reason: "Reporting backlog, need on-site radiology for one day.", urgent: false, status: "open" },
  ];
}
