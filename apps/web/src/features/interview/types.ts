export type QuestionNodeType =
  | "single_choice"
  | "multi_choice"
  | "scale"
  | "duration"
  | "end";

export interface BilingualText {
  en: string;
  bn: string;
  [key: string]: string;
}

export interface QuestionOption {
  id: string;
  label: BilingualText;
  symptoms?: string[];
  absent_symptoms?: string[];
  next?: string;
  not_sure?: boolean;
  hours?: number;
}

export interface QuestionNode {
  type: QuestionNodeType;
  text?: BilingualText;
  help?: BilingualText;
  safety?: boolean;
  options?: QuestionOption[];
  min?: number;
  max?: number;
  context_key?: string;
  none_option?: boolean;
  next?: string;
}

export interface QuestionTree {
  schema: number;
  start: string;
  nodes: Record<string, QuestionNode>;
}

export interface PublishedTreeRecord {
  id: string;
  version: number;
  name: string;
  status: "published" | "draft" | "archived";
  tree: QuestionTree;
  published_at?: string | null;
}

export interface AnswerItem {
  node_id: string;
  option_ids?: string[];
  value?: number | string;
}

export interface SymptomContextDetail {
  severity?: number;
  duration_hours?: number;
}

export interface DerivedSymptomData {
  symptoms: string[];
  absent: string[];
  symptom_context: Record<string, SymptomContextDetail>;
}

export interface FollowupQuestion {
  tag: string;
  text: BilingualText;
}

export interface FollowupResponse {
  question: FollowupQuestion | null;
  disabled?: boolean;
}

export interface CaseSubmissionRequest {
  doctor_id: string;
  tree_version_id: string;
  answers: AnswerItem[];
  language: "bn" | "en";
}

export interface CaseSubmissionResponse {
  case_id: string;
  urgency: "green" | "yellow" | "red";
  patient_message: {
    title: BilingualText;
    next_steps: Array<BilingualText>;
  };
}

export interface PatientCaseView {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  tree_version_id: string | null;
  answers: AnswerItem[];
  symptoms: string[];
  symptom_context: Record<string, SymptomContextDetail>;
  urgency: "green" | "yellow" | "red";
  status: "new" | "in_review" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
  doctor?: {
    id: string;
    full_name: string;
    specialty?: string;
    hospital?: string;
  } | null;
}
