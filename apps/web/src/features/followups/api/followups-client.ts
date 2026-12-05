import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";
import type { FollowUpItem, FollowUpOutcome } from "../types";
import { MOCK_FOLLOW_UPS } from "../mocks/mock-followups";

function isMockMode(): boolean {
  if (env.NEXT_PUBLIC_USE_MOCKS) return true;
  if (typeof document !== "undefined" && document.cookie.includes("MOCK_USER_ROLE=")) {
    return true;
  }
  return false;
}

export async function fetchPatientFollowUps(): Promise<FollowUpItem[]> {
  if (isMockMode()) {
    return MOCK_FOLLOW_UPS;
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase
      .from("follow_ups")
      .select("id, case_id, patient_id, due_at, status, outcome, note, created_at")
      .eq("patient_id", user.id)
      .order("due_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return [];
    }

    // Attempt to enrich with case information
    const caseIds = data.map((d) => d.case_id);
    const { data: casesData } = await supabase
      .from("cases")
      .select("id, symptoms, doctor_id, created_at")
      .in("id", caseIds);

    const mapped: FollowUpItem[] = data.map((fu) => {
      const relatedCase = casesData?.find((c) => c.id === fu.case_id);
      return {
        id: fu.id,
        caseId: fu.case_id,
        patientId: fu.patient_id,
        dueAt: fu.due_at,
        status: fu.status,
        outcome: fu.outcome,
        note: fu.note,
        createdAt: fu.created_at,
        caseCreatedAt: relatedCase?.created_at,
        caseSymptoms: relatedCase?.symptoms,
      };
    });

    return mapped;
  } catch (err) {
    console.warn("Failed to fetch follow-ups from Supabase:", err);
    return [];
  }
}

export async function submitFollowUpResponse(
  followUpId: string,
  payload: { outcome: FollowUpOutcome; note?: string }
): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    const target = MOCK_FOLLOW_UPS.find((f) => f.id === followUpId);
    if (target) {
      target.status = "answered";
      target.outcome = payload.outcome;
      target.note = payload.note || null;
    }
    return { success: true };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("No active session");

    // 1. Update the follow-up record
    const { data: updatedFu, error: updateError } = await supabase
      .from("follow_ups")
      .update({
        status: "answered",
        outcome: payload.outcome,
        note: payload.note || null,
      })
      .eq("id", followUpId)
      .eq("patient_id", user.id)
      .select("case_id")
      .single();

    if (updateError) throw updateError;

    // 2. Fetch case to notify doctor
    const caseId = updatedFu?.case_id;
    if (caseId) {
      const { data: caseRow } = await supabase
        .from("cases")
        .select("doctor_id")
        .eq("id", caseId)
        .single();

      const doctorId = caseRow?.doctor_id;

      // Create notification for self (confirmation)
      await supabase.from("notifications").insert({
        user_id: user.id,
        type: "follow_up_answered",
        title: {
          en: "Follow-up Response Recorded",
          bn: "ফলো-আপ উত্তর সংরক্ষিত হয়েছে",
        },
        body: {
          en: `You reported feeling "${payload.outcome}" following your consultation.`,
          bn: `পরামর্শের পর আপনি "${payload.outcome === "improved" ? "ভালো" : payload.outcome === "same" ? "একই রকম" : "খারাপ"}" অবস্থা রিপোর্ট করেছেন।`,
        },
        data: {
          follow_up_id: followUpId,
          outcome: payload.outcome,
          case_id: caseId,
        },
      });

      // Attempt to notify doctor if doctorId is present (ignoring if RLS limits cross-user insert)
      if (doctorId) {
        try {
          await supabase.from("notifications").insert({
            user_id: doctorId,
            type: "follow_up_answered",
            title: {
              en: "Patient Follow-up Completed",
              bn: "রোগী ফলো-আপ সম্পন্ন করেছেন",
            },
            body: {
              en: `Patient reported outcome: ${payload.outcome}.`,
              bn: `রোগীর শারীরিক অবস্থার রিপোর্ট: ${payload.outcome === "improved" ? "উন্নতি" : payload.outcome === "same" ? "অপরিবর্তিত" : "অবনতি"}।`,
            },
            data: {
              follow_up_id: followUpId,
              outcome: payload.outcome,
              case_id: caseId,
            },
          });
        } catch {
          // Cross-user insert may be restricted by RLS on client
        }
      }
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to submit follow-up response";
    return { success: false, error: msg };
  }
}
