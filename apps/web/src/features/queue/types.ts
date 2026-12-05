import type { UrgencyLevel } from "../doctor/types";

export type QueueTokenStatus = "waiting" | "in_consultation" | "completed" | "skipped";

export interface QueueToken {
  id: string;
  token_number: string; // e.g. "A-04" or "০৪"
  case_id: string;
  patient_id: string;
  patient_name: string;
  doctor_id: string;
  doctor_name: string;
  doctor_hospital?: string;
  chamber_address?: string;
  urgency: UrgencyLevel;
  status: QueueTokenStatus;
  position_in_queue: number; // e.g. 4
  patients_ahead: number; // e.g. 3
  estimated_wait_minutes: number; // e.g. 30
  current_serving_token: string; // e.g. "A-01"
  doctor_session_start: string; // e.g. "10:00 AM"
  doctor_session_end: string; // e.g. "02:00 PM"
  average_consultation_minutes: number;
  created_at: string;
}

export interface DoctorQueueSummary {
  doctor_id: string;
  doctor_name: string;
  is_chamber_active: boolean;
  session_started_at: string;
  session_ends_at: string;
  current_serving_token: string | null;
  total_waiting: number;
  total_completed: number;
  avg_duration_minutes: number;
  tokens: QueueToken[];
}
