import type { AdminOverviewStats, WeeklyCaseTrend, PendingItem } from "../types";

export const MOCK_ADMIN_STATS: AdminOverviewStats = {
  patientCount: 1428,
  approvedDoctorCount: 86,
  pendingDoctorCount: 7,
  rejectedDoctorCount: 12,
  casesThisWeek: 312,
  redCasesThisWeek: 19,
  documentsProcessed: 894,
};

export const MOCK_WEEKLY_TRENDS: WeeklyCaseTrend[] = [
  { week: "W-7", totalCases: 210, redCases: 14, yellowCases: 62, greenCases: 134 },
  { week: "W-6", totalCases: 235, redCases: 16, yellowCases: 71, greenCases: 148 },
  { week: "W-5", totalCases: 260, redCases: 18, yellowCases: 80, greenCases: 162 },
  { week: "W-4", totalCases: 245, redCases: 12, yellowCases: 74, greenCases: 159 },
  { week: "W-3", totalCases: 290, redCases: 22, yellowCases: 89, greenCases: 179 },
  { week: "W-2", totalCases: 305, redCases: 20, yellowCases: 95, greenCases: 190 },
  { week: "W-1", totalCases: 285, redCases: 17, yellowCases: 88, greenCases: 180 },
  { week: "Current", totalCases: 312, redCases: 19, yellowCases: 96, greenCases: 197 },
];

export const MOCK_PENDING_ITEMS: PendingItem[] = [
  {
    id: "doc-pending-001",
    type: "doctor_approval",
    title: "Dr. Farhana Ahmed",
    subtitle: "BMDC: A-84521 · Pediatric Cardiology · Dhaka Medical College",
    createdAt: "2026-11-13T10:15:00Z",
    href: "/admin/doctors?status=pending&id=doc-pending-001",
  },
  {
    id: "doc-pending-002",
    type: "doctor_approval",
    title: "Dr. Kamrul Hasan",
    subtitle: "BMDC: A-62319 · General Medicine · Sir Salimullah Medical College",
    createdAt: "2026-11-12T14:40:00Z",
    href: "/admin/doctors?status=pending&id=doc-pending-002",
  },
  {
    id: "doc-pending-003",
    type: "doctor_approval",
    title: "Dr. Nusrat Jahan",
    subtitle: "BMDC: A-91480 · Pulmonology · Chittagong Medical College",
    createdAt: "2026-11-11T09:20:00Z",
    href: "/admin/doctors?status=pending&id=doc-pending-003",
  },
  {
    id: "outbreak-sig-001",
    type: "outbreak_signal",
    title: "Dengue Signal (Mirpur, Dhaka)",
    subtitle: "42 cases vs baseline 11.2 (3.8x spike) · Requires alert sign-off",
    urgency: "red",
    createdAt: "2026-11-14T08:00:00Z",
    href: "/admin/outbreaks",
  },
  {
    id: "outbreak-sig-002",
    type: "outbreak_signal",
    title: "Acute Watery Diarrhea (Sitakunda, Chattogram)",
    subtitle: "28 cases vs baseline 9.1 (3.1x spike) · Surveillance review",
    urgency: "yellow",
    createdAt: "2026-11-13T16:30:00Z",
    href: "/admin/outbreaks",
  },
];
