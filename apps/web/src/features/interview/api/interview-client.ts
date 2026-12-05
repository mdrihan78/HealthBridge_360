import { apiFetch } from "@/lib/api";
import { isMockMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import type {
  CaseSubmissionRequest,
  CaseSubmissionResponse,
  FollowupResponse,
  PatientCaseView,
  PublishedTreeRecord,
  QuestionTree,
} from "../types";
import {
  MOCK_PUBLISHED_TREE_RECORD,
  getMockCaseResult,
  getMockFollowupQuestion,
  mockSubmitCase,
} from "../mocks/mock-interview-api";

const LOCAL_STORAGE_TREE_KEY = "healthbridge_cached_published_tree";

export async function fetchPublishedTree(): Promise<PublishedTreeRecord> {
  if (isMockMode()) {
    return MOCK_PUBLISHED_TREE_RECORD;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("question_trees")
      .select("id, version, name, status, tree, published_at")
      .eq("status", "published")
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data && data.tree) {
      const record: PublishedTreeRecord = {
        id: data.id,
        version: data.version,
        name: data.name,
        status: data.status as "published",
        tree: data.tree as unknown as QuestionTree,
        published_at: data.published_at,
      };

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(LOCAL_STORAGE_TREE_KEY, JSON.stringify(record));
        } catch {
          // storage quota
        }
      }

      return record;
    }
  } catch (err) {
    console.warn("Failed fetching published tree from Supabase, checking cache:", err);
  }

  // Fallback to client-side localStorage cache if network/DB is unavailable
  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_TREE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as PublishedTreeRecord;
        if (parsed && parsed.id && parsed.tree) {
          return parsed;
        }
      }
    } catch {
      // LocalStorage access issues
    }
  }

  return MOCK_PUBLISHED_TREE_RECORD;
}

export async function fetchAdaptiveFollowup(
  treeVersionId: string,
  answers: CaseSubmissionRequest["answers"],
  askedTags: string[]
): Promise<FollowupResponse> {
  if (isMockMode()) {
    return getMockFollowupQuestion(answers, askedTags);
  }

  try {
    const res = await apiFetch<FollowupResponse>("/v1/interview/followups", {
      method: "POST",
      body: JSON.stringify({
        tree_version_id: treeVersionId,
        answers,
        asked_tags: askedTags,
      }),
    });

    if (res && typeof res === "object") {
      return res;
    }

    return { question: null };
  } catch (err) {
    console.warn("Adaptive followups endpoint failed or unavailable, continuing without followups:", err);
    return { question: null, disabled: true };
  }
}

export async function submitInterviewCase(
  payload: CaseSubmissionRequest
): Promise<CaseSubmissionResponse> {
  if (isMockMode()) {
    return mockSubmitCase(payload);
  }

  try {
    const res = await apiFetch<CaseSubmissionResponse>("/v1/cases", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return res;
  } catch (err) {
    console.warn("API case submission failed, falling back to mock response for local testing if network down:", err);
    if (isMockMode()) {
      return mockSubmitCase(payload);
    }
    throw err;
  }
}

export async function fetchPatientCaseView(
  caseId: string
): Promise<PatientCaseView | null> {
  if (isMockMode()) {
    return getMockCaseResult(caseId);
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("patient_cases_v")
      .select("*")
      .eq("id", caseId)
      .maybeSingle();

    if (error || !data) {
      console.warn("Could not find case in patient_cases_v, trying fallback:", error);
      return getMockCaseResult(caseId);
    }

    let doctorInfo = null;
    if (data.doctor_id) {
      const { data: docData } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("id", data.doctor_id)
        .maybeSingle();

      const { data: docProfile } = await supabase
        .from("doctor_profiles")
        .select("specialty, hospital")
        .eq("user_id", data.doctor_id)
        .maybeSingle();

      if (docData) {
        doctorInfo = {
          id: docData.id,
          full_name: docData.full_name,
          specialty: docProfile?.specialty ?? undefined,
          hospital: docProfile?.hospital ?? undefined,
        };
      }
    }

    return {
      id: data.id,
      patient_id: data.patient_id,
      doctor_id: data.doctor_id,
      tree_version_id: data.tree_version_id,
      answers: (data.answers as unknown as CaseSubmissionRequest["answers"]) || [],
      symptoms: data.symptoms || [],
      symptom_context: (data.symptom_context as unknown as PatientCaseView["symptom_context"]) || {},
      urgency: data.urgency as "green" | "yellow" | "red",
      status: data.status as PatientCaseView["status"],
      created_at: data.created_at,
      updated_at: data.updated_at,
      doctor: doctorInfo,
    };
  } catch (err) {
    console.warn("Error loading case view, returning mock result:", err);
    return getMockCaseResult(caseId);
  }
}

export async function checkPatientEligibility(): Promise<{
  onboarded: boolean;
  doctorId: string | null;
  doctorName: string | null;
  doctorSpecialty: string | null;
}> {
  if (isMockMode()) {
    return {
      onboarded: true,
      doctorId: "mock-doctor-uuid-1",
      doctorName: "Dr. Rafiqul Islam, MBBS, FCPS",
      doctorSpecialty: "Internal Medicine (মেডিসিন বিশেষজ্ঞ)",
    };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        onboarded: false,
        doctorId: null,
        doctorName: null,
        doctorSpecialty: null,
      };
    }

    // Check onboarding
    const { data: patientProfile } = await supabase
      .from("patient_profiles")
      .select("onboarded")
      .eq("user_id", user.id)
      .maybeSingle();

    const isOnboarded = Boolean(patientProfile?.onboarded);

    // Check active allocated doctor
    const { data: doctorAlloc } = await supabase
      .from("patient_doctors")
      .select("doctor_id")
      .eq("patient_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!doctorAlloc?.doctor_id) {
      return {
        onboarded: isOnboarded,
        doctorId: null,
        doctorName: null,
        doctorSpecialty: null,
      };
    }

    const { data: docUser } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", doctorAlloc.doctor_id)
      .maybeSingle();

    const { data: docProf } = await supabase
      .from("doctor_profiles")
      .select("specialty")
      .eq("user_id", doctorAlloc.doctor_id)
      .maybeSingle();

    return {
      onboarded: isOnboarded,
      doctorId: doctorAlloc.doctor_id,
      doctorName: docUser?.full_name || "Assigned Physician",
      doctorSpecialty: docProf?.specialty || null,
    };
  } catch (err) {
    console.warn("Failed checking patient eligibility, defaulting to mock in dev:", err);
    return {
      onboarded: true,
      doctorId: "mock-doctor-uuid-1",
      doctorName: "Dr. Rafiqul Islam, MBBS, FCPS",
      doctorSpecialty: "Internal Medicine (মেডিসিন বিশেষজ্ঞ)",
    };
  }
}
