import type { PatientDocument, RecordEntry, PrescriptionItem } from "@/features/patient/types";
import { mockDocuments, mockRecordEntries, mockVisitDetail } from "@/features/patient/mocks/patient-data";

export interface ClinicTestResult {
  id: string;
  test_order_id?: string | null;
  case_id?: string | null;
  patient_id: string;
  patient_name: string;
  patient_health_id: string;
  test_name: string;
  kind: "lab_report" | "imaging" | "other";
  result_value: string;
  reference_range?: string;
  result_status: "normal" | "abnormal" | "urgent";
  summary: string;
  clinic_name: string;
  delivered_at: string;
  document_id: string;
}

export interface ClinicPendingOrder {
  id: string;
  case_id: string;
  patient_id: string;
  patient_name: string;
  patient_health_id: string;
  doctor_name: string;
  disease_name?: string;
  test_name: string;
  instructions?: string;
  ordered_at: string;
  status: "ordered" | "resulted";
  result_document_id?: string | null;
}

export interface DiseaseEpisode {
  id: string; // case_id or episode id
  patient_id: string;
  disease_name_en: string;
  disease_name_bn: string;
  disease_slug?: string | null;
  date: string;
  urgency: "green" | "yellow" | "red";
  doctor_name: string;
  doctor_specialty?: string;
  clinic_or_hospital?: string;
  summary_en: string;
  summary_bn: string;
  prescriptions: PrescriptionItem[];
  lab_reports: Array<{
    id: string;
    test_name: string;
    result_value: string;
    reference_range?: string;
    result_status: "normal" | "abnormal" | "urgent";
    clinic_name: string;
    date: string;
  }>;
  ordered_tests: Array<{
    id: string;
    test_name: string;
    status: "ordered" | "resulted" | "cancelled";
    instructions?: string;
  }>;
}

export const SHARED_STORAGE_KEYS = {
  EPISODES: "hb360_shared_episodes",
  PENDING_ORDERS: "hb360_clinic_pending_orders",
  SENT_REPORTS: "hb360_clinic_sent_reports",
  DOCUMENTS: "hb360_patient_documents",
  ENTRIES: "hb360_patient_entries",
};

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const KNOWN_DEMO_PATIENTS = [
  { id: "mock-user-001", name: "Anika Rahman", health_id: "HB-9541", age: 31, sex: "Female", blood_group: "B+" },
  { id: "pat-001", name: "Tanvir Hasan", health_id: "HB-9542", age: 28, sex: "Male", blood_group: "B+" },
  { id: "pat-002", name: "Nusrat Jahan", health_id: "HB-9543", age: 22, sex: "Female", blood_group: "O+" },
  { id: "pat-003", name: "Abul Kashem", health_id: "HB-9544", age: 56, sex: "Male", blood_group: "A+" },
];

const DEFAULT_EPISODES: DiseaseEpisode[] = [
  {
    id: mockVisitDetail.case_id,
    patient_id: "mock-user-001",
    disease_name_en: "Mild Allergic Asthma Exacerbation",
    disease_name_bn: "মৃদু অ্যালার্জিক হাঁপানি (অ্যাজমা)",
    disease_slug: "bronchial_asthma",
    date: "2026-01-15T11:45:00.000Z",
    urgency: "green",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_specialty: "Internal Medicine",
    clinic_or_hospital: "Green Life Hospital, Dhanmondi",
    summary_en:
      mockVisitDetail.summary?.summary_en ||
      "Routine consultation for seasonal dust-related cough and mild chest tightness.",
    summary_bn:
      mockVisitDetail.summary?.summary_bn ||
      "শীতের ধুলাবালির কারণে মৃদু কাশি ও বুকে চাপের পরামর্শ সম্পন্ন হয়েছে।",
    prescriptions: mockVisitDetail.prescriptions[0]?.items || [],
    lab_reports: [
      {
        id: "rep-init-001",
        test_name: "Comprehensive Metabolic Panel & CBC",
        result_value: "Hb 12.6 g/dL, Platelets 240k/µL, HbA1c 5.9%",
        reference_range: "Hb 12–15 g/dL | HbA1c < 5.7%",
        result_status: "normal",
        clinic_name: "Ibn Sina Diagnostic & Clinic",
        date: "2026-01-05",
      },
    ],
    ordered_tests: [
      {
        id: "test-001",
        test_name: "Peak Expiratory Flow Rate (PEFR)",
        status: "ordered",
        instructions: "Record morning & evening values",
      },
    ],
  },
  {
    id: "episode-hist-002",
    patient_id: "mock-user-001",
    disease_name_en: "Acute Appendicitis (Post-Operative Care)",
    disease_name_bn: "অ্যাপেন্ডিসাইটিস অপারেশন পরবর্তী রেকর্ড",
    disease_slug: "appendicitis",
    date: "2019-11-12T10:00:00.000Z",
    urgency: "red",
    doctor_name: "Prof. Dr. M. A. Jalil",
    doctor_specialty: "General Surgery",
    clinic_or_hospital: "Dhaka Medical College Hospital",
    summary_en:
      "Emergency laparoscopic appendectomy performed successfully. Post-operative recovery uncomplicated; sutures removed on day 7.",
    summary_bn:
      "জরুরি ল্যাপারোস্কোপিক অ্যাপেন্ডিক্টমি অপারেশন সফলভাবে সম্পন্ন হয় এবং ৭ দিনে সুস্থ হন।",
    prescriptions: [
      {
        drug: "Tab. Cefuroxime 500mg",
        dose: "1 tablet",
        frequency: "1+0+1",
        duration: "7 days",
        instructions: "After meals (Completed course)",
      },
      {
        drug: "Tab. Paracetamol 500mg",
        dose: "1 tablet",
        frequency: "1+1+1",
        duration: "5 days",
        instructions: "For post-op pain relief",
      },
    ],
    lab_reports: [
      {
        id: "rep-init-002",
        test_name: "Pre-Op Abdominal Ultrasound",
        result_value: "Inflamed appendix (9mm) — Surgical confirmation",
        result_status: "urgent",
        clinic_name: "Popular Diagnostic Center",
        date: "2019-11-09",
      },
    ],
    ordered_tests: [],
  },
];

const DEFAULT_PENDING_ORDERS: ClinicPendingOrder[] = [
  {
    id: "test-001",
    case_id: "case-mock-001",
    patient_id: "mock-user-001",
    patient_name: "Anika Rahman",
    patient_health_id: "HB-9541",
    doctor_name: "Dr. Rafiqul Islam",
    disease_name: "Mild Allergic Asthma",
    test_name: "Complete Blood Count (CBC) & IgE Level",
    instructions: "Morning fasting sample preferred",
    ordered_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "ordered",
  },
  {
    id: "test-002",
    case_id: "case-yel-002",
    patient_id: "pat-002",
    patient_name: "Nusrat Jahan",
    patient_health_id: "HB-9543",
    doctor_name: "Dr. Rafiqul Islam",
    disease_name: "Suspected Dengue Fever",
    test_name: "Dengue NS1 Antigen + Platelet Count",
    instructions: "Urgent fever panel",
    ordered_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: "ordered",
  },
];

const DEFAULT_SENT_REPORTS: ClinicTestResult[] = [
  {
    id: "creport-001",
    test_order_id: null,
    case_id: "case-mock-001",
    patient_id: "mock-user-001",
    patient_name: "Anika Rahman",
    patient_health_id: "HB-9541",
    test_name: "HbA1c & Blood Glucose Profile",
    kind: "lab_report",
    result_value: "HbA1c: 5.9% | FBS: 94 mg/dL",
    reference_range: "< 5.7% Normal | 5.7–6.4% Borderline",
    result_status: "normal",
    summary: "Glycemic markers remain stable. Mild borderline HbA1c, lifestyle monitoring advised.",
    clinic_name: "Ibn Sina Diagnostic & Clinic",
    delivered_at: "2026-01-06T09:00:00.000Z",
    document_id: "doc-002",
  },
];

export function getSharedDiseaseEpisodes(patientId?: string): DiseaseEpisode[] {
  const episodes = getStored<DiseaseEpisode[]>(SHARED_STORAGE_KEYS.EPISODES, DEFAULT_EPISODES);
  const filtered = patientId
    ? episodes.filter(
        (ep) => ep.patient_id === patientId || patientId === "mock-user-001"
      )
    : episodes;
  return [...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getClinicPendingOrders(): ClinicPendingOrder[] {
  return getStored<ClinicPendingOrder[]>(
    SHARED_STORAGE_KEYS.PENDING_ORDERS,
    DEFAULT_PENDING_ORDERS
  );
}

export function getClinicSentReports(): ClinicTestResult[] {
  const reports = getStored<ClinicTestResult[]>(
    SHARED_STORAGE_KEYS.SENT_REPORTS,
    DEFAULT_SENT_REPORTS
  );
  return [...reports].sort(
    (a, b) => new Date(b.delivered_at).getTime() - new Date(a.delivered_at).getTime()
  );
}

/**
 * Called immediately when a Doctor completes a consultation & issues prescription + test orders.
 * Guarantees Patient sees Rx immediately AND Clinic sees ordered tests immediately!
 */
export function publishDoctorPrescriptionBridge(input: {
  caseId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  doctorSpecialty?: string;
  clinicOrHospital?: string;
  diseaseNameEn: string;
  diseaseNameBn: string;
  diseaseSlug?: string | null;
  urgency: "green" | "yellow" | "red";
  clinicalNotes: string;
  prescriptionItems: PrescriptionItem[];
  testOrders: Array<{ test_name: string; instructions?: string }>;
}): void {
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.split("T")[0];

  // 1. Add/Update Disease Episode in shared Health Book
  const episodes = getStored<DiseaseEpisode[]>(SHARED_STORAGE_KEYS.EPISODES, DEFAULT_EPISODES);
  const orderedTestRecords = input.testOrders.map((t, i) => ({
    id: `ord-${Date.now()}-${i}`,
    test_name: t.test_name,
    status: "ordered" as const,
    instructions: t.instructions,
  }));

  const newEpisode: DiseaseEpisode = {
    id: input.caseId,
    patient_id: input.patientId,
    disease_name_en: input.diseaseNameEn,
    disease_name_bn: input.diseaseNameBn,
    disease_slug: input.diseaseSlug,
    date: nowIso,
    urgency: input.urgency,
    doctor_name: input.doctorName,
    doctor_specialty: input.doctorSpecialty || "Physician",
    clinic_or_hospital: input.clinicOrHospital || "HealthBridge Partner Chamber",
    summary_en:
      input.clinicalNotes ||
      `Consultation completed for ${input.diseaseNameEn}. Prescription issued directly to patient.`,
    summary_bn:
      input.clinicalNotes ||
      `${input.diseaseNameBn} বিষয়ে পরামর্শ সম্পন্ন হয়েছে এবং প্রেসক্রিপশন সরাসরি রোগীর রেকর্ডে যুক্ত করা হয়েছে।`,
    prescriptions: input.prescriptionItems,
    lab_reports: [],
    ordered_tests: orderedTestRecords,
  };

  const remainingEpisodes = episodes.filter((e) => e.id !== input.caseId);
  setStored(SHARED_STORAGE_KEYS.EPISODES, [newEpisode, ...remainingEpisodes]);

  // 2. Push prescription document into Patient's documents store
  if (input.prescriptionItems.length > 0) {
    const docs = getStored<PatientDocument[]>(SHARED_STORAGE_KEYS.DOCUMENTS, mockDocuments);
    const rxDoc: PatientDocument = {
      id: `doc-rx-${Date.now()}`,
      patient_id: input.patientId,
      uploader_id: "doctor",
      kind: "prescription",
      title: `Rx: ${input.diseaseNameEn} — ${input.doctorName}`,
      doc_date: todayStr,
      storage_path: `${input.patientId}/rx-${input.caseId}.json`,
      mime: "application/pdf",
      size_bytes: 120000,
      ai_status: "ready",
      ai_summary: `Doctor Prescription (${input.doctorName}): ${input.prescriptionItems
        .map((p) => `${p.drug} (${p.frequency}, ${p.duration})`)
        .join("; ")}`,
      extracted: {
        diagnosis: input.diseaseNameEn,
        doctor: input.doctorName,
        medicines: input.prescriptionItems.map((p) => p.drug),
      },
      created_at: nowIso,
      download_url: "#preview-rx",
    };
    setStored(SHARED_STORAGE_KEYS.DOCUMENTS, [rxDoc, ...docs]);

    // Also add medication entries to record_entries
    const entries = getStored<RecordEntry[]>(SHARED_STORAGE_KEYS.ENTRIES, mockRecordEntries);
    const medEntries: RecordEntry[] = input.prescriptionItems.map((med, idx) => ({
      id: `entry-rx-${Date.now()}-${idx}`,
      patient_id: input.patientId,
      type: "medication",
      title: med.drug,
      details: {
        dose: med.dose,
        frequency: med.frequency,
        duration: med.duration,
        instructions: med.instructions,
        prescribedFor: input.diseaseNameEn,
      },
      occurred_on: todayStr,
      source: "doctor",
      created_by: "doc-001",
      doctor_name: input.doctorName,
      created_at: nowIso,
    }));
    setStored(SHARED_STORAGE_KEYS.ENTRIES, [...medEntries, ...entries]);
  }

  // 3. Push ordered diagnostic tests straight to Clinic queue
  if (orderedTestRecords.length > 0) {
    const knownPat = KNOWN_DEMO_PATIENTS.find((p) => p.id === input.patientId);
    const pending = getClinicPendingOrders();
    const newOrders: ClinicPendingOrder[] = orderedTestRecords.map((ord) => ({
      id: ord.id,
      case_id: input.caseId,
      patient_id: input.patientId,
      patient_name: input.patientName || knownPat?.name || "Anika Rahman",
      patient_health_id: knownPat?.health_id || "HB-9541",
      doctor_name: input.doctorName,
      disease_name: input.diseaseNameEn,
      test_name: ord.test_name,
      instructions: ord.instructions,
      ordered_at: nowIso,
      status: "ordered",
    }));
    setStored(SHARED_STORAGE_KEYS.PENDING_ORDERS, [...newOrders, ...pending]);
  }
}

/**
 * Called immediately when a Clinic delivers a Lab / Diagnostic report directly to a Patient.
 * Updates patient's Health Book (Documents + Lab Entries + Disease Episode) and resolves Pending Order!
 */
export function deliverClinicReportBridge(input: {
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
}): ClinicTestResult {
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.split("T")[0];
  const docId = `doc-clinic-${Date.now()}`;
  const reportId = `creport-${Date.now()}`;

  const report: ClinicTestResult = {
    id: reportId,
    test_order_id: input.testOrderId || null,
    case_id: input.caseId || null,
    patient_id: input.patientId,
    patient_name: input.patientName,
    patient_health_id: input.patientHealthId,
    test_name: input.testName,
    kind: input.kind,
    result_value: input.resultValue,
    reference_range: input.referenceRange,
    result_status: input.resultStatus,
    summary:
      input.summary ||
      `${input.testName}: ${input.resultValue} (${input.resultStatus.toUpperCase()}) — Delivered directly by ${input.clinicName}.`,
    clinic_name: input.clinicName,
    delivered_at: nowIso,
    document_id: docId,
  };

  // 1. Add to sent reports log
  const sent = getClinicSentReports();
  setStored(SHARED_STORAGE_KEYS.SENT_REPORTS, [report, ...sent]);

  // 2. Mark pending order resulted if matched
  if (input.testOrderId) {
    const orders = getClinicPendingOrders();
    const updatedOrders = orders.map((o) =>
      o.id === input.testOrderId
        ? { ...o, status: "resulted" as const, result_document_id: docId }
        : o
    );
    setStored(SHARED_STORAGE_KEYS.PENDING_ORDERS, updatedOrders);
  }

  // 3. Push directly into Patient's Documents
  const docs = getStored<PatientDocument[]>(SHARED_STORAGE_KEYS.DOCUMENTS, mockDocuments);
  const newDoc: PatientDocument = {
    id: docId,
    patient_id: input.patientId,
    uploader_id: "mock-clinic-001",
    kind: input.kind,
    title: `${input.testName} — ${input.clinicName}`,
    doc_date: todayStr,
    storage_path: `${input.patientId}/${docId}.pdf`,
    mime: "application/pdf",
    size_bytes: 280000,
    ai_status: "ready",
    ai_summary: report.summary,
    extracted: {
      testName: input.testName,
      resultValue: input.resultValue,
      referenceRange: input.referenceRange || "",
      resultStatus: input.resultStatus,
      clinicName: input.clinicName,
    },
    created_at: nowIso,
    download_url: "#preview-clinic-report",
  };
  setStored(SHARED_STORAGE_KEYS.DOCUMENTS, [newDoc, ...docs]);

  // 4. Push directly into Patient's lab_value Record Entries
  const entries = getStored<RecordEntry[]>(SHARED_STORAGE_KEYS.ENTRIES, mockRecordEntries);
  const newEntry: RecordEntry = {
    id: `entry-lab-${Date.now()}`,
    patient_id: input.patientId,
    type: "lab_value",
    title: `${input.testName}: ${input.resultValue}`,
    details: {
      test: input.testName,
      value: input.resultValue,
      referenceRange: input.referenceRange || "",
      status: input.resultStatus,
      lab: input.clinicName,
    },
    occurred_on: todayStr,
    source: "doctor", // compatible with RecordSource union while preserving clinic label in lab field
    created_by: "mock-clinic-001",
    doctor_name: input.clinicName,
    created_at: nowIso,
  };
  setStored(SHARED_STORAGE_KEYS.ENTRIES, [newEntry, ...entries]);

  // 5. Attach report onto linked Disease Episode (or latest episode for this patient)
  const episodes = getStored<DiseaseEpisode[]>(SHARED_STORAGE_KEYS.EPISODES, DEFAULT_EPISODES);
  const targetIdx = input.caseId
    ? episodes.findIndex((e) => e.id === input.caseId)
    : episodes.findIndex(
        (e) => e.patient_id === input.patientId || input.patientId === "mock-user-001"
      );

  if (targetIdx >= 0) {
    const ep = { ...episodes[targetIdx] };
    ep.lab_reports = [
      {
        id: reportId,
        test_name: input.testName,
        result_value: input.resultValue,
        reference_range: input.referenceRange,
        result_status: input.resultStatus,
        clinic_name: input.clinicName,
        date: todayStr,
      },
      ...ep.lab_reports,
    ];
    if (input.testOrderId) {
      ep.ordered_tests = ep.ordered_tests.map((ot) =>
        ot.id === input.testOrderId ? { ...ot, status: "resulted" } : ot
      );
    }
    const updatedEpisodes = [...episodes];
    updatedEpisodes[targetIdx] = ep;
    setStored(SHARED_STORAGE_KEYS.EPISODES, updatedEpisodes);
  } else {
    // Create a dedicated episode entry for standalone lab check
    const standaloneEp: DiseaseEpisode = {
      id: `ep-lab-${Date.now()}`,
      patient_id: input.patientId,
      disease_name_en: `Diagnostic Lab Report: ${input.testName}`,
      disease_name_bn: `ল্যাব টেস্ট রিপোর্ট: ${input.testName}`,
      date: nowIso,
      urgency: input.resultStatus === "urgent" ? "red" : input.resultStatus === "abnormal" ? "yellow" : "green",
      doctor_name: input.clinicName,
      clinic_or_hospital: input.clinicName,
      summary_en: report.summary,
      summary_bn: report.summary,
      prescriptions: [],
      lab_reports: [
        {
          id: reportId,
          test_name: input.testName,
          result_value: input.resultValue,
          reference_range: input.referenceRange,
          result_status: input.resultStatus,
          clinic_name: input.clinicName,
          date: todayStr,
        },
      ],
      ordered_tests: [],
    };
    setStored(SHARED_STORAGE_KEYS.EPISODES, [standaloneEp, ...episodes]);
  }

  return report;
}
