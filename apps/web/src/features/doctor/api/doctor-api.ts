import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
import { isMockMode } from "@/lib/env";
import type {
  DoctorProfile,
  CaseItem,
  CaseBrief,
  WholeLifeRecord,
  AllocatedPatientSummary,
  VisitCompletionPayload,
  RecordEntry,
} from "../types";
import { MOCK_APPROVED_DOCTOR, MOCK_PENDING_DOCTOR, MOCK_REJECTED_DOCTOR } from "../mocks/mock-doctor";
import { MOCK_CASES } from "../mocks/mock-cases";
import { MOCK_BRIEFS } from "../mocks/mock-briefs";
import { MOCK_WHOLE_LIFE_RECORDS, MOCK_ALLOCATED_PATIENTS } from "../mocks/mock-patients";
import { DISEASES_LOOKUP } from "../mocks/mock-data";
import { publishDoctorPrescriptionBridge } from "@/features/shared/medical-bridge";

// Local in-memory state for mock mutation persistence during session
const localCasesState: CaseItem[] = [...MOCK_CASES];
const localDoctorState: Record<string, DoctorProfile> = {
  [MOCK_APPROVED_DOCTOR.user_id]: { ...MOCK_APPROVED_DOCTOR },
  "mock-user-001": { ...MOCK_APPROVED_DOCTOR, user_id: "mock-user-001" },
  [MOCK_PENDING_DOCTOR.user_id]: { ...MOCK_PENDING_DOCTOR },
  [MOCK_REJECTED_DOCTOR.user_id]: { ...MOCK_REJECTED_DOCTOR },
};
const localBriefsState: Record<string, CaseBrief> = { ...MOCK_BRIEFS };
const localRecordsState: Record<string, WholeLifeRecord> = { ...MOCK_WHOLE_LIFE_RECORDS };

function getMockDoctorStatusFromCookie(): "pending" | "approved" | "rejected" | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)MOCK_DOCTOR_STATUS=([^;]*)/);
  if (match) {
    const val = decodeURIComponent(match[1]);
    if (val === "pending" || val === "approved" || val === "rejected") return val;
  }
  return null;
}

/**
 * Fetch current doctor's profile.
 */
export async function getDoctorProfile(userId: string): Promise<DoctorProfile | null> {
  const cookieStatus = getMockDoctorStatusFromCookie();
  if (cookieStatus === "pending") {
    return localDoctorState[MOCK_PENDING_DOCTOR.user_id] || MOCK_PENDING_DOCTOR;
  }
  if (cookieStatus === "rejected") {
    return localDoctorState[MOCK_REJECTED_DOCTOR.user_id] || MOCK_REJECTED_DOCTOR;
  }

  if (isMockMode()) {
    return localDoctorState[userId] || localDoctorState["mock-user-001"] || MOCK_APPROVED_DOCTOR;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("doctor_profiles")
      .select("*, profiles:user_id(full_name, avatar_url)")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      // Fall back to mock in dev/offline
      return localDoctorState[userId] || null;
    }

    const profileData = data as unknown as DoctorProfile & {
      profiles?: { full_name?: string; avatar_url?: string | null };
    };

    return {
      ...profileData,
      full_name: profileData.profiles?.full_name ?? undefined,
      avatar_url: profileData.profiles?.avatar_url ?? null,
    };
  } catch (err) {
    console.warn("Error getting doctor profile:", err);
    if (isMockMode()) {
      return localDoctorState[userId] || MOCK_APPROVED_DOCTOR;
    }
    return null;
  }
}

/**
 * Upsert doctor profile on onboarding or re-submission.
 */
export async function upsertDoctorProfile(
  userId: string,
  profile: Partial<DoctorProfile>
): Promise<DoctorProfile> {
  const newProfile: DoctorProfile = {
    user_id: userId,
    bmdc_number: profile.bmdc_number || null,
    specialty: profile.specialty || null,
    gender: profile.gender || null,
    hospital: profile.hospital || null,
    chamber_address: profile.chamber_address || null,
    bio: profile.bio || null,
    area_code: profile.area_code || null,
    nid_photo_path: profile.nid_photo_path || null,
    status: profile.status || "pending",
    full_name: profile.full_name,
    avatar_url: profile.avatar_url,
    availability_note: profile.availability_note,
    updated_at: new Date().toISOString(),
  };

  localDoctorState[userId] = newProfile;
  localDoctorState["mock-user-001"] = newProfile;

  if (isMockMode()) {
    return newProfile;
  }

  try {
    const supabase = createClient();

    // 1. Update full_name in profiles if changed
    if (profile.full_name) {
      await supabase
        .from("profiles")
        .update({ full_name: profile.full_name })
        .eq("id", userId);
    }

    // 2. Upsert doctor_profiles
    const { data, error } = await supabase
      .from("doctor_profiles")
      .upsert({
        user_id: userId,
        bmdc_number: profile.bmdc_number,
        specialty: profile.specialty,
        gender: profile.gender,
        hospital: profile.hospital,
        chamber_address: profile.chamber_address,
        bio: profile.bio,
        area_code: profile.area_code,
        nid_photo_path: profile.nid_photo_path,
        status: "pending", // Always pending on onboarding / resubmit
        rejection_reason: null, // Clear any previous rejection
      })
      .select()
      .single();

    if (error) throw error;
    return data as unknown as DoctorProfile;
  } catch (err) {
    console.warn("Could not save doctor profile to Supabase, stored locally:", err);
    return newProfile;
  }
}

/**
 * Upload doctor NID photo to private bucket `doctor-nid` at `{doctor_id}/nid-{uuid}.ext`.
 */
export async function uploadDoctorNidPhoto(
  file: File,
  doctorId: string
): Promise<{ path: string; url?: string }> {
  const extension = file.name.split(".").pop() || "jpg";
  const uniqueId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
  const filePath = `${doctorId}/nid-${uniqueId}.${extension}`;

  if (isMockMode()) {
    const fakeObjectUrl = URL.createObjectURL(file);
    return { path: filePath, url: fakeObjectUrl };
  }

  try {
    const supabase = createClient();
    const { error } = await supabase.storage
      .from("doctor-nid")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) throw error;
    return { path: filePath };
  } catch (err) {
    console.warn("NID upload to storage bucket failed, using local mock path:", err);
    const fakeObjectUrl = URL.createObjectURL(file);
    return { path: filePath, url: fakeObjectUrl };
  }
}

/**
 * Sorting comparator for clinical cases:
 * Priority: RED (1) -> YELLOW (2) -> GREEN (3), then OLDEST first (created_at asc).
 */
export function sortCasesByTriagePriority(cases: CaseItem[]): CaseItem[] {
  const urgencyWeight: Record<string, number> = {
    red: 1,
    yellow: 2,
    green: 3,
  };

  return [...cases].sort((a, b) => {
    const weightA = urgencyWeight[a.urgency] ?? 99;
    const weightB = urgencyWeight[b.urgency] ?? 99;

    if (weightA !== weightB) {
      return weightA - weightB;
    }

    // Secondary: Oldest first (earlier created_at comes first)
    const timeA = new Date(a.created_at).getTime();
    const timeB = new Date(b.created_at).getTime();
    return timeA - timeB;
  });
}

/**
 * Fetch all clinical cases allocated to this doctor.
 */
export async function getDoctorCases(doctorId: string): Promise<CaseItem[]> {
  if (isMockMode()) {
    return sortCasesByTriagePriority(localCasesState);
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("cases")
      .select(
        `*,
        patient:patient_id (
          id,
          full_name,
          avatar_url,
          patient_profiles (
            birth_date,
            sex,
            blood_group,
            area_code
          )
        ),
        case_briefs (
          status
        )`
      )
      .eq("doctor_id", doctorId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching doctor cases from Supabase:", error);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    // Map DB rows to CaseItem
    const mappedCases: CaseItem[] = (data as unknown[]).map((row: unknown) => {
      const r = row as Record<string, unknown>;
      const patientData = r.patient as Record<string, unknown> | null;
      const rawProfile = patientData?.patient_profiles;
      const patientProfile = (Array.isArray(rawProfile) ? rawProfile[0] : rawProfile) as Record<string, unknown> | null;
      const briefData = r.case_briefs as Array<{ status: string }> | null;

      const birthDate = patientProfile?.birth_date as string | undefined;
      let age: number | undefined;
      if (birthDate) {
        const diff = Date.now() - new Date(birthDate).getTime();
        age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      }

      return {
        id: r.id as string,
        patient_id: r.patient_id as string,
        doctor_id: r.doctor_id as string | null,
        tree_version_id: r.tree_version_id as string | null,
        answers: Array.isArray(r.answers) ? (r.answers as CaseItem["answers"]) : [],
        symptoms: Array.isArray(r.symptoms) ? (r.symptoms as string[]) : [],
        symptom_context: (r.symptom_context as Record<string, CaseItem["symptom_context"][string]>) || {},
        urgency: (r.urgency as CaseItem["urgency"]) || "green",
        red_flags: Array.isArray(r.red_flags) ? (r.red_flags as CaseItem["red_flags"]) : [],
        likelihoods: [], // Strictly omitted for physician view (decision support only, no disease suggestions)
        area_code: (r.area_code as string) || null,
        status: (r.status as CaseItem["status"]) || "new",
        completed_at: (r.completed_at as string) || null,
        created_at: (r.created_at as string) || new Date().toISOString(),
        updated_at: (r.updated_at as string) || new Date().toISOString(),
        brief_status: (briefData?.[0]?.status as CaseItem["brief_status"]) || "pending",
        patient: {
          id: (patientData?.id as string) || (r.patient_id as string),
          full_name: (patientData?.full_name as string) || "Anonymous Patient",
          first_name: ((patientData?.full_name as string) || "Patient").split(" ")[0] || "Patient",
          birth_date: birthDate,
          age,
          sex: patientProfile?.sex as "male" | "female" | "other" | undefined,
          blood_group: patientProfile?.blood_group as string | undefined,
        },
      };
    });

    return sortCasesByTriagePriority(mappedCases);
  } catch (err) {
    console.error("Could not fetch cases from Supabase:", err);
    return isMockMode() ? sortCasesByTriagePriority(localCasesState) : [];
  }
}

/**
 * Fetch a single case by ID with detailed patient, symptoms, and likelihoods.
 */
export async function getCaseById(caseId: string): Promise<CaseItem | null> {
  const mockCase = localCasesState.find((c) => c.id === caseId);

  if (isMockMode()) {
    return mockCase || localCasesState[0] || null;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("cases")
      .select(
        `*,
        patient:patient_id (
          id,
          full_name,
          avatar_url,
          patient_profiles (
            birth_date,
            sex,
            blood_group,
            area_code
          )
        )`
      )
      .eq("id", caseId)
      .maybeSingle();

    if (error || !data) {
      if (error) console.error("Error fetching case by ID from Supabase:", error);
      return null;
    }

    const r = data as unknown as Record<string, unknown>;
    const patientData = r.patient as Record<string, unknown> | null;
    const rawProfile = patientData?.patient_profiles;
    const patientProfile = (Array.isArray(rawProfile) ? rawProfile[0] : rawProfile) as Record<string, unknown> | null;

    const birthDate = patientProfile?.birth_date as string | undefined;
    let age: number | undefined;
    if (birthDate) {
      const diff = Date.now() - new Date(birthDate).getTime();
      age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
    }

    return {
      id: r.id as string,
      patient_id: r.patient_id as string,
      doctor_id: r.doctor_id as string | null,
      tree_version_id: r.tree_version_id as string | null,
      answers: Array.isArray(r.answers) ? (r.answers as CaseItem["answers"]) : [],
      symptoms: Array.isArray(r.symptoms) ? (r.symptoms as string[]) : [],
      absent_symptoms: mockCase?.absent_symptoms,
      not_sure_symptoms: mockCase?.not_sure_symptoms,
      symptom_context: (r.symptom_context as Record<string, CaseItem["symptom_context"][string]>) || {},
      urgency: (r.urgency as CaseItem["urgency"]) || "green",
      red_flags: Array.isArray(r.red_flags) ? (r.red_flags as CaseItem["red_flags"]) : [],
      likelihoods: [], // Strictly omitted for physician view (decision support only, no disease suggestions)
      area_code: (r.area_code as string) || null,
      status: (r.status as CaseItem["status"]) || "new",
      completed_at: (r.completed_at as string) || null,
      created_at: (r.created_at as string) || new Date().toISOString(),
      updated_at: (r.updated_at as string) || new Date().toISOString(),
      patient: {
        id: (patientData?.id as string) || (r.patient_id as string),
        full_name: (patientData?.full_name as string) || "Anonymous Patient",
        first_name: ((patientData?.full_name as string) || "Patient").split(" ")[0] || "Patient",
        birth_date: birthDate,
        age,
        sex: patientProfile?.sex as "male" | "female" | "other" | undefined,
        blood_group: patientProfile?.blood_group as string | undefined,
      },
    };
  } catch (err) {
    console.warn("Could not fetch case by ID from Supabase:", err);
    return mockCase || null;
  }
}

/**
 * Fetch Gemini brief for a case from `case_briefs`.
 */
export async function getCaseBrief(caseId: string): Promise<CaseBrief | null> {
  if (isMockMode()) {
    return localBriefsState[caseId] || localBriefsState["case-red-001"] || null;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("case_briefs")
      .select("*")
      .eq("case_id", caseId)
      .maybeSingle();

    if (error || !data) {
      return localBriefsState[caseId] || null;
    }

    const b = data as unknown as Record<string, unknown>;
    return {
      case_id: b.case_id as string,
      status: (b.status as CaseBrief["status"]) || "ready",
      brief_text: (b.brief_text as string) || null,
      brief_json: (b.brief_json as CaseBrief["brief_json"]) || null,
      model: (b.model as string) || "gemini-2.5-flash",
      sources: (b.sources as CaseBrief["sources"]) || [],
      created_at: (b.created_at as string) || new Date().toISOString(),
      updated_at: (b.updated_at as string) || new Date().toISOString(),
    };
  } catch (err) {
    console.warn("Error fetching case brief:", err);
    return localBriefsState[caseId] || null;
  }
}

/**
 * Request or regenerate Gemini AI brief via `POST /v1/cases/{id}/brief`.
 */
export async function regenerateBrief(caseId: string): Promise<CaseBrief> {
  if (isMockMode()) {
    await new Promise((r) => setTimeout(r, 800));
    const brief = localBriefsState[caseId] || {
      case_id: caseId,
      status: "ready",
      brief_text: "Regenerated AI brief analyzing clinical symptoms and patient history.",
      brief_json: {
        summary: "Regenerated summary synthesized by Gemini 2.5 Flash from updated records.",
        key_history: ["Baseline healthy adult", "No recent hospitalizations"],
        red_flags: [],
        allergies: ["No known drug allergies"],
        current_medicines: ["None"],
        recent_tests: [],
        sources: [],
      },
      model: "gemini-2.5-flash",
      sources: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    brief.status = "ready";
    localBriefsState[caseId] = brief;
    return brief;
  }

  try {
    const response = await apiFetch<CaseBrief>(`/v1/cases/${caseId}/brief`, {
      method: "POST",
    });
    return response;
  } catch (err) {
    console.warn("Backend brief generation failed, returning mock:", err);
    return localBriefsState[caseId] || localBriefsState["case-red-001"];
  }
}

/**
 * Fetch patient's full life health record (profile, allergies, chronic conditions, timeline, documents).
 */
export async function getPatientWholeLifeRecord(patientId: string): Promise<WholeLifeRecord | null> {
  const mockRecord = localRecordsState[patientId];

  if (isMockMode()) {
    return mockRecord || localRecordsState["pat-001"] || null;
  }

  try {
    const supabase = createClient();

    // 1. Fetch patient profile
    const { data: profileData } = await supabase
      .from("patient_profiles")
      .select("*, profiles:user_id(full_name)")
      .eq("user_id", patientId)
      .maybeSingle();

    // 2. Fetch record entries
    const { data: recordEntries } = await supabase
      .from("record_entries")
      .select("*")
      .eq("patient_id", patientId)
      .order("occurred_on", { ascending: false });

    // 3. Fetch documents
    const { data: documents } = await supabase
      .from("documents")
      .select("*")
      .eq("patient_id", patientId)
      .order("doc_date", { ascending: false });

    // 4. Fetch past prescriptions
    const { data: prescriptions } = await supabase
      .from("prescriptions")
      .select("*, doctor:doctor_id(full_name)")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false });

    // 5. Fetch past test orders
    const { data: testOrders } = await supabase
      .from("test_orders")
      .select("*")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false });

    // 6. Fetch patient story
    const { data: storyData } = await supabase
      .from("patient_stories")
      .select("story_text")
      .eq("patient_id", patientId)
      .maybeSingle();

    if (!profileData) {
      return mockRecord || null;
    }

    const p = profileData as unknown as Record<string, unknown>;
    const pProfiles = p.profiles as Record<string, unknown> | null;

    return {
      patient: {
        user_id: patientId,
        full_name: (pProfiles?.full_name as string) || "Anonymous Patient",
        birth_date: (p.birth_date as string) || null,
        sex: (p.sex as "male" | "female" | "other") || null,
        blood_group: (p.blood_group as string) || null,
        allergies: Array.isArray(p.allergies) ? (p.allergies as string[]) : [],
        chronic_conditions: Array.isArray(p.chronic_conditions) ? (p.chronic_conditions as string[]) : [],
        area_code: (p.area_code as string) || null,
        district_code: (p.district_code as string) || null,
        emergency_contact: (p.emergency_contact as WholeLifeRecord["patient"]["emergency_contact"]) || null,
        consent_at: p.consent_at as string | undefined,
        consent_version: p.consent_version as string | undefined,
        onboarded: p.onboarded as boolean | undefined,
      },
      allergies: Array.isArray(p.allergies) ? (p.allergies as string[]) : [],
      chronic_conditions: Array.isArray(p.chronic_conditions) ? (p.chronic_conditions as string[]) : [],
      record_entries: (recordEntries as unknown as RecordEntry[]) || [],
      documents: (documents as unknown as WholeLifeRecord["documents"]) || [],
      prescriptions: (prescriptions as unknown as WholeLifeRecord["prescriptions"]) || [],
      test_orders: (testOrders as unknown as WholeLifeRecord["test_orders"]) || [],
      story: storyData?.story_text || mockRecord?.story || null,
    };
  } catch (err) {
    console.warn("Could not fetch full life record, returning mock:", err);
    return mockRecord || null;
  }
}

/**
 * Generate or refresh "Patient Story" via `POST /v1/patients/{id}/story`.
 */
export async function generatePatientStory(patientId: string): Promise<string> {
  if (isMockMode()) {
    await new Promise((r) => setTimeout(r, 600));
    return (
      localRecordsState[patientId]?.story ||
      "Patient with well-documented longitudinal clinical records in HealthBridge 360, under ongoing ambulatory review."
    );
  }

  try {
    const res = await apiFetch<{ story: string }>(`/v1/patients/${patientId}/story`, {
      method: "POST",
    });
    return res.story;
  } catch (err) {
    console.warn("Patient story API call failed, falling back to mock story:", err);
    return localRecordsState[patientId]?.story || "Longitudinal patient summary currently being compiled.";
  }
}

/**
 * Log access to patient record or document via RPC `log_access`.
 * Crucial for medical audit and patient trust.
 */
export async function logDoctorAccess(
  patientId: string,
  action: string,
  resourceType: string,
  resourceId?: string
): Promise<void> {
  if (isMockMode()) {
    return;
  }

  try {
    const supabase = createClient();
    await supabase.rpc("log_access", {
      patient_id: patientId,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
    });
  } catch (err) {
    console.warn("Could not execute log_access RPC:", err);
  }
}

/**
 * Submit clinical decisions and complete visit:
 * 1. Inserts `diagnoses` rows
 * 2. Inserts `prescriptions` row
 * 3. Inserts `test_orders` rows
 * 4. Calls `POST /v1/cases/{id}/complete` to set status='completed' & generate patient summary
 */
export async function submitVisitDecision(payload: VisitCompletionPayload): Promise<void> {
  const { case_id, diagnoses, prescription_items, test_orders, clinical_notes } = payload;

  // In mock mode & local bridge, update state immediately so Patient sees Rx & Clinic sees ordered tests
  const targetCase = localCasesState.find((c) => c.id === case_id);
  if (targetCase) {
    targetCase.status = "completed";
    targetCase.completed_at = new Date().toISOString();
  }

  const primaryDiag = diagnoses[0];
  const diseaseInfo = primaryDiag?.disease_slug
    ? DISEASES_LOOKUP[primaryDiag.disease_slug]
    : undefined;
  const diseaseNameEn =
    primaryDiag?.free_text ||
    diseaseInfo?.en ||
    (primaryDiag?.disease_slug ? primaryDiag.disease_slug.replace(/_/g, " ") : "Clinical Consultation");
  const diseaseNameBn =
    primaryDiag?.free_text ||
    diseaseInfo?.bn ||
    diseaseNameEn;

  publishDoctorPrescriptionBridge({
    caseId: case_id,
    patientId: targetCase?.patient_id || "mock-user-001",
    patientName: targetCase?.patient?.full_name || "Anika Rahman",
    doctorName: MOCK_APPROVED_DOCTOR.full_name || "Dr. Rafiqul Islam",
    doctorSpecialty: MOCK_APPROVED_DOCTOR.specialty || "Internal Medicine",
    clinicOrHospital: MOCK_APPROVED_DOCTOR.hospital || "Green Life Hospital",
    diseaseNameEn,
    diseaseNameBn,
    diseaseSlug: primaryDiag?.disease_slug || null,
    urgency: targetCase?.urgency || "green",
    clinicalNotes: clinical_notes,
    prescriptionItems: prescription_items.filter((i) => i.drug.trim().length > 0),
    testOrders: test_orders
      .filter((t) => t.test_name.trim().length > 0)
      .map((t) => ({ test_name: t.test_name, instructions: t.instructions })),
  });

  if (isMockMode()) {
    await new Promise((r) => setTimeout(r, 350));
    return;
  }

  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const doctorId = session?.user.id || "mock-doctor";

    let patientId = targetCase?.patient_id;
    if (!patientId) {
      const { data: cRow } = await supabase
        .from("cases")
        .select("patient_id")
        .eq("id", case_id)
        .maybeSingle();
      patientId = cRow?.patient_id || "";
    }

    // 1. Insert diagnoses
    if (diagnoses.length > 0) {
      const { error: diagErr } = await supabase.from("diagnoses").insert(
        diagnoses.map((d) => ({
          case_id,
          doctor_id: doctorId,
          disease_slug: d.disease_slug,
          free_text: d.free_text,
          decision: d.decision,
          notes: d.notes || null,
        }))
      );
      if (diagErr) throw diagErr;
    }

    // 2. Insert prescription if items present
    if (prescription_items.length > 0) {
      const { error: rxErr } = await supabase.from("prescriptions").insert({
        case_id,
        patient_id: patientId,
        doctor_id: doctorId,
        items: prescription_items,
        notes: clinical_notes || null,
      });
      if (rxErr) throw rxErr;
    }

    // 3. Insert test orders if present
    if (test_orders.length > 0) {
      const { error: testErr } = await supabase.from("test_orders").insert(
        test_orders.map((t) => ({
          case_id,
          patient_id: patientId,
          doctor_id: doctorId,
          test_name: t.test_name,
          instructions: t.instructions || null,
          status: "ordered",
        }))
      );
      if (testErr) throw testErr;
    }

    // 4. Call POST /v1/cases/{id}/complete
    await apiFetch(`/v1/cases/${case_id}/complete`, {
      method: "POST",
      body: JSON.stringify({
        notes: clinical_notes,
      }),
    });
  } catch (err) {
    console.error("Could not finalize visit via Supabase/API:", err);
    throw err;
  }
}

/**
 * Fetch all patients allocated to this doctor.
 */
export async function getAllocatedPatients(doctorId: string): Promise<AllocatedPatientSummary[]> {
  if (isMockMode()) {
    return MOCK_ALLOCATED_PATIENTS;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("patient_doctors")
      .select(
        `patient_id,
        patient:patient_id (
          full_name
        ),
        patient_profile:patient_id (
          birth_date,
          sex,
          blood_group,
          area_code,
          chronic_conditions
        )`
      )
      .eq("doctor_id", doctorId)
      .eq("status", "active");

    if (error || !data || data.length === 0) {
      return [];
    }

    return (data as unknown[]).map((row: unknown) => {
      const r = row as Record<string, unknown>;
      const patientData = r.patient as Record<string, unknown> | null;
      const patientProfile = r.patient_profile as Record<string, unknown> | null;

      const birthDate = patientProfile?.birth_date as string | undefined;
      let age = 30;
      if (birthDate) {
        const diff = Date.now() - new Date(birthDate).getTime();
        age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      }

      const chronicConditions = Array.isArray(patientProfile?.chronic_conditions)
        ? (patientProfile?.chronic_conditions as string[])
        : [];

      return {
        patient_id: r.patient_id as string,
        full_name: (patientData?.full_name as string) || "Anonymous Patient",
        age,
        sex: (patientProfile?.sex as "male" | "female" | "other") || "male",
        blood_group: (patientProfile?.blood_group as string) || null,
        last_visit_date: null,
        active_cases_count: 1,
        total_visits_count: 1,
        chronic_conditions_count: chronicConditions.length,
      };
    });
  } catch (err) {
    console.warn("Error fetching allocated patients:", err);
    if (isMockMode()) {
      return MOCK_ALLOCATED_PATIENTS;
    }
    return [];
  }
}

/**
 * Add a record entry as `source='doctor'` to patient's lifelong record.
 */
export async function addDoctorRecordEntry(
  patientId: string,
  entry: {
    type: RecordEntry["type"];
    title: string;
    details: Record<string, string | number | boolean | null>;
    occurred_on: string;
  }
): Promise<RecordEntry> {
  const newEntry: RecordEntry = {
    id: `rec-doc-${Date.now()}`,
    patient_id: patientId,
    type: entry.type,
    title: entry.title,
    details: entry.details,
    occurred_on: entry.occurred_on,
    source: "doctor",
    created_by: "Doctor",
    created_at: new Date().toISOString(),
  };

  if (!localRecordsState[patientId]) {
    localRecordsState[patientId] = {
      patient: {
        user_id: patientId,
        full_name: "Patient",
        birth_date: null,
        sex: "male",
        blood_group: null,
        allergies: [],
        chronic_conditions: [],
        area_code: null,
      },
      allergies: [],
      chronic_conditions: [],
      record_entries: [],
      documents: [],
      prescriptions: [],
      test_orders: [],
    };
  }

  localRecordsState[patientId].record_entries.unshift(newEntry);

  if (isMockMode()) {
    return newEntry;
  }

  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const doctorId = session?.user.id || "";

    const { data, error } = await supabase
      .from("record_entries")
      .insert({
        patient_id: patientId,
        type: entry.type,
        title: entry.title,
        details: entry.details,
        occurred_on: entry.occurred_on,
        source: "doctor",
        created_by: doctorId,
      })
      .select()
      .single();

    if (error) throw error;
    return data as unknown as RecordEntry;
  } catch (err) {
    console.warn("Error inserting record entry, stored locally:", err);
    return newEntry;
  }
}
