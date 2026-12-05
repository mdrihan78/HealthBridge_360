export type UrgencyLevel = "green" | "yellow" | "red";
export type CaseStatus = "new" | "in_review" | "completed" | "cancelled";
export type DoctorStatus = "pending" | "approved" | "rejected";
export type DecisionKind = "confirmed" | "edited" | "rejected";
export type BriefStatus = "pending" | "ready" | "failed";
export type TestOrderStatus = "ordered" | "resulted" | "cancelled";
export type DocumentKind = "prescription" | "lab_report" | "imaging" | "discharge" | "other";

export interface DoctorProfile {
  user_id: string;
  bmdc_number: string | null;
  specialty: string | null;
  gender: string | null;
  hospital: string | null;
  chamber_address: string | null;
  bio: string | null;
  area_code: string | null;
  nid_photo_path: string | null;
  status: DoctorStatus;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  full_name?: string;
  avatar_url?: string | null;
  availability_note?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SymptomContextItem {
  severity?: number;
  duration_hours?: number;
  notes?: string;
}

export interface LikelihoodItem {
  disease: string;
  percent: number;
  raw_score: number;
  matched: string[];
  missing_typical?: string[];
  urgent: boolean;
}

export interface RedFlagRuleItem {
  id: string;
  level: "red" | "yellow";
  message: { en: string; bn: string };
  reason: { en: string; bn: string };
}

export interface BriefSource {
  type: "document" | "record" | "visit";
  id: string;
  title: string;
  url?: string;
  date?: string;
}

export interface RecentTestItem {
  name: string;
  value: string;
  date: string;
  source_doc_id?: string;
}

export interface CaseBriefJson {
  summary: string;
  key_history: string[];
  red_flags: string[];
  allergies: string[];
  current_medicines: string[];
  recent_tests: RecentTestItem[];
  sources: BriefSource[];
}

export interface CaseBrief {
  case_id: string;
  status: BriefStatus;
  brief_text: string | null;
  brief_json: CaseBriefJson | null;
  model: string | null;
  sources: BriefSource[] | null;
  created_at: string;
  updated_at: string;
}

export interface CaseItem {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  tree_version_id: string | null;
  answers: Array<{
    node_id: string;
    option_ids?: string[];
    value?: number;
    text?: string;
  }>;
  symptoms: string[];
  absent_symptoms?: string[];
  not_sure_symptoms?: string[];
  symptom_context: Record<string, SymptomContextItem>;
  urgency: UrgencyLevel;
  red_flags: RedFlagRuleItem[];
  likelihoods: LikelihoodItem[];
  area_code: string | null;
  status: CaseStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;

  // Joined patient metadata for display
  patient?: {
    id: string;
    full_name: string;
    first_name: string;
    birth_date?: string;
    age?: number;
    sex?: "male" | "female" | "other";
    blood_group?: string;
    area_name_en?: string;
    area_name_bn?: string;
  };

  // Brief status indicator
  brief_status?: BriefStatus;
}

export interface PatientProfile {
  user_id: string;
  full_name: string;
  birth_date: string | null;
  age?: number;
  sex: "male" | "female" | "other" | null;
  blood_group: string | null;
  allergies: string[];
  chronic_conditions: string[];
  area_code: string | null;
  district_code?: string | null;
  emergency_contact?: {
    name?: string;
    relation?: string;
    phone?: string;
  } | null;
  consent_at?: string;
  consent_version?: string;
  onboarded?: boolean;
}

export interface RecordEntry {
  id: string;
  patient_id: string;
  type: "condition" | "allergy" | "surgery" | "medication" | "vaccination" | "family_history" | "lab_value" | "note";
  title: string;
  details: Record<string, string | number | boolean | null>;
  occurred_on: string | null;
  source: "patient" | "doctor";
  created_by: string;
  created_at: string;
}

export interface DocumentRecord {
  id: string;
  patient_id: string;
  uploader_id: string;
  kind: DocumentKind;
  title: string;
  doc_date: string;
  storage_path: string;
  mime: string;
  size_bytes: number;
  ai_status: "none" | "pending" | "ready" | "failed";
  ai_summary: string | null;
  extracted?: Record<string, unknown> | null;
  created_at: string;
}

export interface PastPrescription {
  id: string;
  case_id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name?: string;
  created_at: string;
  items: PrescriptionItem[];
  notes?: string | null;
}

export interface PastTestOrder {
  id: string;
  case_id: string;
  patient_id: string;
  doctor_id: string;
  test_name: string;
  instructions?: string;
  status: TestOrderStatus;
  created_at: string;
  result_document_id?: string | null;
}

export interface WholeLifeRecord {
  patient: PatientProfile;
  allergies: string[];
  chronic_conditions: string[];
  record_entries: RecordEntry[];
  documents: DocumentRecord[];
  prescriptions: PastPrescription[];
  test_orders: PastTestOrder[];
  story?: string | null;
}

export interface PrescriptionItem {
  id?: string;
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface TestOrderItem {
  id?: string;
  test_name: string;
  instructions: string;
}

export interface DiagnosisSubmission {
  disease_slug: string | null;
  free_text: string | null;
  decision: DecisionKind;
  notes?: string;
}

export interface VisitCompletionPayload {
  case_id: string;
  diagnoses: DiagnosisSubmission[];
  prescription_items: PrescriptionItem[];
  test_orders: TestOrderItem[];
  clinical_notes: string;
}

export interface AllocatedPatientSummary {
  patient_id: string;
  full_name: string;
  age: number;
  sex: "male" | "female" | "other";
  blood_group: string | null;
  area_name_en?: string;
  area_name_bn?: string;
  last_visit_date: string | null;
  active_cases_count: number;
  total_visits_count: number;
  chronic_conditions_count: number;
}
