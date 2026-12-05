# HealthBridge 360 — Project Brief

*A doctor-validated lifelong health record with an adaptive symptom interview, dataset-based symptom matching, Gemini AI briefs, and community outbreak alerts for Bangladesh.*

## The idea in one minute
1. A patient answers simple Akinator-style questions about their symptoms, in Bangla or English.
2. The system compares the patient's symptom list with a **CSV dataset** (which disease has which symptoms) and finds the best matches.
3. The symptom list is forwarded to the **doctor the patient is allocated to**.
4. The **Gemini API** briefs the doctor on the patient's previous documents and the current condition.
5. The system **checks for emergencies** for the doctor and shows the **estimated likelihood** of the best-matching diseases.
6. The doctor sees the patient's **whole life health record** plus today's symptoms and the likelihood list.
7. The **doctor makes the final decision**, writes the prescription, orders tests — all stored for that patient.
8. Everything is saved to the patient's lifelong record.
9. Doctor-confirmed cases (anonymous, by area) feed a hotspot map and trigger awareness alerts when an outbreak (e.g. dengue) begins.
10. The **admin** can add/modify the symptom question tree used by the interview.

**Golden rule:** the system never diagnoses. It saves time, flags emergencies, and supports the doctor. The doctor is always the final validator.

## Users
- **Patient** — email/password or Google login. Consent + profile (age, sex, home area, blood group, allergies, chronic conditions). Uploads/edits their lifelong health record at any time. Takes the interview. Sees only urgency + next steps. Chooses their doctor (allocation = access consent), can revoke, sees an access log, gets follow-ups, Bangla visit summary, area alerts.
- **Doctor** — registers with name, BMDC number, NID photo; waits for admin approval. Sees a queue of allocated patients (red first). Case page: emergency banner, symptom list, Gemini brief, likelihood list with reasons, whole life record. Confirms / edits / rejects, prescribes, orders tests, adds notes, completes the visit.
- **Admin** (only the owner's email) — approves doctors, edits the question tree, reviews outbreak signals and approves alerts, views anonymized hotspots, users, audit log.

## Key behaviours
- Bangla ⇄ English toggle available everywhere (header) and in Settings. Bangla-first.
- Looks and feels like a modern **mobile app** (bottom tab bar on phones, sidebar on desktop, PWA installable).
- Phone-number verification is **NOT** used. Auth = Supabase email login + Google.
- Likelihood is labelled "estimated likelihood, for doctor review" — a dataset-similarity score, not a true probability. Patients never see it.
- Hotspots count only doctor-confirmed diagnoses, grouped by area + week, hide areas with < 3 cases, and every public alert needs admin approval.

## Out of scope for v1 (do not build)
Voice input, SMS, offline mode, OCR beyond Gemini document reading, hospital routing, blood donor finder, maternal/child module, FHIR export, payments, video calls.

## Tech summary
Next.js (App Router, TypeScript) + Tailwind + shadcn/ui on **Vercel** · FastAPI (Python) engine on **Render** (512 MB) · **Supabase** (Auth, Postgres, RLS, Storage, Realtime) · Gemini API · GitHub. Details: `docs/CONTRACT.md`.

## Dataset
`data/raw/` holds the Kaggle-style *Disease Prediction from Symptoms* CSVs (41 diseases, 132 symptoms; source: github.com/anujdutt9/Disease-Prediction-from-Symptoms). Demo only — values must be reviewed by a doctor before any real use.
