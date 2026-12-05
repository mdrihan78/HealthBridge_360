import { createClient as createServerClient } from "@/lib/supabase/server";
import { isMockMode } from "@/lib/env";
import type {
  AdminOverviewStats,
  WeeklyCaseTrend,
  PendingItem,
  DoctorApprovalItem,
  UserDirectoryItem,
  AuditLogItem,
} from "../types";
import {
  MOCK_ADMIN_STATS,
  MOCK_WEEKLY_TRENDS,
  MOCK_PENDING_ITEMS,
} from "../mocks/mock-overview";
import { MOCK_DOCTORS } from "../mocks/mock-doctors";
import { MOCK_USERS } from "../mocks/mock-users";
import { MOCK_AUDIT_LOGS } from "../mocks/mock-audit";

export async function getAdminOverview(): Promise<{
  stats: AdminOverviewStats;
  weeklyTrends: WeeklyCaseTrend[];
  pendingItems: PendingItem[];
}> {
  if (isMockMode()) {
    return {
      stats: MOCK_ADMIN_STATS,
      weeklyTrends: MOCK_WEEKLY_TRENDS,
      pendingItems: MOCK_PENDING_ITEMS,
    };
  }

  try {
    const supabase = await createServerClient();

    const [
      { count: patientCount },
      { count: documentsProcessed },
      { count: casesThisWeek },
      { count: redCasesThisWeek },
      { data: profilesData, error: pError },
      { data: dpData, error: dpError },
      { data: pendingSignals, error: sigError },
    ] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "patient"),
      supabase.from("documents").select("*", { count: "exact", head: true }),
      supabase
        .from("cases")
        .select("*", { count: "exact", head: true })
        .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
      supabase
        .from("cases")
        .select("*", { count: "exact", head: true })
        .eq("urgency", "red")
        .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
      supabase.from("profiles").select("*").eq("role", "doctor").order("created_at", { ascending: false }),
      supabase.from("doctor_profiles").select("*").order("created_at", { ascending: false }),
      supabase
        .from("outbreak_signals")
        .select("id, disease_slug, area_code, case_count, baseline_mean, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    if (pError) console.error("Error fetching doctor profiles in getAdminOverview:", pError);
    if (dpError) console.error("Error fetching doctor_profiles in getAdminOverview:", dpError);
    if (sigError) console.error("Error fetching outbreak signals in getAdminOverview:", sigError);

    const dpMap = new Map((dpData || []).map((d) => [d.user_id, d]));
    const processedDocIds = new Set<string>();

    let approvedDoctorCount = 0;
    let pendingDoctorCount = 0;
    let rejectedDoctorCount = 0;
    const pendingItems: PendingItem[] = [];

    // 1. Process all accounts registered with role='doctor'
    for (const p of profilesData || []) {
      processedDocIds.add(p.id);
      const dp = dpMap.get(p.id);
      const docStatus = dp?.status || "pending";

      if (docStatus === "approved") {
        approvedDoctorCount++;
      } else if (docStatus === "rejected") {
        rejectedDoctorCount++;
      } else {
        pendingDoctorCount++;
        pendingItems.push({
          id: p.id,
          type: "doctor_approval",
          title: p.full_name || "Doctor Applicant",
          subtitle: `BMDC: ${dp?.bmdc_number || "Pending"} · ${dp?.specialty || "General Medicine"} · ${dp?.hospital || ""}`,
          createdAt: dp?.created_at || p.created_at,
          href: `/admin/doctors?id=${p.id}`,
        });
      }
    }

    // 2. Process any doctor_profiles row whose profile didn't match role='doctor'
    for (const dp of dpData || []) {
      if (!processedDocIds.has(dp.user_id)) {
        processedDocIds.add(dp.user_id);
        if (dp.status === "approved") {
          approvedDoctorCount++;
        } else if (dp.status === "rejected") {
          rejectedDoctorCount++;
        } else {
          pendingDoctorCount++;
          pendingItems.push({
            id: dp.user_id,
            type: "doctor_approval",
            title: "Doctor Applicant",
            subtitle: `BMDC: ${dp.bmdc_number || "Pending"} · ${dp.specialty || "General Medicine"} · ${dp.hospital || ""}`,
            createdAt: dp.created_at,
            href: `/admin/doctors?id=${dp.user_id}`,
          });
        }
      }
    }

    // 3. Process outbreak signals
    if (pendingSignals) {
      for (const sig of pendingSignals) {
        pendingItems.push({
          id: sig.id,
          type: "outbreak_signal",
          title: `Outbreak Signal: ${sig.disease_slug} (${sig.area_code})`,
          subtitle: `${sig.case_count} cases vs baseline ${sig.baseline_mean?.toFixed(1) || "N/A"}`,
          urgency: "red",
          createdAt: sig.created_at || new Date().toISOString(),
          href: "/admin/outbreaks",
        });
      }
    }

    return {
      stats: {
        patientCount: patientCount ?? 0,
        approvedDoctorCount,
        pendingDoctorCount,
        rejectedDoctorCount,
        casesThisWeek: casesThisWeek ?? 0,
        redCasesThisWeek: redCasesThisWeek ?? 0,
        documentsProcessed: documentsProcessed ?? 0,
      },
      weeklyTrends: [],
      pendingItems,
    };
  } catch (err) {
    console.error("Failed to fetch admin overview in admin-server:", err);
    return {
      stats: {
        patientCount: 0,
        approvedDoctorCount: 0,
        pendingDoctorCount: 0,
        rejectedDoctorCount: 0,
        casesThisWeek: 0,
        redCasesThisWeek: 0,
        documentsProcessed: 0,
      },
      weeklyTrends: [],
      pendingItems: [],
    };
  }
}

export async function getDoctors(
  status?: "pending" | "approved" | "rejected" | "all"
): Promise<DoctorApprovalItem[]> {
  if (isMockMode()) {
    if (!status || status === "all") return [...MOCK_DOCTORS];
    return MOCK_DOCTORS.filter((d) => d.status === status);
  }

  try {
    const supabase = await createServerClient();
    
    // Query both profiles (role=doctor) and doctor_profiles flatly to avoid PostgREST embedding issues
    const [
      { data: profilesData, error: pError },
      { data: dpData, error: dpError },
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("role", "doctor").order("created_at", { ascending: false }),
      supabase.from("doctor_profiles").select("*").order("created_at", { ascending: false }),
    ]);

    if (pError) console.error("Error fetching profiles in getDoctors:", pError);
    if (dpError) console.error("Error fetching doctor_profiles in getDoctors:", dpError);

    const dpMap = new Map((dpData || []).map((d) => [d.user_id, d]));
    const processedIds = new Set<string>();
    const doctors: DoctorApprovalItem[] = [];

    // Process profiles with role='doctor'
    for (const p of profilesData || []) {
      processedIds.add(p.id);
      const dp = dpMap.get(p.id);
      const docStatus = (dp?.status as "pending" | "approved" | "rejected") || "pending";

      doctors.push({
        id: p.id,
        fullName: p.full_name || "Doctor Applicant",
        email: p.email || "",
        bmdcNumber: dp?.bmdc_number || "",
        specialty: dp?.specialty || "General Medicine",
        gender: dp?.gender || null,
        hospital: dp?.hospital || "",
        chamberAddress: dp?.chamber_address || null,
        bio: dp?.bio || null,
        areaCode: dp?.area_code || null,
        nidPhotoPath: dp?.nid_photo_path || null,
        nidPhotoUrl: null,
        status: docStatus,
        reviewedBy: dp?.reviewed_by || null,
        reviewedAt: dp?.reviewed_at || null,
        rejectionReason: dp?.rejection_reason || null,
        createdAt: dp?.created_at || p.created_at,
        updatedAt: dp?.updated_at || p.updated_at,
      });
    }

    // Process any doctor_profiles whose profile didn't have role='doctor'
    for (const dp of dpData || []) {
      if (!processedIds.has(dp.user_id)) {
        processedIds.add(dp.user_id);
        doctors.push({
          id: dp.user_id,
          fullName: "Doctor Applicant",
          email: "",
          bmdcNumber: dp.bmdc_number || "",
          specialty: dp.specialty || "General Medicine",
          gender: dp.gender || null,
          hospital: dp.hospital || "",
          chamberAddress: dp.chamber_address || null,
          bio: dp.bio || null,
          areaCode: dp.area_code || null,
          nidPhotoPath: dp.nid_photo_path || null,
          nidPhotoUrl: null,
          status: (dp.status as "pending" | "approved" | "rejected") || "pending",
          reviewedBy: dp.reviewed_by || null,
          reviewedAt: dp.reviewed_at || null,
          rejectionReason: dp.rejection_reason || null,
          createdAt: dp.created_at,
          updatedAt: dp.updated_at,
        });
      }
    }

    if (status && status !== "all") {
      return doctors.filter((d) => d.status === status);
    }

    return doctors;
  } catch (err) {
    console.error("Failed to fetch doctors in admin-server:", err);
    return [];
  }
}

export async function getUsers(params?: {
  search?: string;
  role?: string;
}): Promise<UserDirectoryItem[]> {
  if (isMockMode()) {
    let list = [...MOCK_USERS];
    if (params?.role && params.role !== "all") {
      list = list.filter((u) => u.role === params.role);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
      );
    }
    return list;
  }

  try {
    const supabase = await createServerClient();
    let query = supabase
      .from("profiles")
      .select("id, full_name, email, role, avatar_url, preferred_language, created_at")
      .order("created_at", { ascending: false });

    if (params?.role && params.role !== "all") {
      query = query.eq("role", params.role as "patient" | "doctor" | "admin");
    }

    if (params?.search) {
      query = query.or(
        `full_name.ilike.%${params.search}%,email.ilike.%${params.search}%`
      );
    }

    const { data, error } = await query;
    if (error) throw error;

    const rows = (data as unknown[]) as Array<{
      id: string;
      full_name: string | null;
      email: string | null;
      role: "patient" | "doctor" | "admin";
      avatar_url: string | null;
      preferred_language: string | null;
      created_at: string;
    }>;

    return rows.map((u) => ({
      id: u.id,
      fullName: u.full_name || "User",
      email: u.email || "No email",
      role: u.role,
      avatarUrl: u.avatar_url,
      preferredLanguage: u.preferred_language || "bn",
      createdAt: u.created_at,
      lastSignInAt: null,
    }));
  } catch (err) {
    console.error("Failed to fetch users in admin-server:", err);
    return [];
  }
}

export async function getAuditLogs(params?: {
  actor?: string;
  action?: string;
  entity?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  logs: AuditLogItem[];
  total: number;
}> {
  if (isMockMode()) {
    let list = [...MOCK_AUDIT_LOGS];
    if (params?.action && params.action !== "all") {
      list = list.filter((l) => l.action === params.action);
    }
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    return {
      logs: list.slice(start, start + limit),
      total: list.length,
    };
  }

  try {
    const supabase = await createServerClient();
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;

    let query = supabase
      .from("audit_logs")
      .select("id, actor_id, action, entity, entity_id, diff, created_at, profiles:actor_id(full_name, email)", {
        count: "exact",
      })
      .order("created_at", { ascending: false });

    if (params?.action && params.action !== "all") {
      query = query.eq("action", params.action);
    }
    if (params?.entity && params.entity !== "all") {
      query = query.eq("entity", params.entity);
    }
    if (params?.actor) {
      query = query.eq("actor_id", params.actor);
    }

    query = query.range(start, start + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;

    const rows = (data as unknown[]) as Array<{
      id: string;
      actor_id: string | null;
      action: string;
      entity: string;
      entity_id: string | null;
      diff: Record<string, unknown> | null;
      created_at: string;
      profiles?: { full_name?: string | null; email?: string | null } | null;
    }>;

    return {
      logs: rows.map((l) => ({
        id: l.id,
        actorId: l.actor_id,
        actorName: l.profiles?.full_name || "Admin",
        actorEmail: l.profiles?.email || null,
        action: l.action,
        entity: l.entity,
        entityId: l.entity_id,
        diff: l.diff || {},
        createdAt: l.created_at,
      })),
      total: count ?? rows.length,
    };
  } catch (err) {
    console.error("Failed to fetch audit logs in admin-server:", err);
    return {
      logs: [],
      total: 0,
    };
  }
}
