export interface AreaItem {
  code: string;
  level: "division" | "district" | "upazila";
  name_en: string;
  name_bn: string;
  parent_code: string | null;
  lat: number | null;
  lng: number | null;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PatientProfile {
  user_id: string;
  birth_date: string | null;
  sex: "male" | "female" | "other" | null;
  blood_group: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  allergies: string[];
  chronic_conditions: string[];
  area_code: string | null;
  district_code: string | null;
  emergency_contact: EmergencyContact;
  consent_at: string | null;
  consent_version: string | null;
  onboarded: boolean;
  full_name?: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export type RecordEntryType =
  | "condition"
  | "allergy"
  | "surgery"
  | "medication"
  | "vaccination"
  | "family_history"
  | "lab_value"
  | "note";

export type RecordSource = "patient" | "doctor";

export interface RecordEntry {
  id: string;
  patient_id: string;
  type: RecordEntryType;
  title: string;
  details: Record<string, unknown>;
  occurred_on: string | null;
  source: RecordSource;
  created_by: string;
  created_at: string;
  updated_at?: string;
  doctor_name?: string;
}

export type DocumentKind =
  | "prescription"
  | "lab_report"
  | "imaging"
  | "discharge"
  | "other";

export type AiStatus = "none" | "pending" | "ready" | "failed";

export interface PatientDocument {
  id: string;
  patient_id: string;
  uploader_id: string;
  kind: DocumentKind;
  title: string;
  doc_date: string | null;
  storage_path: string;
  mime: string;
  size_bytes: number;
  ai_status: AiStatus;
  ai_summary: string | null;
  extracted: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
  download_url?: string;
}

export interface DoctorPublic {
  id: string;
  name: string;
  specialty: string | null;
  gender: string | null;
  hospital: string | null;
  chamber_address: string | null;
  bio: string | null;
  area_code: string | null;
  status: "pending" | "approved" | "rejected";
  bmdc_number?: string;
  experience_years?: number;
  avatar_url?: string | null;
}

export interface PatientDoctor {
  id: string;
  patient_id: string;
  doctor_id: string;
  status: "active" | "revoked";
  revoked_at: string | null;
  created_at: string;
  updated_at?: string;
  doctor?: DoctorPublic;
}

export interface AccessLog {
  id: string;
  patient_id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  created_at: string;
  doctor_name?: string;
  doctor_specialty?: string;
}

export interface PatientStory {
  patient_id: string;
  story_text: string;
  generated_at: string;
  source_hash?: string;
  doctor_name?: string;
}

export interface PrescriptionItem {
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  case_id: string;
  patient_id: string;
  doctor_id: string;
  items: PrescriptionItem[];
  notes: string | null;
  created_at: string;
}

export interface TestOrder {
  id: string;
  case_id: string;
  patient_id: string;
  doctor_id: string;
  test_name: string;
  instructions: string | null;
  status: "ordered" | "resulted" | "cancelled";
  result_document_id: string | null;
  created_at: string;
}

export interface DoctorDiagnosis {
  id: string;
  case_id: string;
  doctor_id: string;
  disease_slug: string | null;
  disease_name_en?: string;
  disease_name_bn?: string;
  free_text: string | null;
  decision: "confirmed" | "edited" | "rejected";
  notes: string | null;
  created_at: string;
}

export interface VisitSummary {
  case_id: string;
  summary_en: string | null;
  summary_bn: string | null;
  created_at?: string;
}

export interface VisitDetail {
  case_id: string;
  patient_id: string;
  doctor_id: string | null;
  doctor?: DoctorPublic;
  status: "new" | "in_review" | "completed" | "cancelled";
  completed_at: string | null;
  created_at: string;
  diagnoses: DoctorDiagnosis[];
  prescriptions: Prescription[];
  test_orders: TestOrder[];
  summary?: VisitSummary;
  red_flags?: string[];
  urgency: "green" | "yellow" | "red";
}

export type TimelineEventType =
  | "visit"
  | "prescription"
  | "test_order"
  | "document"
  | "record_entry";

export interface TimelineEvent {
  id: string;
  date: string;
  type: TimelineEventType;
  title: string;
  subtitle?: string;
  details?: unknown;
  badgeLabel?: string;
  badgeVariant?: "default" | "green" | "secondary" | "outline" | "destructive" | "teal" | "amber";
  linkHref?: string;
  source?: RecordSource;
}

export interface DashboardStats {
  completenessPercent: number;
  completenessSuggestions: Array<{
    id: string;
    labelEn: string;
    labelBn: string;
    weight: number;
    href: string;
  }>;
  activeDoctor: DoctorPublic | null;
  latestVisit: VisitDetail | null;
  pendingFollowupsCount: number;
  unreadAlertsCount: number;
}
