# HealthBridge 360

**Bilingual (Bangla & English) Outpatient Care Coordination, Many-to-Many Care Teams, Verified Doctor Search & Star Ratings, 1-Hour Pre-Visit Booking, Live Queue & Direct Clinic Lab Delivery**

> **Medical Safety Golden Rule:** *Decision support only. The system never diagnoses. Patients never see disease names or AI likelihood percentages before physician confirmation, and the doctor is always the final clinical validator.*

---

## Core Product Features

- **Many-to-Many Patient–Doctor Care Team:** One patient can add and manage **multiple specialists simultaneously** across departments (e.g., Internal Medicine, Cardiology, Gynecology) with independent access control, while one doctor manages **multiple allocated and walk-in patients** cleanly from a unified directory.
- **Verified Doctor Search by Specialty & Star Rating System:** Search BMDC-verified doctors by name, hospital, or medical specialty; filter by specialty, female physician preference, and rating threshold (`4.5+ ★`, `4.8+ ★`); **sort dynamically by Highest Rated ★, Most Reviewed, or Experience**; and submit 1–5 star ratings and feedback after consultations.
- **1-Hour Pre-Visit Office Appointment & Arrival Check-In:** Patients reserve chamber visits **at least 1 hour (60+ minutes) before arriving at the office** using quick slots or custom times, then tap **Arrived at Office (Check In)** upon reaching the clinic to activate their live queue token.
- **Acuity-Sorted Smart Live Queue:** Patients track their token number (`#A-04`), currently serving token, people ahead, and wait-time ETA remotely without corridor crowding, while physicians see cases ordered `Red -> Yellow -> Green`.
- **Unified Lifelong Disease Health Book:** Collapsible illness episodes combining doctor-confirmed diagnoses, `0-0-1` prescriptions, blood group, critical red allergy alerts, and direct clinic lab reports in plain Bangla and English.
- **Zero-Bias Clinical Cockpit & Safety Guards:** Adaptive symptom briefing without anchoring doctors to AI probabilities, Bangla/English voice dictation, 1-click Rx templates, and real-time drug-allergy & repeated-antibiotic warnings.
- **1-Step Clinic & Lab Direct Delivery:** Diagnostic labs view doctor-ordered tests and push verified lab reports straight into the patient's Disease Health Book.
- **Privacy-Preserving Outbreak Radar & Admin Governance:** Statistical regional surge detection (`k >= 3` anonymity protection), BMDC doctor verification, interactive visual question-tree editor, and Admin-only AI calibration audit.

---

## Round 1 Scope (Aethermind 2026 — Category 2.2: Medical & Healthcare)

Per the **Aethermind 2026 Official Rulebook (Section 3.2 & Section 5.3)**:
- Prior to December 11 at 12:00 PM, this repository contains **ONLY the Round 1 Frontend UI Prototype and Documentation**.
- Functional backend APIs, database schemas/migrations, and live AI inference pipelines will be developed and committed during the official Round 3 build window (**December 11 – December 20, 2026**).
- Runs in full interactive mock mode (`NEXT_PUBLIC_USE_MOCKS=true`) for live Vercel UI evaluation across all user roles.

---

## Team Members
- **Simul Haque Rihan** (Team Lead — Architecture, Shell UI, i18n, Auth Mockup, Documentation & Deployment)
- **Lohani** (Patient Care Team, Multi-Doctor Directory, Ratings, 1h+ Pre-Visit Appointments, Live Queue, Health Book & Clinic Portal UI)
- **Sourov** (Doctor Cockpit, Pre-Booked Schedule View, 1-Click Rx UI, Admin Portal, Visual Tree Editor & Public Outbreak Map UI)

---

## Full Documentation
- Comprehensive System Introduction, Core Capabilities, Functional Requirements (FR), Non-Functional Requirements (NFR) & Architecture:
  - [`docs/HEALTHBRIDGE_360_SYSTEM_SPECIFICATION.md`](docs/HEALTHBRIDGE_360_SYSTEM_SPECIFICATION.md)
  - [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md)

---

## Local Frontend Setup (Static Mock Mode)

```bash
pnpm install
pnpm -C apps/web dev
```

Open `http://localhost:3000` (`NEXT_PUBLIC_USE_MOCKS=true`).

---

## Open-Source & AI Tool Disclosure (Rulebook §7.1 & §7.2)

- **License:** Released under the [MIT License](LICENSE).
- **Open-Source Frameworks & Libraries:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React, `next-intl` (bn/en), Zustand, TanStack Query, `@xyflow/react`, Serwist PWA, Zod, Vitest.
- **AI Tools Used During Development:** AI coding assistants (Antigravity / LLM developer tooling) were used for UI scaffolding, TypeScript refactoring, bilingual localization drafting, and documentation formatting, with human verification across commits.
