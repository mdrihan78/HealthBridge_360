import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import { apiFetch } from "@/lib/api";
import {
  PatientProfile,
  RecordEntry,
  PatientDocument,
  DoctorPublic,
  AccessLog,
  PatientStory,
  VisitDetail,
  DoctorDiagnosis,
  Prescription,
  TestOrder,
  TimelineEvent,
  DashboardStats,
} from "../types";
import {
  mockPatientProfile,
  mockRecordEntries,
  mockDocuments,
  mockDoctors,
  mockActiveDoctor,
  mockPatientStory,
  mockVisitDetail,
  mockAccessLogs,
} from "../mocks/patient-data";

const STORAGE_KEYS = {
  PROFILE: "hb360_patient_profile",
  ENTRIES: "hb360_patient_entries",
  DOCUMENTS: "hb360_patient_documents",
  DOCTORS: "hb360_patient_doctors",
  ACTIVE_DOC_ID: "hb360_patient_active_doc_id",
  LOGS: "hb360_patient_logs",
};

function getLocalItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setLocalItem<T>(key: string, val: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

async function resolvePatientUserId(userId?: string): Promise<string> {
  if (isMockMode()) {
    return userId || "mock-user-001";
  }
  if (!userId || userId === "mock-user-001") {
    try {
      const supabase = createBrowserSupabase();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user?.id) {
        return session.user.id;
      }
    } catch {
      // ignore
    }
  }
  return userId || "mock-user-001";
}

// ----------------------------------------------------------------------
// Patient Profile
// ----------------------------------------------------------------------
export async function getPatientProfile(userId?: string): Promise<PatientProfile | null> {
  const targetId = await resolvePatientUserId(userId);
  if (isMockMode()) {
    return getLocalItem<PatientProfile>(STORAGE_KEYS.PROFILE, mockPatientProfile);
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("patient_profiles")
    .select("*, profiles!inner(full_name, email)")
    .eq("user_id", targetId)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("Error fetching patient profile:", error);
    return null;
  }

  const profileRow = data as unknown as Record<string, unknown>;
  const profileUser = profileRow.profiles as { full_name?: string; email?: string } | undefined;
  return {
    user_id: profileRow.user_id as string,
    birth_date: (profileRow.birth_date as string) || null,
    sex: (profileRow.sex as PatientProfile["sex"]) || null,
    blood_group: (profileRow.blood_group as string) || null,
    allergies: (profileRow.allergies as string[]) || [],
    chronic_conditions: (profileRow.chronic_conditions as string[]) || [],
    area_code: (profileRow.area_code as string) || null,
    district_code: (profileRow.district_code as string) || null,
    emergency_contact: (profileRow.emergency_contact as PatientProfile["emergency_contact"]) || { name: "", relationship: "", phone: "" },
    consent_at: (profileRow.consent_at as string) || null,
    consent_version: (profileRow.consent_version as string) || null,
    onboarded: Boolean(profileRow.onboarded),
    full_name: profileUser?.full_name || "Patient",
    email: profileUser?.email || "",
    created_at: profileRow.created_at as string,
    updated_at: profileRow.updated_at as string,
  };
}

export async function savePatientProfile(
  profile: Partial<PatientProfile> & { user_id?: string }
): Promise<PatientProfile> {
  const targetId = await resolvePatientUserId(profile.user_id);
  const effectiveProfile = { ...profile, user_id: targetId };

  if (isMockMode()) {
    const existing = getLocalItem<PatientProfile>(STORAGE_KEYS.PROFILE, mockPatientProfile);
    const updated: PatientProfile = {
      ...existing,
      ...effectiveProfile,
      updated_at: new Date().toISOString(),
    };
    setLocalItem(STORAGE_KEYS.PROFILE, updated);
    return updated;
  }

  const supabase = createBrowserSupabase();
  const payload: Record<string, unknown> = {
    user_id: targetId,
    birth_date: effectiveProfile.birth_date,
    sex: effectiveProfile.sex,
    blood_group: effectiveProfile.blood_group,
    allergies: effectiveProfile.allergies,
    chronic_conditions: effectiveProfile.chronic_conditions,
    area_code: effectiveProfile.area_code,
    district_code: effectiveProfile.district_code,
    emergency_contact: effectiveProfile.emergency_contact,
    consent_at: effectiveProfile.consent_at || new Date().toISOString(),
    consent_version: effectiveProfile.consent_version || "1.0",
    onboarded: effectiveProfile.onboarded ?? true,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("patient_profiles")
    .upsert(payload)
    .select()
    .single();

  if (error) {
    throw error;
  }

  const result: PatientProfile = {
    ...(profile as PatientProfile),
    ...data,
  };
  setLocalItem(STORAGE_KEYS.PROFILE, result);
  return result;
}

// ----------------------------------------------------------------------
// Record Entries
// ----------------------------------------------------------------------
export async function getRecordEntries(patientId?: string): Promise<RecordEntry[]> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    return getLocalItem<RecordEntry[]>(STORAGE_KEYS.ENTRIES, mockRecordEntries);
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("record_entries")
    .select("*, profiles:created_by(full_name)")
    .eq("patient_id", targetId)
    .order("occurred_on", { ascending: false });

  if (error || !data) {
    if (error) console.error("Error fetching record entries:", error);
    return [];
  }

  return (data as unknown as Record<string, unknown>[]).map((row) => ({
    id: row.id as string,
    patient_id: row.patient_id as string,
    type: row.type as RecordEntry["type"],
    title: row.title as string,
    details: (row.details as Record<string, unknown>) || {},
    occurred_on: (row.occurred_on as string) || null,
    source: row.source as RecordEntry["source"],
    created_by: row.created_by as string,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    doctor_name:
      row.source === "doctor"
        ? (row.profiles as { full_name?: string } | undefined)?.full_name || "Doctor"
        : undefined,
  }));
}

export async function createRecordEntry(
  entry: Omit<RecordEntry, "id" | "created_at" | "updated_at">
): Promise<RecordEntry> {
  const targetPatientId = await resolvePatientUserId(entry.patient_id);
  const targetCreatedBy = await resolvePatientUserId(entry.created_by);
  const effectiveEntry = {
    ...entry,
    patient_id: targetPatientId,
    created_by: targetCreatedBy,
  };

  const newEntry: RecordEntry = {
    ...effectiveEntry,
    id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (isMockMode()) {
    const entries = getLocalItem<RecordEntry[]>(STORAGE_KEYS.ENTRIES, mockRecordEntries);
    const updated = [newEntry, ...entries];
    setLocalItem(STORAGE_KEYS.ENTRIES, updated);
    return newEntry;
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("record_entries")
    .insert({
      patient_id: effectiveEntry.patient_id,
      type: effectiveEntry.type,
      title: effectiveEntry.title,
      details: effectiveEntry.details,
      occurred_on: effectiveEntry.occurred_on,
      source: effectiveEntry.source,
      created_by: effectiveEntry.created_by,
    })
    .select()
    .single();

  if (error) throw error;
  return {
    ...newEntry,
    ...data,
    details: (data.details as Record<string, unknown>) || {},
  };
}

export async function updateRecordEntry(
  id: string,
  updates: Partial<Omit<RecordEntry, "id" | "patient_id" | "source" | "created_by">>
): Promise<RecordEntry> {
  if (isMockMode()) {
    const entries = getLocalItem<RecordEntry[]>(STORAGE_KEYS.ENTRIES, mockRecordEntries);
    const updated = entries.map((e) => (e.id === id ? { ...e, ...updates, updated_at: new Date().toISOString() } : e));
    setLocalItem(STORAGE_KEYS.ENTRIES, updated);
    const item = updated.find((e) => e.id === id);
    if (!item) throw new Error("Entry not found");
    return item;
  }

  const supabase = createBrowserSupabase();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.type !== undefined) payload.type = updates.type;
  if (updates.details !== undefined) payload.details = updates.details;
  if (updates.occurred_on !== undefined) payload.occurred_on = updates.occurred_on;

  const { data, error } = await supabase
    .from("record_entries")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return {
    ...data,
    details: (data.details as Record<string, unknown>) || {},
  } as unknown as RecordEntry;
}

export async function deleteRecordEntry(id: string): Promise<void> {
  if (isMockMode()) {
    const entries = getLocalItem<RecordEntry[]>(STORAGE_KEYS.ENTRIES, mockRecordEntries);
    const updated = entries.filter((e) => e.id !== id);
    setLocalItem(STORAGE_KEYS.ENTRIES, updated);
    return;
  }

  const supabase = createBrowserSupabase();
  const { error } = await supabase.from("record_entries").delete().eq("id", id);
  if (error) throw error;
}

// ----------------------------------------------------------------------
// Documents
// ----------------------------------------------------------------------
export async function getDocuments(patientId?: string): Promise<PatientDocument[]> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    return getLocalItem<PatientDocument[]>(STORAGE_KEYS.DOCUMENTS, mockDocuments);
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("patient_id", targetId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("Error fetching documents:", error);
    return [];
  }

  return (data as unknown as Record<string, unknown>[]).map((d) => ({
    id: d.id as string,
    patient_id: d.patient_id as string,
    uploader_id: d.uploader_id as string,
    kind: d.kind as PatientDocument["kind"],
    title: d.title as string,
    doc_date: (d.doc_date as string) || null,
    storage_path: d.storage_path as string,
    mime: d.mime as string,
    size_bytes: Number(d.size_bytes),
    ai_status: d.ai_status as PatientDocument["ai_status"],
    ai_summary: (d.ai_summary as string) || null,
    extracted: (d.extracted as Record<string, unknown>) || {},
    created_at: d.created_at as string,
    updated_at: d.updated_at as string,
  }));
}

export async function uploadDocument(
  file: File,
  meta: {
    patient_id?: string;
    uploader_id?: string;
    kind: PatientDocument["kind"];
    title: string;
    doc_date?: string | null;
  }
): Promise<PatientDocument> {
  const targetPatientId = await resolvePatientUserId(meta.patient_id);
  const targetUploaderId = await resolvePatientUserId(meta.uploader_id);
  const docId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `doc-${Date.now()}`;
  const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const storagePath = `${targetPatientId}/${docId}-${cleanFileName}`;

  if (isMockMode()) {
    const newDoc: PatientDocument = {
      id: docId,
      patient_id: targetPatientId,
      uploader_id: targetUploaderId,
      kind: meta.kind,
      title: meta.title,
      doc_date: meta.doc_date || new Date().toISOString().split("T")[0],
      storage_path: storagePath,
      mime: file.type || "application/octet-stream",
      size_bytes: file.size,
      ai_status: "ready",
      ai_summary: `AI analyzed ${file.name}: verified as ${meta.kind.replace("_", " ")}. Text and clinical values recognized successfully.`,
      extracted: {
        fileName: file.name,
        processedAt: new Date().toISOString(),
      },
      created_at: new Date().toISOString(),
      download_url: URL.createObjectURL(file),
    };

    const currentDocs = getLocalItem<PatientDocument[]>(STORAGE_KEYS.DOCUMENTS, mockDocuments);
    setLocalItem(STORAGE_KEYS.DOCUMENTS, [newDoc, ...currentDocs]);
    return newDoc;
  }

  const supabase = createBrowserSupabase();
  // 1. Upload to storage bucket `patient-docs`
  const { error: storageError } = await supabase.storage
    .from("patient-docs")
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (storageError) throw storageError;

  // 2. Insert DB row
  const { data: docData, error: dbError } = await supabase
    .from("documents")
    .insert({
      id: docId,
      patient_id: targetPatientId,
      uploader_id: targetUploaderId,
      kind: meta.kind,
      title: meta.title,
      doc_date: meta.doc_date || null,
      storage_path: storagePath,
      mime: file.type || "application/octet-stream",
      size_bytes: file.size,
      ai_status: "pending",
      extracted: {},
    })
    .select()
    .single();

  if (dbError) throw dbError;

  // 3. Fire-and-forget AI process endpoint (P09 owns backend)
  triggerDocumentProcess(docId).catch(() => {});

  return {
    ...docData,
    extracted: (docData.extracted as Record<string, unknown>) || {},
  } as PatientDocument;
}

export async function triggerDocumentProcess(docId: string): Promise<void> {
  try {
    await apiFetch(`/v1/documents/${docId}/process`, {
      method: "POST",
    });
  } catch (err) {
    console.warn("Document AI process trigger failed:", err);
  }
}

export async function renameDocument(id: string, newTitle: string): Promise<void> {
  if (isMockMode()) {
    const docs = getLocalItem<PatientDocument[]>(STORAGE_KEYS.DOCUMENTS, mockDocuments);
    const updated = docs.map((d) => (d.id === id ? { ...d, title: newTitle } : d));
    setLocalItem(STORAGE_KEYS.DOCUMENTS, updated);
    return;
  }

  const supabase = createBrowserSupabase();
  const { error } = await supabase
    .from("documents")
    .update({ title: newTitle, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteDocument(id: string, storagePath?: string): Promise<void> {
  if (isMockMode()) {
    const docs = getLocalItem<PatientDocument[]>(STORAGE_KEYS.DOCUMENTS, mockDocuments);
    const updated = docs.filter((d) => d.id !== id);
    setLocalItem(STORAGE_KEYS.DOCUMENTS, updated);
    return;
  }

  const supabase = createBrowserSupabase();
  if (storagePath) {
    await supabase.storage.from("patient-docs").remove([storagePath]);
  }
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) throw error;
}

export async function getDocumentSignedUrl(storagePath: string): Promise<string> {
  if (isMockMode()) {
    return "#preview-document";
  }
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.storage
    .from("patient-docs")
    .createSignedUrl(storagePath, 3600);
  if (error || !data) throw error || new Error("Failed to create signed URL");
  return data.signedUrl;
}

// ----------------------------------------------------------------------
// Doctors & Access Management
// ----------------------------------------------------------------------
export async function getDoctors(filters?: {
  search?: string;
  specialty?: string;
  areaCode?: string;
  femaleOnly?: boolean;
}): Promise<DoctorPublic[]> {
  if (isMockMode()) {
    let list = mockDoctors;
    if (filters?.femaleOnly) {
      list = list.filter((d) => d.gender?.toLowerCase() === "female");
    }
    if (filters?.specialty) {
      list = list.filter((d) => d.specialty?.toLowerCase().includes(filters.specialty!.toLowerCase()));
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.specialty && d.specialty.toLowerCase().includes(q)) ||
          (d.hospital && d.hospital.toLowerCase().includes(q))
      );
    }
    return list;
  }

  const supabase = createBrowserSupabase();
  let query = supabase.from("doctors_public_v").select("*").eq("status", "approved");

  if (filters?.specialty) {
    query = query.ilike("specialty", `%${filters.specialty}%`);
  }
  if (filters?.femaleOnly) {
    query = query.eq("gender", "female");
  }
  if (filters?.areaCode) {
    query = query.eq("area_code", filters.areaCode);
  }
  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,hospital.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error || !data) {
    return [];
  }

  let list: DoctorPublic[] = (data as unknown as Record<string, unknown>[]).map((d) => ({
    id: d.id as string,
    name: d.name as string,
    specialty: (d.specialty as string) || null,
    gender: (d.gender as string) || null,
    hospital: (d.hospital as string) || null,
    chamber_address: (d.chamber_address as string) || null,
    bio: (d.bio as string) || null,
    area_code: (d.area_code as string) || null,
    status: d.status as DoctorPublic["status"],
  }));

  if (filters?.femaleOnly) {
    list = list.filter((d) => d.gender?.toLowerCase() === "female");
  }
  if (filters?.specialty) {
    list = list.filter((d) => d.specialty?.toLowerCase().includes(filters.specialty!.toLowerCase()));
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.specialty && d.specialty.toLowerCase().includes(q)) ||
        (d.hospital && d.hospital.toLowerCase().includes(q))
    );
  }

  return list;
}

export async function getActiveDoctor(patientId?: string): Promise<DoctorPublic | null> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    const storedDocId = getLocalItem<string | null>(STORAGE_KEYS.ACTIVE_DOC_ID, mockActiveDoctor.id);
    if (!storedDocId) return null;
    return mockDoctors.find((d) => d.id === storedDocId) || mockActiveDoctor;
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("patient_doctors")
    .select("doctor_id, status")
    .eq("patient_id", targetId)
    .eq("status", "active")
    .maybeSingle();

  if (error || !data) return null;

  const { data: docData } = await supabase
    .from("doctors_public_v")
    .select("*")
    .eq("id", data.doctor_id)
    .maybeSingle();

  if (!docData) return null;
  return {
    id: docData.id,
    name: docData.name,
    specialty: docData.specialty,
    gender: docData.gender,
    hospital: docData.hospital,
    chamber_address: docData.chamber_address,
    bio: docData.bio,
    area_code: docData.area_code,
    status: docData.status,
  };
}

export async function chooseDoctor(patientId: string, doctorId: string): Promise<void> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    setLocalItem(STORAGE_KEYS.ACTIVE_DOC_ID, doctorId);
    // Add audit access log
    const doc = mockDoctors.find((d) => d.id === doctorId);
    logMockAccess(targetId, doctorId, "ALLOCATED_AS_PRIMARY_DOCTOR", "patient_doctors", doc?.name);
    return;
  }

  const supabase = createBrowserSupabase();
  // 1. Revoke any existing active doctor relationship
  await supabase
    .from("patient_doctors")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("patient_id", targetId)
    .eq("status", "active");

  // 2. Insert new active relationship
  const { error } = await supabase.from("patient_doctors").insert({
    patient_id: targetId,
    doctor_id: doctorId,
    status: "active",
  });

  if (error) throw error;
}

export async function revokeDoctor(patientId: string, doctorId: string): Promise<void> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    setLocalItem(STORAGE_KEYS.ACTIVE_DOC_ID, null);
    const doc = mockDoctors.find((d) => d.id === doctorId);
    logMockAccess(targetId, doctorId, "REVOKED_PRIMARY_DOCTOR_ACCESS", "patient_doctors", doc?.name);
    return;
  }

  const supabase = createBrowserSupabase();
  const { error } = await supabase
    .from("patient_doctors")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("patient_id", targetId)
    .eq("doctor_id", doctorId);

  if (error) throw error;
}

// ----------------------------------------------------------------------
// Access Logs
// ----------------------------------------------------------------------
function logMockAccess(
  patientId: string,
  actorId: string,
  action: string,
  resourceType: string,
  doctorName?: string
) {
  const currentLogs = getLocalItem<AccessLog[]>(STORAGE_KEYS.LOGS, mockAccessLogs);
  const newLog: AccessLog = {
    id: `log-${Date.now()}`,
    patient_id: patientId,
    actor_id: actorId,
    action,
    resource_type: resourceType,
    resource_id: null,
    created_at: new Date().toISOString(),
    doctor_name: doctorName || "Registered Doctor",
  };
  setLocalItem(STORAGE_KEYS.LOGS, [newLog, ...currentLogs]);
}

export async function getAccessLogs(patientId?: string, filterDate?: string): Promise<AccessLog[]> {
  const targetId = await resolvePatientUserId(patientId);
  if (isMockMode()) {
    let logs = getLocalItem<AccessLog[]>(STORAGE_KEYS.LOGS, mockAccessLogs);
    if (filterDate) {
      logs = logs.filter((l) => l.created_at.startsWith(filterDate));
    }
    return logs;
  }

  const supabase = createBrowserSupabase();
  let query = supabase
    .from("access_logs")
    .select("*, profiles:actor_id(full_name)")
    .eq("patient_id", targetId)
    .order("created_at", { ascending: false });

  if (filterDate) {
    query = query.gte("created_at", `${filterDate}T00:00:00Z`).lte("created_at", `${filterDate}T23:59:59Z`);
  }

  const { data, error } = await query;
  if (error || !data) {
    return getLocalItem<AccessLog[]>(STORAGE_KEYS.LOGS, mockAccessLogs);
  }

  return (data as unknown as Record<string, unknown>[]).map((l) => ({
    id: l.id as string,
    patient_id: l.patient_id as string,
    actor_id: l.actor_id as string,
    action: l.action as string,
    resource_type: l.resource_type as string,
    resource_id: (l.resource_id as string) || null,
    created_at: l.created_at as string,
    doctor_name:
      (l.profiles as { full_name?: string } | undefined)?.full_name || "Doctor",
  }));
}

// ----------------------------------------------------------------------
// Patient Story
// ----------------------------------------------------------------------
export async function getPatientStory(patientId?: string): Promise<PatientStory | null> {
  if (isMockMode() || !patientId) {
    return mockPatientStory;
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("patient_stories")
    .select("*")
    .eq("patient_id", patientId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    patient_id: data.patient_id,
    story_text: data.story_text,
    generated_at: data.generated_at,
    doctor_name: "Attending Physician",
  };
}

// ----------------------------------------------------------------------
// Visit Detail
// ----------------------------------------------------------------------
export async function getVisitDetail(caseId: string): Promise<VisitDetail | null> {
  if (isMockMode()) {
    return mockVisitDetail;
  }

  const supabase = createBrowserSupabase();
  // Query case (from patient_cases_v view to ensure likelihoods are omitted)
  const { data: caseRow, error: caseErr } = await supabase
    .from("patient_cases_v")
    .select("*")
    .eq("id", caseId)
    .maybeSingle();

  if (caseErr || !caseRow) return null;

  // Diagnoses
  const { data: diagnoses } = await supabase
    .from("diagnoses")
    .select("*, diseases(name_en, name_bn)")
    .eq("case_id", caseId);

  // Prescriptions
  const { data: prescriptions } = await supabase
    .from("prescriptions")
    .select("*")
    .eq("case_id", caseId);

  // Test orders
  const { data: testOrders } = await supabase
    .from("test_orders")
    .select("*")
    .eq("case_id", caseId);

  // Visit summary
  const { data: summary } = await supabase
    .from("visit_summaries")
    .select("*")
    .eq("case_id", caseId)
    .maybeSingle();

  let doctorPublic: DoctorPublic | undefined;
  if (caseRow.doctor_id) {
    const { data: docData } = await supabase
      .from("doctors_public_v")
      .select("*")
      .eq("id", caseRow.doctor_id)
      .maybeSingle();
    if (docData) {
      doctorPublic = docData as unknown as DoctorPublic;
    }
  }

  return {
    case_id: caseRow.id as string,
    patient_id: caseRow.patient_id as string,
    doctor_id: (caseRow.doctor_id as string) || null,
    doctor: doctorPublic,
    status: caseRow.status as VisitDetail["status"],
    completed_at: (caseRow.completed_at as string) || null,
    created_at: caseRow.created_at as string,
    urgency: caseRow.urgency as VisitDetail["urgency"],
    diagnoses: (diagnoses as unknown as Record<string, unknown>[] || []).map((d) => {
      const disease = d.diseases as { name_en?: string; name_bn?: string } | undefined;
      return {
        id: d.id as string,
        case_id: d.case_id as string,
        doctor_id: d.doctor_id as string,
        disease_slug: (d.disease_slug as string) || null,
        disease_name_en: disease?.name_en || (d.disease_slug as string) || "",
        disease_name_bn: disease?.name_bn || (d.disease_slug as string) || "",
        free_text: (d.free_text as string) || null,
        decision: d.decision as DoctorDiagnosis["decision"],
        notes: (d.notes as string) || null,
        created_at: d.created_at as string,
      };
    }),
    prescriptions: (prescriptions as unknown as Record<string, unknown>[] || []).map((p) => ({
      id: p.id as string,
      case_id: p.case_id as string,
      patient_id: p.patient_id as string,
      doctor_id: p.doctor_id as string,
      items: (p.items as Prescription["items"]) || [],
      notes: (p.notes as string) || null,
      created_at: p.created_at as string,
    })),
    test_orders: (testOrders as unknown as Record<string, unknown>[] || []).map((t) => ({
      id: t.id as string,
      case_id: t.case_id as string,
      patient_id: t.patient_id as string,
      doctor_id: t.doctor_id as string,
      test_name: t.test_name as string,
      instructions: (t.instructions as string) || null,
      status: t.status as TestOrder["status"],
      result_document_id: (t.result_document_id as string) || null,
      created_at: t.created_at as string,
    })),
    summary: summary
      ? {
          case_id: summary.case_id,
          summary_en: summary.summary_en,
          summary_bn: summary.summary_bn,
        }
      : undefined,
    red_flags: Array.isArray(caseRow.red_flags)
      ? (
          caseRow.red_flags as Array<
            string | { message?: string | { en?: string; bn?: string }; reason?: string }
          >
        )
          .map((rf) => {
            if (typeof rf === "string") return rf;
            if (typeof rf?.message === "object") return rf.message.bn || rf.message.en || rf.reason || "";
            return rf?.message || rf?.reason || "";
          })
          .filter(Boolean)
      : [],
  };
}

// ----------------------------------------------------------------------
// Timeline Events (Unified chronological stream)
// ----------------------------------------------------------------------
export async function getTimelineEvents(patientId?: string): Promise<TimelineEvent[]> {
  if (isMockMode() || !patientId) {
    const [entries, docs] = await Promise.all([
      getRecordEntries(patientId),
      getDocuments(patientId),
    ]);

    const events: TimelineEvent[] = [];

    for (const entry of entries) {
      events.push({
        id: `timeline-entry-${entry.id}`,
        date: entry.occurred_on || entry.created_at,
        type: "record_entry",
        title: entry.title,
        subtitle: entry.source === "doctor" && entry.doctor_name
          ? `Added by Dr. ${entry.doctor_name}`
          : "Added by you",
        badgeLabel: entry.type.replace("_", " "),
        badgeVariant: entry.source === "doctor" ? "default" : "secondary",
        linkHref: "/patient/record/history",
        source: entry.source,
        details: entry.details,
      });
    }

    for (const doc of docs) {
      events.push({
        id: `timeline-doc-${doc.id}`,
        date: doc.doc_date || doc.created_at,
        type: "document",
        title: doc.title,
        subtitle: doc.ai_status === "ready" ? "AI verified summary available" : "Document uploaded",
        badgeLabel: doc.kind.replace("_", " "),
        badgeVariant: "outline",
        linkHref: "/patient/record/documents",
        details: doc.ai_summary,
      });
    }

    // Add mock completed visit for mock mode only
    events.push({
      id: "timeline-visit-mock-001",
      date: "2026-01-15T11:45:00.000Z",
      type: "visit",
      title: "Completed Consultation with Dr. Rafiqul Islam",
      subtitle: "Mild Allergic Asthma Exacerbation confirmed",
      badgeLabel: "Doctor Visit",
      badgeVariant: "green",
      linkHref: "/patient/record/visits/case-mock-001",
    });

    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // Real Supabase mode: unified parallel query without N+1 round trips
  const supabase = createBrowserSupabase();
  const [entries, docs, casesRes] = await Promise.all([
    getRecordEntries(patientId),
    getDocuments(patientId),
    supabase
      .from("patient_cases_v")
      .select("id, status, completed_at, created_at, urgency, doctor_id")
      .eq("status", "completed")
      .order("completed_at", { ascending: false }),
  ]);

  const events: TimelineEvent[] = [];

  for (const entry of entries) {
    events.push({
      id: `timeline-entry-${entry.id}`,
      date: entry.occurred_on || entry.created_at,
      type: "record_entry",
      title: entry.title,
      subtitle: entry.source === "doctor" && entry.doctor_name
        ? `Added by Dr. ${entry.doctor_name}`
        : "Added by you",
      badgeLabel: entry.type.replace("_", " "),
      badgeVariant: entry.source === "doctor" ? "default" : "secondary",
      linkHref: "/patient/record/history",
      source: entry.source,
      details: entry.details,
    });
  }

  for (const doc of docs) {
    events.push({
      id: `timeline-doc-${doc.id}`,
      date: doc.doc_date || doc.created_at,
      type: "document",
      title: doc.title,
      subtitle: doc.ai_status === "ready" ? "AI verified summary available" : "Document uploaded",
      badgeLabel: doc.kind.replace("_", " "),
      badgeVariant: "outline",
      linkHref: "/patient/record/documents",
      details: doc.ai_summary,
    });
  }

  if (casesRes.data) {
    for (const c of casesRes.data) {
      events.push({
        id: `timeline-visit-${c.id}`,
        date: c.completed_at || c.created_at,
        type: "visit",
        title: "Completed Consultation",
        subtitle: `Urgency level: ${c.urgency}`,
        badgeLabel: "Doctor Visit",
        badgeVariant: "green",
        linkHref: `/patient/record/visits/${c.id}`,
      });
    }
  }

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// ----------------------------------------------------------------------
// Dashboard Stats & Completeness
// ----------------------------------------------------------------------
export async function getDashboardStats(patientId?: string): Promise<DashboardStats> {
  const targetId = await resolvePatientUserId(patientId);
  const [profile, activeDoctor, entries, docs] = await Promise.all([
    getPatientProfile(targetId),
    getActiveDoctor(targetId),
    getRecordEntries(targetId),
    getDocuments(targetId),
  ]);

  let score = 20; // Base score for account
  const suggestions: DashboardStats["completenessSuggestions"] = [];

  if (profile?.birth_date && profile?.sex && profile?.blood_group) {
    score += 20;
  } else {
    suggestions.push({
      id: "basic_profile",
      labelEn: "Complete your basic personal details",
      labelBn: "আপনার মৌলিক ব্যক্তিগত তথ্য পূর্ণ করুন",
      weight: 20,
      href: "/patient/onboarding",
    });
  }

  if (profile?.emergency_contact?.phone) {
    score += 15;
  } else {
    suggestions.push({
      id: "emergency_contact",
      labelEn: "Add an emergency contact person",
      labelBn: "জরুরি যোগাযোগের ব্যক্তি যুক্ত করুন",
      weight: 15,
      href: "/patient/onboarding",
    });
  }

  if (profile?.allergies && profile.allergies.length > 0) {
    score += 15;
  } else {
    suggestions.push({
      id: "allergies",
      labelEn: "Record any allergies or food sensitivities",
      labelBn: "আপনার পরিচিত অ্যালার্জি বা প্রতিক্রিয়া যুক্ত করুন",
      weight: 15,
      href: "/patient/record/history",
    });
  }

  if (entries.length >= 2) {
    score += 15;
  } else {
    suggestions.push({
      id: "entries",
      labelEn: "Add at least 2 health record entries (conditions, medications)",
      labelBn: "কমপক্ষে ২টি স্বাস্থ্য বিবরণী যুক্ত করুন",
      weight: 15,
      href: "/patient/record/history",
    });
  }

  if (docs.length >= 1) {
    score += 15;
  } else {
    suggestions.push({
      id: "documents",
      labelEn: "Upload a recent lab report or prescription",
      labelBn: "একটি সাম্প্রতিক প্রেসক্রিপশন বা রিপোর্ট আপলোড করুন",
      weight: 15,
      href: "/patient/record/documents",
    });
  }

  let pendingFollowupsCount = 0;
  let unreadAlertsCount = 0;
  let latestVisit: VisitDetail | null = null;

  if (isMockMode()) {
    latestVisit = mockVisitDetail;
    pendingFollowupsCount = 1;
    unreadAlertsCount = 2;
  } else {
    try {
      const supabase = createBrowserSupabase();
      const [alertsRes, fuRes, caseRes] = await Promise.all([
        supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", targetId)
          .is("read_at", null),
        supabase
          .from("follow_ups")
          .select("id", { count: "exact", head: true })
          .eq("patient_id", targetId)
          .eq("status", "pending"),
        supabase
          .from("patient_cases_v")
          .select("id")
          .eq("patient_id", targetId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      unreadAlertsCount = alertsRes.count || 0;
      pendingFollowupsCount = fuRes.count || 0;

      if (caseRes.data?.id) {
        latestVisit = (await getVisitDetail(caseRes.data.id)) || null;
      }
    } catch {
      // Safe fallback in case of network issue
    }
  }

  return {
    completenessPercent: Math.min(score, 100),
    completenessSuggestions: suggestions,
    activeDoctor,
    latestVisit,
    pendingFollowupsCount,
    unreadAlertsCount,
  };
}
