# HealthBridge 360 — Comprehensive System Specification & Core Product Guide

**Document Purpose:** Complete system introduction, core capability specification, functional & non-functional requirements, and implemented technical architecture for **HealthBridge 360**.  
**Golden Safety Principle:** *Decision support only. The system never diagnoses. Patients never see disease names or AI likelihood probabilities before physician confirmation, and the doctor is always the final clinical validator.*

---

## 1. System Introduction

**HealthBridge 360** is a bilingual (**Bangla & English**), mobile-first healthcare coordination web platform designed specifically for outpatient chambers, diagnostic centers, and public health workflows in Bangladesh.

In everyday outpatient practice, patients endure two- to four-hour crowded waiting corridors without knowing their serial position, paper prescriptions and lab slips are lost between specialist visits, busy physicians must piece together unstructured histories during three- to five-minute consultations without automated allergy alerts, diagnostic labs hand out physical envelopes instead of syncing verified reports digitally, and public health authorities detect regional Dengue or diarrhoeal spikes weeks after local onset.

HealthBridge 360 resolves these gaps through a unified, **four-shareholder closed loop**:
1. **Patients** — control a portable lifelong Disease Health Book, check symptoms via guided bilingual questioning, manage a multi-doctor Care Team, sort verified physicians by star rating, book office appointments at least 1 hour prior to arrival, and track live queue tokens remotely.
2. **Doctors** — manage multiple patients from a triage-prioritized queue (`Red -> Yellow -> Green`), inspect unbiased AI-summarized medical histories and clinical symptom briefs, issue 1-click prescriptions with real-time allergy/antibiotic safety checks, and order diagnostic tests directly.
3. **Clinics & Diagnostic Laboratories** — view doctor-ordered test requests and deliver structured lab/imaging results in a single step directly into the linked patient's Disease Health Book and attending physician's review workspace.
4. **Administrators & Public Health Moderators** — verify doctor BMDC registrations and NID documents, configure the visual symptom question tree and emergency red-flag rules, audit AI calibration in an isolated Admin-only portal, and approve regional outbreak alerts.

---

## 2. Exciting Core System Features (Implemented Capabilities)

> All features documented below are implemented core capabilities in the active codebase. No hypothetical or speculative future features are included.

### 2.1 Four-Shareholder Closed-Loop Care Architecture
- **Many-to-Many Patient-Doctor Care Team (`patient_doctors`):** One patient can add, collaborate with, and revoke multiple verified specialists simultaneously (e.g., Internal Medicine alongside Cardiology or Gynecology), while one physician can manage multiple allocated and walk-in patients seamlessly.
- **Role-Isolated Experience:** Patients (`/patient`), Doctors (`/doctor`), Clinics (`/clinic`), and Admins (`/admin`) each receive focused, low-step interfaces scoped strictly to their clinical permissions.
- **Patient-Controlled Access Audit Log (`/patient/access-log`):** Every physician consultation, record addition, or document view is logged transparently so patients retain full visibility and can grant or revoke any doctor's access independently.

### 2.2 Pre-Visit Appointment Booking (>= 1-Hour Rule) & Smart Live Queue
- **1-Hour Minimum Lead Time Rule (`MIN_APPOINTMENT_LEAD_MINUTES = 60`):** Patients select quick slots (`+1 hr`, `+1.5 hrs`, `+2 hrs`, `+3 hrs`) or a custom date/time validated strictly to be at least **60 minutes prior to coming to the clinic/office**. Both client validation and the PostgreSQL `chk_appointment_min_lead_time` constraint enforce this lead window.
- **Arrival Check-In Activation:** Upon booking, a reserved token (`#B-xx`) appears in both the patient's schedule and the doctor's pre-booked office appointment strip. When the patient physically arrives at the chamber and taps **"Arrived at Office (Check In)"**, their token enters the active chamber queue.
- **Acuity-Aware Live Queue Tracker (`/patient/queue` & `/doctor`):** Displays real-time token number (e.g., `#A-04`), currently serving token, queue position, patients ahead, and estimated wait minutes, ordering patients by urgency (`Red > Yellow > Green`) and arrival time.

### 2.3 Verified Doctor Search, Star Ratings & Reputation Sorting
- **Dynamic Rating & Review Engine (`doctor_ratings`):** Every BMDC-verified doctor displays an average star rating (`rating_avg`, 1.0–5.0) and total review count (`rating_count`), along with hospital affiliation, chamber address, chamber hours, consultation fee (`BDT`), and years of experience.
- **Multi-Criteria Search & Sort (`/patient/doctors`):** Patients can search by doctor name, specialty, or hospital, filter by specialty, minimum star rating (`4.5+ ★`, `4.8+ ★`), and female-only preference, and **sort results directly by Highest Rated, Most Reviewed, Most Experienced, or Name (A–Z)**.
- **Verified Patient Feedback:** Patients can submit a 1–5 star rating and consultation review directly on any physician card, updating ratings dynamically.

### 2.4 Unified Disease Health Book (Episode-Grouped Lifelong Record)
- **Complete Chronological & Disease-Grouped View (`/patient/record` & `/doctor/patients/[id]`):** Groups each illness episode into a clean, collapsible card containing:
  - Doctor-confirmed diagnosis & plain-language Bangla/English clinical summary.
  - Issued prescriptions in readable `0-0-1` / duration chips.
  - Linked Clinic & Lab Diagnostic Reports pushed directly from verified laboratories.
  - Emergency safety net red-flag warnings.
- **Persistent Clinical Baseline:** Prominently pins **Blood Group**, critical **Red Allergy Alert Chips** (e.g., `Penicillin`, `Dust`, `Prawn`), and active chronic conditions at the top across patient, doctor, and record views.
- **Multi-Tab Sub-Views:** Supports **Disease History**, **Timeline Stream**, **Documents & Reports Vault** (with search, kind filters, grid/list views), and **History & Entries** (manual additions alongside read-only verified clinical entries).

### 2.5 Adaptive Clinical Interview & Zero-Bias AI Engine
- **Adaptive Information-Gain Questioning (`/patient/check`):** Starts with structured chief-complaint selection (`BigChoiceButton` & search) and traverses up to 4 adaptive follow-up questions selected dynamically from the curated disease-symptom knowledge graph and admin-editable tree.
- **Deterministic Red-Flag Emergency Escalation:** Evaluates curated JSON emergency criteria (`red_flag_rules.json`) before LLM summarization; life-threatening combinations immediately elevate urgency to **`red`** and instruct the patient to seek emergency care without delay.
- **Zero-Diagnosis & Zero-Doctor-Anchoring Guarantee:**
  - Patient endpoints (`patient_cases_v`) and UI views strip disease predictions and probability scores.
  - Doctor endpoints strip AI differential likelihood rankings from clinical review views so physicians form unbiased assessments from raw symptoms, timeline history, vitals, and the PII-scrubbed Gemini narrative brief.
  - Internal matching predictions (`81% Top-1`, `96% Top-3` calibration benchmark) are isolated exclusively inside the **Admin AI Stats & Audit portal (`/admin/ai-stats`)** for continuous quality oversight.

### 2.6 Zero-Friction Doctor Consultation Studio & Safety Guards
- **Structured Case Review (`/doctor/cases/[id]`):** Combines Patient Whole-Life Record Drawer, AI Clinical Brief Card, Voice-to-Text clinical note dictation (Bangla/English Web Speech support), and one-click prescription templates.
- **Real-Time Medication Safety Checks:** Flags drug-allergy conflicts (e.g., prescribing Penicillin-class drugs to an allergic patient) and repeated antibiotic exposure within 30 days prior to confirming a prescription.
- **Direct Clinic Order Dispatch & Printable Rx:** Sends lab orders directly to Partner Clinics and generates a clean bilingual summary + printable prescription layout (`PrintPrescriptionDialog`).

### 2.7 Clinic / Lab 1-Step Diagnostic Delivery Portal (`/clinic`)
- **Two-Panel Action Workspace:** Clinics view pending doctor-ordered diagnostic tests on the left and fulfill them on the right using 1-click lab presets (CBC, Dengue NS1 + Platelets, HbA1c & Fasting Glucose, Chest X-Ray), Patient Health ID (`HB-xxxx`) lookup, finding values, and Normal / Abnormal status flags.
- **Instant Cross-Portal Sync (`medical-bridge.ts`):** Delivered lab reports appear immediately inside the corresponding Disease Episode in the patient's Health Book and become accessible to the patient's authorized Care Team doctors.

### 2.8 Privacy-Preserving Outbreak Radar (`/hotspots` & `/admin/outbreaks`)
- **Statistical Anomaly Detection (`detector.py`):** Monitors de-identified daily symptom/diagnosis counts by Upazila/District (`bd_districts.geojson`), flagging spikes exceeding baseline `4-week mean + 2 standard deviations`.
- **k-Anonymity Privacy Floor (`k >= 3`):** Suppresses low-count signals (`< 3` cases) before generating public alerts or district heatmap advisories, preventing patient re-identification.
- **Admin Governance & Visual Tree Editor (`/admin`):** Includes interactive React Flow symptom question-tree authoring (`/admin/question-tree`), version publishing, BMDC doctor verification workflow (`/admin/doctors`), and outbreak approval queue.

---

## 3. Functional Requirements (FR)

| ID | Actor | Functional Requirement |
|---|---|---|
| **FR-01** | **Patient** | Register/sign in via authenticated role-aware portal (or mock demo sessions), switch language dynamically (`bn` / `en`), and complete onboarding (demographics, blood group, allergies, chronic conditions, location, emergency contact, consent). |
| **FR-02** | **Patient** | Manage a **Many-to-Many Care Team**: search BMDC-approved doctors by name/specialty/hospital, filter by specialty, female doctor preference, and minimum star rating, **sort by rating/reviews/experience**, add multiple doctors simultaneously, or revoke access independently. |
| **FR-03** | **Patient** | Submit **1–5 star ratings and written reviews** for doctors, updating doctor averages and directory sort order dynamically. |
| **FR-04** | **Patient** | **Book office appointments at least 1 hour (60+ minutes) in advance** with quick slots or custom datetime, specify reason & urgency, view countdown/reserved token, check in upon physically arriving at the chamber, or cancel. |
| **FR-05** | **Patient** | Complete adaptive symptom interviews, receive non-diagnostic urgency classification (`Green / Yellow / Red`), view live chamber queue token position & estimated wait time, and browse the Disease Health Book (prescriptions, summaries, direct clinic lab reports, timeline, documents, access logs). |
| **FR-06** | **Doctor** | Complete BMDC & NID onboarding verification; access a prioritized multi-patient queue (`Red > Yellow > Green`), pre-booked office appointment schedule strip, and allocated multi-patient directory. |
| **FR-07** | **Doctor** | Inspect patient Whole-Life Record Drawer, PII-scrubbed AI clinical brief, allergies, and prior labs; confirm/edit clinical diagnosis, write/select 1-click prescriptions with live allergy/antibiotic warnings, dictate notes, order lab tests, and issue bilingual plain-language visit summaries. |
| **FR-08** | **Clinic / Lab** | Receive pending doctor test orders, select patients via Health ID, apply 1-click diagnostic test presets, enter verified findings & status flags, push reports directly into the patient's Disease Health Book, and track sent report history (`/clinic/history`). |
| **FR-09** | **Admin** | Approve/reject doctor BMDC & NID registrations (`/admin/doctors`), inspect AI likelihood calibration & accuracy metrics exclusively inside Admin audit views (`/admin/ai-stats`, `/admin/audit`), author/publish symptom interview trees visually (`/admin/question-tree`), edit red-flag rules (`/admin/rules`), and review/publish outbreak alerts (`/admin/outbreaks`). |
| **FR-10** | **Public / Patient** | View interactive Bangladesh District Outbreak Hotspots map (`/hotspots`) displaying k-anonymized verified regional health advisories without login barriers. |

---

## 4. Non-Functional Requirements (NFR)

| Category | ID | Specification & Verification Measure |
|---|---|---|
| **Medical Safety** | **NFR-01** | **Non-Diagnostic AI Guardrail:** Automated inference strictly excludes disease names and confidence numbers from patient and physician API payloads (`patient_cases_v`, doctor brief schema), verified by automated unit tests (`test_ai_routes`, `patient.test.ts`). |
| **Security & Privacy** | **NFR-02** | **Row-Level Security (RLS) & PII Scrubbing:** PostgreSQL RLS policies isolate all `patient_profiles`, `appointments`, `record_entries`, `documents`, `cases`, `prescriptions`, and `doctor_ratings` strictly to authorized participants (`patient_doctors.status = 'active'`). Outbound LLM calls strip patient names, emails, phones, and IDs via `scrubber.py` before reaching Gemini 2.5 Flash. Public epidemiological hotspots enforce `k >= 3` suppression. |
| **Scheduling Integrity** | **NFR-03** | **Pre-Visit Lead-Time Enforcement:** Both client validator (`validateAppointmentTime`) and PostgreSQL `CHECK (scheduled_for >= created_at + interval '60 minutes')` reject office bookings under 1 hour ahead. |
| **Accessibility** | **NFR-04** | **Inclusive Mobile-First Design:** WCAG AA contrast ratios, minimum **44px** interactive touch targets on primary action buttons, semantic ARIA labels, keyboard-accessible dialogs, dark/light theme support, and mandatory **icon + text** triage pairing (never color alone). |
| **Internationalization** | **NFR-05** | **Full Bilingual Support (`bn` / `en`):** Natural patient-friendly Bangla (`bn`) and English (`en`) message catalogs powered by `next-intl`, Bangla numeral localization (`formatBanglaDigits`), and instant cookie-persisted language toggling without page breaks. |
| **Performance & Resilience** | **NFR-06** | **PWA Offline Tolerance & Graceful Degradation:** Serwist service worker offline fallback (`/~offline`), TanStack Query client caching, deterministic fallback clinical templates when external LLM quotas fail (`template_brief.py`, `template_visit_summary.py`), and stateless mock mode (`NEXT_PUBLIC_USE_MOCKS=true`) enabling instant UI walkthroughs without backend downtime. |
| **Code Quality & Reliability** | **NFR-07** | **Typed Validation & Automated Testing:** Strict TypeScript + Zod schemas on frontend; Python 3.12 + Pydantic v2 on FastAPI backend; automated test suites covering matching engine, triage rules, PII scrubbing, patient/doctor safety assertions, and Next.js production builds. |
| **Design Consistency** | **NFR-08** | **Editorial Clinical Visual Tokens:** Calm teal primary + deep navy ink + warm amber urgency/rating accents across all routes (`apps/web/src/app/globals.css`), intentionally excluding distracting violet/purple hues. |

---

## 5. System Architecture Summary

### 5.1 Technology Stack
- **Frontend (`apps/web`):** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui + Radix primitives, React Query, React Flow (`@xyflow/react`), Recharts / District GeoJSON visualization, `next-intl` (`bn` / `en`), Serwist PWA.
- **Backend API (`apps/api`):** FastAPI (Python 3.12), Pydantic v2, adaptive disease/symptom matching engine, rule-based emergency evaluator (`red_flag_rules.json`), PII scrubber + Gemini 2.5 Flash client with deterministic template fallbacks, anomaly detection job router.
- **Database & Storage (`supabase/`):** Supabase PostgreSQL with strict Row-Level Security (RLS) across migrations covering user profiles, many-to-many `patient_doctors`, `clinic_profiles`, `appointments`, `doctor_ratings`, clinical cases, prescriptions, test orders, record entries, and audit logs.

### 5.2 Multi-Role Data Flow
1. **Before Office Visit (>= 1 hr ahead):** Patient finds high-rated specialist (`/patient/doctors`), books an office slot (`appointments`), optionally runs symptom check (`/patient/check`), and automatically grants Care Team consent (`patient_doctors`).
2. **Chamber Arrival & Consultation:** Patient arrives and checks in (`/patient/queue`), triggering live token placement. Doctor reviews unbiased AI brief + lifelong Disease Health Book (`/doctor/cases/[id]`), writes verified diagnosis, checks allergy alerts, issues 1-click Rx, and dispatches lab orders.
3. **Diagnostic Closure:** Clinic receives test order (`/clinic`), pushes verified lab values directly into the patient's Disease Episode (`DiseaseHistoryBoard`), closing the clinical loop end to end.
