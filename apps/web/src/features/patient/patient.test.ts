import { describe, it, expect, beforeEach } from "vitest";
import {
  getPatientProfile,
  savePatientProfile,
  getRecordEntries,
  createRecordEntry,
  updateRecordEntry,
  deleteRecordEntry,
  getDocuments,
  uploadDocument,
  renameDocument,
  deleteDocument,
  getDoctors,
  getActiveDoctor,
  chooseDoctor,
  revokeDoctor,
  getAccessLogs,
  getTimelineEvents,
  getDashboardStats,
  getVisitDetail,
} from "./api/patient-client";
import { getAreaLabel } from "./components/area-picker";

describe("Patient Feature - Data and API Layer", () => {
  beforeEach(() => {
    // Clear localStorage between test runs
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  });

  it("should fetch patient profile with default mock values", async () => {
    const profile = await getPatientProfile("mock-user-001");
    expect(profile).not.toBeNull();
    expect(profile?.full_name).toBe("Anika Rahman");
    expect(profile?.blood_group).toBe("B+");
    expect(profile?.onboarded).toBe(true);
  });

  it("should save patient profile updates", async () => {
    const updated = await savePatientProfile({
      user_id: "mock-user-001",
      blood_group: "O+",
      allergies: ["Peanuts"],
      chronic_conditions: ["Asthma"],
    });
    expect(updated.blood_group).toBe("O+");
    expect(updated.allergies).toContain("Peanuts");

    const fetched = await getPatientProfile("mock-user-001");
    expect(fetched?.blood_group).toBe("O+");
  });

  it("should perform CRUD on record entries", async () => {
    const initial = await getRecordEntries("mock-user-001");
    const countBefore = initial.length;

    // Create
    const created = await createRecordEntry({
      patient_id: "mock-user-001",
      type: "condition",
      title: "Migraine",
      occurred_on: "2026-02-01",
      details: { notes: "Occasional severe headache with photophobia" },
      source: "patient",
      created_by: "mock-user-001",
    });
    expect(created.id).toBeDefined();
    expect(created.title).toBe("Migraine");

    // Update
    const updated = await updateRecordEntry(created.id, {
      title: "Migraine with Aura",
    });
    expect(updated.title).toBe("Migraine with Aura");

    // Delete
    await deleteRecordEntry(created.id);
    const afterDelete = await getRecordEntries("mock-user-001");
    expect(afterDelete.length).toBe(countBefore);
  });

  it("should manage documents upload, rename, and delete", async () => {
    const initial = await getDocuments("mock-user-001");
    const countBefore = initial.length;

    const file = new File(["dummy content"], "test-report.pdf", {
      type: "application/pdf",
    });

    // Upload
    const uploaded = await uploadDocument(file, {
      patient_id: "mock-user-001",
      uploader_id: "mock-user-001",
      kind: "lab_report",
      title: "Lipid Profile Test",
      doc_date: "2026-01-20",
    });
    expect(uploaded.id).toBeDefined();
    expect(uploaded.title).toBe("Lipid Profile Test");
    expect(uploaded.ai_status).toBe("ready");

    // Rename
    await renameDocument(uploaded.id, "Comprehensive Lipid Profile");
    const docsAfterRename = await getDocuments("mock-user-001");
    const found = docsAfterRename.find((d) => d.id === uploaded.id);
    expect(found?.title).toBe("Comprehensive Lipid Profile");

    // Delete
    await deleteDocument(uploaded.id);
    const docsAfterDelete = await getDocuments("mock-user-001");
    expect(docsAfterDelete.length).toBe(countBefore);
  });

  it("should filter doctors including female doctor filter", async () => {
    const allDoctors = await getDoctors();
    expect(allDoctors.length).toBeGreaterThan(0);

    const femaleDoctors = await getDoctors({ femaleOnly: true });
    expect(femaleDoctors.length).toBeGreaterThan(0);
    expect(femaleDoctors.every((d) => d.gender?.toLowerCase() === "female")).toBe(true);

    const cardiologist = await getDoctors({ specialty: "Cardiology" });
    expect(cardiologist.some((d) => d.specialty?.includes("Cardiology"))).toBe(true);
  });

  it("should choose and revoke doctor access with audit logging", async () => {
    // Choose doctor 2
    await chooseDoctor("mock-user-001", "doc-002");
    const active = await getActiveDoctor("mock-user-001");
    expect(active?.id).toBe("doc-002");

    // Check access log
    const logs = await getAccessLogs("mock-user-001");
    expect(logs.some((l) => l.action === "ALLOCATED_AS_PRIMARY_DOCTOR")).toBe(true);

    // Revoke
    await revokeDoctor("mock-user-001", "doc-002");
    const activeAfterRevoke = await getActiveDoctor("mock-user-001");
    expect(activeAfterRevoke).toBeNull();
  });

  it("should return unified timeline stream sorted chronologically descending", async () => {
    const timeline = await getTimelineEvents("mock-user-001");
    expect(timeline.length).toBeGreaterThan(0);

    for (let i = 0; i < timeline.length - 1; i++) {
      const curr = new Date(timeline[i].date).getTime();
      const next = new Date(timeline[i + 1].date).getTime();
      expect(curr).toBeGreaterThanOrEqual(next);
    }
  });

  it("should calculate dashboard completeness score and suggestions", async () => {
    const stats = await getDashboardStats("mock-user-001");
    expect(stats.completenessPercent).toBeGreaterThan(50);
    expect(stats.completenessPercent).toBeLessThanOrEqual(100);
    expect(stats.latestVisit).toBeDefined();
  });

  it("should get visit detail without likelihoods", async () => {
    const visit = await getVisitDetail("case-mock-001");
    expect(visit).not.toBeNull();
    expect(visit?.diagnoses[0].disease_name_en).toContain("Asthma");
    // Verify medical safety: likelihoods must never exist on VisitDetail
    const record = visit as unknown as Record<string, unknown>;
    expect(record.likelihoods).toBeUndefined();
    expect(record.brief_text).toBeUndefined();
  });

  it("should resolve area labels in both English and Bangla", () => {
    const divEn = getAreaLabel("BD30", false);
    const divBn = getAreaLabel("BD30", true);
    expect(divEn).toBe("Dhaka");
    expect(divBn).toBe("ঢাকা");
  });
});
