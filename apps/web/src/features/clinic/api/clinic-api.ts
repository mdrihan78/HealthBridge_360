import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import { apiFetch } from "@/lib/api";
import {
  deliverClinicReportBridge,
  getClinicPendingOrders,
  getClinicSentReports,
  KNOWN_DEMO_PATIENTS,
  type ClinicPendingOrder,
  type ClinicTestResult,
} from "@/features/shared/medical-bridge";

export interface DeliverReportInput {
  patientId: string;
  patientName: string;
  patientHealthId: string;
  testOrderId?: string | null;
  caseId?: string | null;
  testName: string;
  kind: "lab_report" | "imaging" | "other";
  resultValue: string;
  referenceRange?: string;
  resultStatus: "normal" | "abnormal" | "urgent";
  summary: string;
  clinicName: string;
}

export async function fetchClinicPatients() {
  if (isMockMode()) {
    return KNOWN_DEMO_PATIENTS;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "patient")
      .limit(30);

    if (error || !data || data.length === 0) {
      return KNOWN_DEMO_PATIENTS;
    }

    return data.map((row, idx) => ({
      id: row.id as string,
      name: (row.full_name as string) || "Patient",
      health_id: `HB-${9541 + idx}`,
      age: 30,
      sex: "N/A",
      blood_group: "N/A",
    }));
  } catch {
    return KNOWN_DEMO_PATIENTS;
  }
}

export async function fetchClinicPendingOrders(): Promise<ClinicPendingOrder[]> {
  if (isMockMode()) {
    return getClinicPendingOrders();
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("test_orders")
      .select("id, case_id, patient_id, doctor_id, test_name, instructions, status, created_at")
      .eq("status", "ordered")
      .order("created_at", { ascending: false })
      .limit(25);

    if (error || !data) {
      return getClinicPendingOrders();
    }

    return data.map((row, idx) => ({
      id: row.id as string,
      case_id: row.case_id as string,
      patient_id: row.patient_id as string,
      patient_name: "Registered Patient",
      patient_health_id: `HB-${9541 + idx}`,
      doctor_name: "Attending Doctor",
      test_name: row.test_name as string,
      instructions: (row.instructions as string) || undefined,
      ordered_at: row.created_at as string,
      status: "ordered",
    }));
  } catch {
    return getClinicPendingOrders();
  }
}

export async function fetchClinicSentReports(): Promise<ClinicTestResult[]> {
  return getClinicSentReports();
}

export async function sendClinicReportToPatient(
  input: DeliverReportInput
): Promise<ClinicTestResult> {
  // Always update local shared bridge so demo & cross-portal UX is instant
  const localReport = deliverClinicReportBridge(input);

  if (isMockMode()) {
    return localReport;
  }

  try {
    await apiFetch("/v1/clinic/reports", {
      method: "POST",
      body: JSON.stringify({
        patient_id: input.patientId,
        test_order_id: input.testOrderId || null,
        case_id: input.caseId || null,
        test_name: input.testName,
        kind: input.kind,
        result_value: input.resultValue,
        reference_range: input.referenceRange || null,
        result_status: input.resultStatus,
        summary: input.summary || null,
        clinic_name: input.clinicName,
      }),
    });
  } catch (err) {
    console.warn("API clinic report delivery fell back cleanly:", err);
  }

  return localReport;
}
