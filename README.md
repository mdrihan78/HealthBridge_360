# HealthBridge 360

**AI-Assisted Outpatient Coordination, Disease-Grouped Health Book, Smart Live Queue & Direct Clinic Lab Delivery (Bilingual: Bangla & English)**

> **Medical Safety Golden Rule:** *Decision support only. The system never diagnoses. Patients never see disease names or AI likelihood percentages before physician confirmation, and the doctor is always the final clinical validator.*

---

## Round 1 Scope (Aethermind 2026 — Category 2.2: Medical & Healthcare)

Per the **Aethermind 2026 Official Rulebook (Section 3.2 & Section 5.3)**:
- This repository currently contains **ONLY the Round 1 Frontend UI Prototype and Documentation**.
- All functional backend APIs, database schemas/migrations, and AI inference implementations will be built and committed during the official Round 3 build window (**December 11 – December 20, 2026**).
- The web app runs completely in interactive mock mode (`NEXT_PUBLIC_USE_MOCKS=true`) so judges can walk through all user journeys cleanly on Vercel.

---

## Team Members
- **Simul Haque Rihan** (Team Lead — Architecture, Shell UI, i18n, Auth Mockup, Documentation & Deployment)
- **Lohani** (Patient Care Team, 1h+ Pre-Visit Appointments, Doctor Ratings, Live Queue, Health Book & Clinic Portal UI)
- **Sourov** (Doctor Cockpit, Unbiased Clinical Briefs, 1-Click Rx UI, Admin Portal, Tree Editor & Public Outbreak Map UI)

---

## Core Product Architecture & Documentation
- Full system overview, implemented core capabilities, functional requirements (FR), and non-functional requirements (NFR):
  - [`docs/HEALTHBRIDGE_360_SYSTEM_SPECIFICATION.md`](docs/HEALTHBRIDGE_360_SYSTEM_SPECIFICATION.md)
  - [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md)

---

## Local Frontend Setup (Static Mock Mode)

```bash
pnpm install
pnpm -C apps/web dev
```

Visit `http://localhost:3000` (defaults to interactive mock mode; `NEXT_PUBLIC_USE_MOCKS=true`).

---

## Open-Source & AI Tool Disclosure (Rulebook §7.1 & §7.2)

- **License:** Released under the [MIT License](LICENSE).
- **Open-Source Frameworks & Libraries:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React, `next-intl` (bn/en), Zustand, TanStack Query, `@xyflow/react`, Serwist PWA, Zod, Vitest.
- **AI Tools Used During Development:** AI coding assistants (Antigravity / LLM developer tooling) were used for UI scaffolding, TypeScript refactoring, bilingual localization drafting, and documentation formatting, with human review and verification across all commits.
