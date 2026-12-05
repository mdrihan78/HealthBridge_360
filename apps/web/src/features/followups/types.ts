export type FollowUpStatus = "pending" | "answered" | "skipped";
export type FollowUpOutcome = "improved" | "same" | "worse";

export interface FollowUpItem {
  id: string;
  caseId: string;
  patientId: string;
  dueAt: string;
  status: FollowUpStatus;
  outcome: FollowUpOutcome | null;
  note: string | null;
  createdAt: string;
  doctorName?: string;
  caseCreatedAt?: string;
  caseSymptoms?: string[];
}
