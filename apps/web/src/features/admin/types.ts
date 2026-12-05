export interface AdminOverviewStats {
  patientCount: number;
  approvedDoctorCount: number;
  pendingDoctorCount: number;
  rejectedDoctorCount: number;
  casesThisWeek: number;
  redCasesThisWeek: number;
  documentsProcessed: number;
}

export interface WeeklyCaseTrend {
  week: string;
  totalCases: number;
  redCases: number;
  yellowCases: number;
  greenCases: number;
  [key: string]: unknown;
}

export interface PendingItem {
  id: string;
  type: "doctor_approval" | "outbreak_signal";
  title: string;
  subtitle: string;
  urgency?: "red" | "yellow" | "green";
  createdAt: string;
  href: string;
  [key: string]: unknown;
}

export interface DoctorApprovalItem {
  id: string; // doctor user_id
  fullName: string;
  email: string;
  bmdcNumber: string;
  specialty: string;
  gender?: string | null;
  hospital: string;
  chamberAddress?: string | null;
  bio?: string | null;
  areaCode?: string | null;
  nidPhotoPath?: string | null;
  nidPhotoUrl?: string | null;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

export interface UserDirectoryItem {
  id: string;
  fullName: string;
  email: string;
  role: "patient" | "doctor" | "admin";
  avatarUrl?: string | null;
  preferredLanguage: string;
  createdAt: string;
  lastSignInAt?: string | null;
  [key: string]: unknown;
}

export interface AuditLogItem {
  id: string;
  actorId: string | null;
  actorEmail?: string | null;
  actorName?: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  diff: Record<string, unknown>;
  createdAt: string;
  [key: string]: unknown;
}

export interface RedFlagRuleCondition {
  symptom?: string;
  severity_gte?: number;
  duration_hours_lte?: number;
  duration_hours_gte?: number;
}

export interface RedFlagRuleWhen {
  all?: RedFlagRuleCondition[];
  any?: RedFlagRuleCondition[];
  at_least?: {
    n: number;
    of: RedFlagRuleCondition[];
  };
}

export interface RedFlagRule {
  id: string;
  level: "red" | "yellow";
  when: RedFlagRuleWhen;
  message: {
    en: string;
    bn: string;
  };
  reason: {
    en: string;
    bn: string;
  };
  clinician_review?: boolean;
}
