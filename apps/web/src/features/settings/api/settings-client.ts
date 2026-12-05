import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";
import type { UserSettingsProfile, AlertSubscriptionData, AreaItem } from "../types";
import {
  MOCK_SETTINGS_PROFILE,
  MOCK_AREAS,
  MOCK_ALERT_SUBSCRIPTION,
  MOCK_EXPORT_PAYLOAD,
} from "../mocks/mock-settings";

function isMockMode(): boolean {
  if (env.NEXT_PUBLIC_USE_MOCKS) return true;
  if (typeof document !== "undefined" && document.cookie.includes("MOCK_USER_ROLE=")) {
    return true;
  }
  return false;
}

export async function getUserSettingsProfile(): Promise<UserSettingsProfile> {
  if (isMockMode()) {
    return MOCK_SETTINGS_PROFILE;
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return MOCK_SETTINGS_PROFILE;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, avatar_url, role, preferred_language")
      .eq("id", user.id)
      .single();

    const isGoogle = user.app_metadata?.provider === "google" ||
      user.identities?.some((id) => id.provider === "google");

    return {
      id: user.id,
      email: user.email || "",
      role: (profile?.role as UserSettingsProfile["role"]) || "patient",
      fullName: profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
      avatarUrl: profile?.avatar_url || null,
      preferredLanguage: (profile?.preferred_language as UserSettingsProfile["preferredLanguage"]) || "bn",
      isGoogleUser: !!isGoogle,
    };
  } catch (err) {
    console.warn("Failed to get profile from Supabase, using mock:", err);
    return MOCK_SETTINGS_PROFILE;
  }
}

export async function updateProfileName(fullName: string): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    MOCK_SETTINGS_PROFILE.fullName = fullName;
    return { success: true };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("No active session");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", user.id);

    if (error) throw error;
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update profile";
    return { success: false, error: msg };
  }
}

export async function uploadAvatar(file: File): Promise<{ success: boolean; url?: string; error?: string }> {
  if (isMockMode()) {
    const fakeUrl = URL.createObjectURL(file);
    MOCK_SETTINGS_PROFILE.avatarUrl = fakeUrl;
    return { success: true, url: fakeUrl };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("No active session");

    const fileExt = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/avatar-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    // Update profile with avatar url
    await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", user.id);

    return { success: true, url: publicUrl };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to upload avatar";
    return { success: false, error: msg };
  }
}

export async function changeUserPassword(password: string): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    return { success: true };
  }

  try {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to change password";
    return { success: false, error: msg };
  }
}

export async function signOutUser(scope: "local" | "global" = "local"): Promise<void> {
  try {
    const supabase = createClient();
    await supabase.auth.signOut({ scope });
  } catch {
    // Ignore error
  }

  if (typeof document !== "undefined") {
    document.cookie = "MOCK_USER_ROLE=; path=/; max-age=0";
  }
}

export async function getAreaCatalog(): Promise<AreaItem[]> {
  if (isMockMode()) {
    return MOCK_AREAS;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("areas")
      .select("code, level, name_en, name_bn, parent_code")
      .order("name_en");

    if (error || !data || data.length === 0) {
      return MOCK_AREAS;
    }

    return data as AreaItem[];
  } catch {
    return MOCK_AREAS;
  }
}

export async function getUserAlertSubscriptions(userId: string): Promise<AlertSubscriptionData> {
  if (isMockMode()) {
    return MOCK_ALERT_SUBSCRIPTION;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("alert_subscriptions")
      .select("user_id, area_code, email, in_app, enabled")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return {
        userId,
        areaCode: "BD1322",
        email: true,
        inApp: true,
        enabled: true,
        optOutDiseases: [],
      };
    }

    return {
      userId: data.user_id,
      areaCode: data.area_code,
      email: data.email,
      inApp: data.in_app,
      enabled: data.enabled,
      optOutDiseases: [],
    };
  } catch {
    return MOCK_ALERT_SUBSCRIPTION;
  }
}

export async function saveUserAlertSubscriptions(
  data: AlertSubscriptionData
): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    Object.assign(MOCK_ALERT_SUBSCRIPTION, data);
    return { success: true };
  }

  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("alert_subscriptions")
      .upsert(
        {
          user_id: data.userId,
          area_code: data.areaCode,
          email: data.email,
          in_app: data.inApp,
          enabled: data.enabled,
        },
        { onConflict: "user_id" }
      );

    if (error) throw error;
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save alert preferences";
    return { success: false, error: msg };
  }
}

export async function exportUserDataJSON(userId: string): Promise<Record<string, unknown>> {
  if (isMockMode()) {
    return MOCK_EXPORT_PAYLOAD;
  }

  try {
    const supabase = createClient();

    const [profileRes, patientRes, recordRes, docsRes, casesRes, followupsRes] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("patient_profiles").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("record_entries").select("*").eq("patient_id", userId),
        supabase.from("documents").select("id, title, kind, doc_date, ai_summary, created_at").eq("patient_id", userId),
        supabase.from("cases").select("id, symptoms, urgency, status, created_at, completed_at").eq("patient_id", userId),
        supabase.from("follow_ups").select("id, case_id, due_at, status, outcome, note, created_at").eq("patient_id", userId),
      ]);

    return {
      export_version: "1.0",
      exported_at: new Date().toISOString(),
      profile: profileRes.data || null,
      patient_profile: patientRes.data || null,
      record_entries: recordRes.data || [],
      documents: docsRes.data || [],
      cases: casesRes.data || [],
      follow_ups: followupsRes.data || [],
    };
  } catch (err) {
    console.error("Export error:", err);
    return MOCK_EXPORT_PAYLOAD;
  }
}

export async function requestAccountDeletion(userId: string): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    await signOutUser("local");
    return { success: true };
  }

  try {
    const supabase = createClient();

    // Insert an audit log entry requesting deletion
    await supabase.from("audit_logs").insert({
      actor_id: userId,
      action: "account_delete_requested",
      entity: "profiles",
      entity_id: userId,
      diff: {
        timestamp: new Date().toISOString(),
        request: "User requested permanent account closure",
      },
    });

    // Sign out everywhere
    await signOutUser("global");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to request deletion";
    return { success: false, error: msg };
  }
}
