import type { FollowUpItem } from "../types";

const now = new Date();
const todayISO = now.toISOString();
const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();

export const MOCK_FOLLOW_UPS: FollowUpItem[] = [
  {
    id: "fu-001",
    caseId: "case-001",
    patientId: "mock-user-001",
    dueAt: todayISO,
    status: "pending",
    outcome: null,
    note: null,
    createdAt: threeDaysAgo,
    doctorName: "Dr. Rafiqul Islam, MBBS, FCPS",
    caseCreatedAt: threeDaysAgo,
    caseSymptoms: ["high_fever", "headache", "body_aches"],
  },
  {
    id: "fu-002",
    caseId: "case-002",
    patientId: "mock-user-001",
    dueAt: sevenDaysAgo,
    status: "answered",
    outcome: "improved",
    note: "Fever completely subsided after 3 days of prescribed paracetamol and hydration. Returning to normal appetite.",
    createdAt: twoWeeksAgo,
    doctorName: "Dr. Farzana Ahmed, MBBS",
    caseCreatedAt: twoWeeksAgo,
    caseSymptoms: ["mild_fever", "cough", "runny_nose"],
  },
  {
    id: "fu-003",
    caseId: "case-003",
    patientId: "mock-user-001",
    dueAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    status: "answered",
    outcome: "same",
    note: "Acid reflux symptoms somewhat manageable with antacids, but occasional burning in chest after dinner persists.",
    createdAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000).toISOString(),
    doctorName: "Dr. Rafiqul Islam, MBBS, FCPS",
    caseCreatedAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000).toISOString(),
    caseSymptoms: ["acidity", "indigestion"],
  },
];
