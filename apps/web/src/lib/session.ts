import { createClient as createServerClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { LOCALE_COOKIE_NAME, type Locale } from "@/i18n/request";

export type UserRole = "patient" | "doctor" | "clinic" | "admin";
export type DoctorStatus = "pending" | "approved" | "rejected";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  doctorStatus: DoctorStatus | null;
  locale: Locale;
  fullName?: string;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: Locale = rawLocale === "en" ? "en" : "bn";

  // Check for mock user bypass in development or testing
  const mockRole = cookieStore.get("MOCK_USER_ROLE")?.value as UserRole | undefined;
  const mockDoctorStatus = (cookieStore.get("MOCK_DOCTOR_STATUS")?.value as DoctorStatus) || (mockRole === "doctor" ? "approved" : null);
  if (mockRole && ["patient", "doctor", "clinic", "admin"].includes(mockRole)) {
    return {
      id: mockRole === "clinic" ? "mock-clinic-001" : "mock-user-001",
      email: `${mockRole}@healthbridge360.local`,
      role: mockRole,
      doctorStatus: mockDoctorStatus,
      locale,
      fullName:
        mockRole === "doctor"
          ? "Dr. Rafiqul Islam"
          : mockRole === "patient"
          ? "Anika Rahman"
          : mockRole === "clinic"
          ? "Ibn Sina Diagnostic & Clinic"
          : "System Admin",
    };
  }

  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    // Fetch profile role and preferred language
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, preferred_language, full_name")
      .eq("id", user.id)
      .single();

    const role: UserRole = (profile?.role as UserRole) || (user.user_metadata?.role as UserRole) || "patient";

    let doctorStatus: DoctorStatus | null = null;
    if (role === "doctor") {
      const { data: doctorProfile } = await supabase
        .from("doctor_profiles")
        .select("status")
        .eq("user_id", user.id)
        .single();
      doctorStatus = (doctorProfile?.status as DoctorStatus) || "pending";
    }

    const preferredLocale = (profile?.preferred_language as Locale) || locale;

    return {
      id: user.id,
      email: user.email || "",
      role,
      doctorStatus,
      locale: preferredLocale,
      fullName: profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0],
    };
  } catch (err) {
    console.warn("Could not retrieve Supabase session:", err);
    return null;
  }
}
