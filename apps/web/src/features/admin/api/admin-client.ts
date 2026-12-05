import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
import { isMockMode } from "@/lib/env";
import type {
  AdminOverviewStats,
  WeeklyCaseTrend,
  PendingItem,
  DoctorApprovalItem,
  UserDirectoryItem,
  AuditLogItem,
  RedFlagRule,
} from "../types";
import {
  MOCK_ADMIN_STATS,
  MOCK_WEEKLY_TRENDS,
  MOCK_PENDING_ITEMS,
} from "../mocks/mock-overview";
import { MOCK_DOCTORS } from "../mocks/mock-doctors";
import { MOCK_USERS } from "../mocks/mock-users";
import { MOCK_AUDIT_LOGS } from "../mocks/mock-audit";
import { MOCK_RED_FLAG_RULES } from "../mocks/mock-rules";

// Local in-memory state for mock mode so actions (approve, reject, revoke) persist during user session
let localDoctors = [...MOCK_DOCTORS];
const localAuditLogs = [...MOCK_AUDIT_LOGS];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface SupabaseDoctorPendingRow {
  user_id: string;
  bmdc_number: string | null;
  specialty: string | null;
  hospital: string | null;
  created_at: string;
  profiles: { full_name: string | null } | null;
}

interface SupabaseOutbreakRow {
  id: string;
  disease_slug: string;
  area_code: string;
  case_count: number;
  baseline_mean: number | null;
  created_at: string | null;
}

interface SupabaseProfileRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: "patient" | "doctor" | "admin";
  avatar_url: string | null;
  preferred_language: string | null;
  created_at: string;
}

interface SupabaseAuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  diff: Record<string, unknown> | null;
  created_at: string;
  profiles: { full_name: string | null; email: string | null } | null;
}

export async function getAdminOverview(): Promise<{
  stats: AdminOverviewStats;
  weeklyTrends: WeeklyCaseTrend[];
  pendingItems: PendingItem[];
}> {
  if (isMockMode()) {
    const pendingDoctors = localDoctors.filter((d) => d.status === "pending");
    const approvedDoctors = localDoctors.filter((d) => d.status === "approved");
    const rejectedDoctors = localDoctors.filter((d) => d.status === "rejected");

    const dynamicPendingItems: PendingItem[] = [
      ...pendingDoctors.map((doc) => ({
        id: doc.id,
        type: "doctor_approval" as const,
        title: doc.fullName,
        subtitle: `BMDC: ${doc.bmdcNumber} · ${doc.specialty} · ${doc.hospital}`,
        createdAt: doc.createdAt,
        href: `/admin/doctors?id=${doc.id}`,
      })),
      ...MOCK_PENDING_ITEMS.filter((item) => item.type === "outbreak_signal"),
    ];

    return {
      stats: {
        ...MOCK_ADMIN_STATS,
        approvedDoctorCount: approvedDoctors.length,
        pendingDoctorCount: pendingDoctors.length,
        rejectedDoctorCount: rejectedDoctors.length,
      },
      weeklyTrends: MOCK_WEEKLY_TRENDS,
      pendingItems: dynamicPendingItems,
    };
  }

  try {
    const supabase = createClient();

    // Query aggregates strictly - NEVER individual clinical details
    const [
      { count: patientCount },
      { count: approvedDoctorCount },
      { count: pendingDoctorCount },
      { count: rejectedDoctorCount },
      { count: documentsProcessed },
      { count: casesThisWeek },
      { count: redCasesThisWeek },
      { data: pendingSignals },
      { data: pendingDocs },
    ] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "patient"),
      supabase.from("doctor_profiles").select("*", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("doctor_profiles").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("doctor_profiles").select("*", { count: "exact", head: true }).eq("status", "rejected"),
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
      supabase
        .from("outbreak_signals")
        .select("id, disease_slug, area_code, case_count, baseline_mean, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("doctor_profiles")
        .select(`
          user_id,
          bmdc_number,
          specialty,
          hospital,
          created_at,
          profiles:user_id(full_name)
        `)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const pendingItems: PendingItem[] = [];

    if (pendingDocs) {
      const docs = pendingDocs as unknown as SupabaseDoctorPendingRow[];
      for (const doc of docs) {
        pendingItems.push({
          id: doc.user_id,
          type: "doctor_approval",
          title: doc.profiles?.full_name || "Doctor Applicant",
          subtitle: `BMDC: ${doc.bmdc_number || "Pending"} · ${doc.specialty || "General"} · ${doc.hospital || ""}`,
          createdAt: doc.created_at,
          href: `/admin/doctors?id=${doc.user_id}`,
        });
      }
    }

    if (pendingSignals) {
      const signals = pendingSignals as unknown as SupabaseOutbreakRow[];
      for (const sig of signals) {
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
        approvedDoctorCount: approvedDoctorCount ?? 0,
        pendingDoctorCount: pendingDoctorCount ?? 0,
        rejectedDoctorCount: rejectedDoctorCount ?? 0,
        casesThisWeek: casesThisWeek ?? 0,
        redCasesThisWeek: redCasesThisWeek ?? 0,
        documentsProcessed: documentsProcessed ?? 0,
      },
      weeklyTrends: isMockMode() ? MOCK_WEEKLY_TRENDS : [],
      pendingItems: pendingItems,
    };
  } catch (err) {
    console.warn("Failed to fetch admin overview aggregates, using fallback:", err);
    if (isMockMode()) {
      return {
        stats: MOCK_ADMIN_STATS,
        weeklyTrends: MOCK_WEEKLY_TRENDS,
        pendingItems: MOCK_PENDING_ITEMS,
      };
    }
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
    if (!status || status === "all") return [...localDoctors];
    return localDoctors.filter((d) => d.status === status);
  }

  try {
    const supabase = createClient();
    const [
      { data: profilesData },
      { data: dpData },
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("role", "doctor").order("created_at", { ascending: false }),
      supabase.from("doctor_profiles").select("*").order("created_at", { ascending: false }),
    ]);

    const dpMap = new Map((dpData || []).map((d: Record<string, unknown>) => [d.user_id as string, d]));
    const processedIds = new Set<string>();
    const doctors: DoctorApprovalItem[] = [];

    for (const p of (profilesData || []) as Record<string, unknown>[]) {
      const pId = p.id as string;
      processedIds.add(pId);
      const dp = dpMap.get(pId);
      const docStatus = (dp?.status as "pending" | "approved" | "rejected") || "pending";

      doctors.push({
        id: pId,
        fullName: (p.full_name as string) || "Doctor Applicant",
        email: (p.email as string) || "",
        bmdcNumber: (dp?.bmdc_number as string) || "",
        specialty: (dp?.specialty as string) || "General Medicine",
        gender: (dp?.gender as string) || null,
        hospital: (dp?.hospital as string) || "",
        chamberAddress: (dp?.chamber_address as string) || null,
        bio: (dp?.bio as string) || null,
        areaCode: (dp?.area_code as string) || null,
        nidPhotoPath: (dp?.nid_photo_path as string) || null,
        nidPhotoUrl: null,
        status: docStatus,
        reviewedBy: (dp?.reviewed_by as string) || null,
        reviewedAt: (dp?.reviewed_at as string) || null,
        rejectionReason: (dp?.rejection_reason as string) || null,
        createdAt: (dp?.created_at as string) || (p.created_at as string),
        updatedAt: (dp?.updated_at as string) || (p.updated_at as string),
      });
    }

    for (const dp of (dpData || []) as Record<string, unknown>[]) {
      const dpId = dp.user_id as string;
      if (!processedIds.has(dpId)) {
        processedIds.add(dpId);
        doctors.push({
          id: dpId,
          fullName: "Doctor Applicant",
          email: "",
          bmdcNumber: (dp.bmdc_number as string) || "",
          specialty: (dp.specialty as string) || "General Medicine",
          gender: (dp.gender as string) || null,
          hospital: (dp.hospital as string) || "",
          chamberAddress: (dp.chamber_address as string) || null,
          bio: (dp.bio as string) || null,
          areaCode: (dp.area_code as string) || null,
          nidPhotoPath: (dp.nid_photo_path as string) || null,
          nidPhotoUrl: null,
          status: (dp.status as "pending" | "approved" | "rejected") || "pending",
          reviewedBy: (dp.reviewed_by as string) || null,
          reviewedAt: (dp.reviewed_at as string) || null,
          rejectionReason: (dp.rejection_reason as string) || null,
          createdAt: dp.created_at as string,
          updatedAt: dp.updated_at as string,
        });
      }
    }

    if (status && status !== "all") {
      return doctors.filter((d) => d.status === status);
    }

    return doctors;
  } catch (err) {
    console.warn("Failed to fetch doctors from Supabase, using mock fallback:", err);
    if (isMockMode()) {
      if (!status || status === "all") return [...localDoctors];
      return localDoctors.filter((d) => d.status === status);
    }
    return [];
  }
}

export async function getDoctorNidUrl(photoPath: string | null): Promise<string | null> {
  if (!photoPath) return null;
  if (isMockMode() || photoPath.startsWith("data:") || photoPath.startsWith("http")) {
    return photoPath;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from("doctor-nid")
      .createSignedUrl(photoPath, 3600);

    if (error || !data?.signedUrl) {
      console.warn("Could not generate signed NID photo URL:", error);
      return null;
    }

    return data.signedUrl;
  } catch (err) {
    console.warn("Error getting signed NID URL:", err);
    return null;
  }
}

export async function approveDoctor(
  doctorId: string,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const timestamp = new Date().toISOString();

  // Update in-memory mock store
  localDoctors = localDoctors.map((d) =>
    d.id === doctorId
      ? {
          ...d,
          status: "approved",
          reviewedBy: adminId,
          reviewedAt: timestamp,
          rejectionReason: null,
          updatedAt: timestamp,
        }
      : d
  );

  const newAuditLog: AuditLogItem = {
    id: `aud-${Date.now()}`,
    actorId: adminId,
    actorName: "System Admin",
    action: "approve_doctor",
    entity: "doctor_profiles",
    entityId: doctorId,
    diff: {
      before: { status: "pending" },
      after: {
        status: "approved",
        reviewed_by: adminId,
        reviewed_at: timestamp,
      },
    },
    createdAt: timestamp,
  };
  localAuditLogs.unshift(newAuditLog);

  if (isMockMode() || !UUID_REGEX.test(doctorId)) {
    return { success: true };
  }

  try {
    const supabase = createClient();

    // 1. Update doctor profile to approved (PATCH respects doctor_profiles_update RLS for admins)
    const { data: updatedRows, error: updateError } = await supabase
      .from("doctor_profiles")
      .update({
        status: "approved",
        reviewed_by: adminId,
        reviewed_at: timestamp,
        rejection_reason: null,
        updated_at: timestamp,
      })
      .eq("user_id", doctorId)
      .select("user_id");

    if (updateError) throw updateError;

    // If no row existed yet to update, insert as approved
    if (!updatedRows || updatedRows.length === 0) {
      const { error: insertError } = await supabase
        .from("doctor_profiles")
        .insert({
          user_id: doctorId,
          status: "approved",
          reviewed_by: adminId,
          reviewed_at: timestamp,
          rejection_reason: null,
          updated_at: timestamp,
        });
      if (insertError) {
        console.warn("Could not insert new doctor_profile row directly:", insertError);
      }
    }

    // 2. Send in-app notification to the doctor (best effort)
    try {
      await supabase.from("notifications").insert({
        user_id: doctorId,
        type: "doctor_approved",
        title: {
          en: "Doctor Registration Approved",
          bn: "চিকিৎসক নিবন্ধন অনুমোদিত হয়েছে",
        },
        body: {
          en: "Your BMDC credentials have been verified. You can now access your doctor consultation portal.",
          bn: "আপনার বিএমডিসি সনদ সফলভাবে যাচাই করা হয়েছে। আপনি এখন ডাক্তার কনসাল্টেশন পোর্টালে প্রবেশ করতে পারবেন।",
        },
        data: { doctor_id: doctorId, approved_at: timestamp },
      });
    } catch (notifErr) {
      console.warn("Could not insert doctor_approved notification:", notifErr);
    }

    // 3. Write immutable audit log (best effort)
    try {
      await supabase.from("audit_logs").insert({
        actor_id: adminId,
        action: "approve_doctor",
        entity: "doctor_profiles",
        entity_id: doctorId,
        diff: {
          before: { status: "pending" },
          after: { status: "approved", reviewed_by: adminId, reviewed_at: timestamp },
        },
      });
    } catch (auditErr) {
      console.warn("Could not write audit log for approval:", auditErr);
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Approval failed";
    console.error("Failed to approve doctor in database:", err);
    return { success: false, error: message };
  }
}

export async function rejectDoctor(
  doctorId: string,
  adminId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  if (!reason.trim()) {
    return { success: false, error: "Rejection reason is required" };
  }

  const timestamp = new Date().toISOString();

  localDoctors = localDoctors.map((d) =>
    d.id === doctorId
      ? {
          ...d,
          status: "rejected",
          rejectionReason: reason,
          reviewedBy: adminId,
          reviewedAt: timestamp,
          updatedAt: timestamp,
        }
      : d
  );

  const newAuditLog: AuditLogItem = {
    id: `aud-${Date.now()}`,
    actorId: adminId,
    actorName: "System Admin",
    action: "reject_doctor",
    entity: "doctor_profiles",
    entityId: doctorId,
    diff: {
      before: { status: "pending" },
      after: {
        status: "rejected",
        rejection_reason: reason,
        reviewed_by: adminId,
        reviewed_at: timestamp,
      },
    },
    createdAt: timestamp,
  };
  localAuditLogs.unshift(newAuditLog);

  if (isMockMode() || !UUID_REGEX.test(doctorId)) {
    return { success: true };
  }

  try {
    const supabase = createClient();

    // 1. Update doctor profile
    const { error: updateError } = await supabase
      .from("doctor_profiles")
      .update({
        status: "rejected",
        rejection_reason: reason,
        reviewed_by: adminId,
        reviewed_at: timestamp,
        updated_at: timestamp,
      })
      .eq("user_id", doctorId);

    if (updateError) throw updateError;

    // 2. Send in-app notification to doctor with rejection reason (best effort)
    try {
      await supabase.from("notifications").insert({
        user_id: doctorId,
        type: "doctor_rejected",
        title: {
          en: "Doctor Registration Update Required",
          bn: "চিকিৎসক নিবন্ধনে সংশোধন প্রয়োজন",
        },
        body: {
          en: `Your verification could not be completed: ${reason}`,
          bn: `আপনার আবেদনটি অনুমোদন করা সম্ভব হয়নি: ${reason}`,
        },
        data: { doctor_id: doctorId, rejection_reason: reason },
      });
    } catch (notifErr) {
      console.warn("Could not insert doctor_rejected notification:", notifErr);
    }

    // 3. Write immutable audit log (best effort)
    try {
      await supabase.from("audit_logs").insert({
        actor_id: adminId,
        action: "reject_doctor",
        entity: "doctor_profiles",
        entity_id: doctorId,
        diff: {
          before: { status: "pending" },
          after: {
            status: "rejected",
            rejection_reason: reason,
            reviewed_by: adminId,
            reviewed_at: timestamp,
          },
        },
      });
    } catch (auditErr) {
      console.warn("Could not write audit log for rejection:", auditErr);
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Rejection failed";
    console.error("Failed to reject doctor in database:", err);
    return { success: false, error: message };
  }
}

export async function revokeDoctor(
  doctorId: string,
  adminId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const timestamp = new Date().toISOString();
  const revokeReason = reason || "Doctor accreditation revoked by administrator.";

  localDoctors = localDoctors.map((d) =>
    d.id === doctorId
      ? {
          ...d,
          status: "rejected",
          rejectionReason: revokeReason,
          reviewedBy: adminId,
          reviewedAt: timestamp,
          updatedAt: timestamp,
        }
      : d
  );

  const newAuditLog: AuditLogItem = {
    id: `aud-${Date.now()}`,
    actorId: adminId,
    actorName: "System Admin",
    action: "revoke_doctor",
    entity: "doctor_profiles",
    entityId: doctorId,
    diff: {
      before: { status: "approved" },
      after: {
        status: "rejected",
        revoked_by: adminId,
        revoked_at: timestamp,
        reason: revokeReason,
      },
    },
    createdAt: timestamp,
  };
  localAuditLogs.unshift(newAuditLog);

  if (isMockMode() || !UUID_REGEX.test(doctorId)) {
    return { success: true };
  }

  try {
    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("doctor_profiles")
      .update({
        status: "rejected",
        rejection_reason: revokeReason,
        reviewed_by: adminId,
        reviewed_at: timestamp,
        updated_at: timestamp,
      })
      .eq("user_id", doctorId);

    if (updateError) throw updateError;

    try {
      await supabase.from("notifications").insert({
        user_id: doctorId,
        type: "doctor_revoked",
        title: {
          en: "Doctor Accreditation Revoked",
          bn: "চিকিৎসক সনদ বাতিল করা হয়েছে",
        },
        body: {
          en: revokeReason,
          bn: revokeReason,
        },
        data: { doctor_id: doctorId, revoked_at: timestamp },
      });
    } catch (notifErr) {
      console.warn("Could not insert doctor_revoked notification:", notifErr);
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_id: adminId,
        action: "revoke_doctor",
        entity: "doctor_profiles",
        entity_id: doctorId,
        diff: {
          before: { status: "approved" },
          after: {
            status: "rejected",
            revoked_by: adminId,
            revoked_at: timestamp,
            reason: revokeReason,
          },
        },
      });
    } catch (auditErr) {
      console.warn("Could not write audit log for revoke:", auditErr);
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Revocation failed";
    console.error("Failed to revoke doctor:", err);
    return { success: false, error: message };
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
    const supabase = createClient();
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

    const rows = (data as unknown) as SupabaseProfileRow[];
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
    console.warn("Failed to fetch users from database, using fallback:", err);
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
            u.email.toLowerCase().includes(q)
        );
      }
      return list;
    }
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
    let list = [...localAuditLogs];

    if (params?.action && params.action !== "all") {
      list = list.filter((l) => l.action === params.action);
    }

    if (params?.entity && params.entity !== "all") {
      list = list.filter((l) => l.entity === params.entity);
    }

    if (params?.actor) {
      const actorQ = params.actor.toLowerCase();
      list = list.filter(
        (l) =>
          (l.actorId && l.actorId.toLowerCase().includes(actorQ)) ||
          (l.actorEmail && l.actorEmail.toLowerCase().includes(actorQ)) ||
          (l.actorName && l.actorName.toLowerCase().includes(actorQ))
      );
    }

    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (l) =>
          l.action.toLowerCase().includes(q) ||
          l.entity.toLowerCase().includes(q) ||
          (l.entityId && l.entityId.toLowerCase().includes(q))
      );
    }

    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const paginated = list.slice(start, start + limit);

    return {
      logs: paginated,
      total: list.length,
    };
  }

  try {
    const supabase = createClient();
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;

    let query = supabase
      .from("audit_logs")
      .select("id, actor_id, action, entity, entity_id, diff, created_at, profiles(full_name, email)", {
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

    const rows = (data as unknown) as SupabaseAuditLogRow[];
    const formatted: AuditLogItem[] = rows.map((l) => ({
      id: l.id,
      actorId: l.actor_id,
      actorName: l.profiles?.full_name || "Admin",
      actorEmail: l.profiles?.email || null,
      action: l.action,
      entity: l.entity,
      entityId: l.entity_id,
      diff: l.diff || {},
      createdAt: l.created_at,
    }));

    return {
      logs: formatted,
      total: count ?? formatted.length,
    };
  } catch (err) {
    console.warn("Failed to fetch audit logs, using mock fallback:", err);
    if (isMockMode()) {
      return {
        logs: localAuditLogs.slice(0, 10),
        total: localAuditLogs.length,
      };
    }
    return {
      logs: [],
      total: 0,
    };
  }
}

export async function getAdminRules(): Promise<RedFlagRule[]> {
  try {
    // Contract §8: GET /v1/admin/red-flag-rules
    const rules = await apiFetch<RedFlagRule[]>("/v1/admin/red-flag-rules");
    if (Array.isArray(rules) && rules.length > 0) {
      return rules;
    }
  } catch {
    // API is off or in mock mode -> fall back to mock rules
  }

  return MOCK_RED_FLAG_RULES;
}
