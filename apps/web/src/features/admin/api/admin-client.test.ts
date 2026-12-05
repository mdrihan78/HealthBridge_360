import { describe, it, expect } from "vitest";
import {
  getAdminOverview,
  getDoctors,
  approveDoctor,
  rejectDoctor,
  revokeDoctor,
  getUsers,
  getAuditLogs,
  getAdminRules,
} from "./admin-client";

describe("Admin API Client (Mock & Logic)", () => {
  it("fetches admin overview stats and aggregations", async () => {
    const overview = await getAdminOverview();
    expect(overview.stats).toBeDefined();
    expect(overview.stats.patientCount).toBeGreaterThan(0);
    expect(overview.stats.approvedDoctorCount).toBeGreaterThan(0);
    expect(overview.weeklyTrends.length).toBe(8);
    expect(overview.pendingItems.length).toBeGreaterThan(0);
  });

  it("fetches doctors filtered by status", async () => {
    const allDoctors = await getDoctors("all");
    expect(allDoctors.length).toBeGreaterThan(0);

    const pending = await getDoctors("pending");
    expect(pending.every((d) => d.status === "pending")).toBe(true);

    const approved = await getDoctors("approved");
    expect(approved.every((d) => d.status === "approved")).toBe(true);

    const rejected = await getDoctors("rejected");
    expect(rejected.every((d) => d.status === "rejected")).toBe(true);
  });

  it("approves a pending doctor and appends an audit log", async () => {
    const pendingList = await getDoctors("pending");
    const targetDoc = pendingList[0];
    expect(targetDoc).toBeDefined();

    const res = await approveDoctor(targetDoc.id, "admin-test-id");
    expect(res.success).toBe(true);

    const updatedDoctors = await getDoctors("all");
    const docAfter = updatedDoctors.find((d) => d.id === targetDoc.id);
    expect(docAfter?.status).toBe("approved");
    expect(docAfter?.reviewedBy).toBe("admin-test-id");

    const audit = await getAuditLogs();
    const latestAudit = audit.logs.find(
      (l) => l.action === "approve_doctor" && l.entityId === targetDoc.id
    );
    expect(latestAudit).toBeDefined();
    const diffObj = latestAudit?.diff as { after?: { status?: string } } | undefined;
    expect(diffObj?.after?.status).toBe("approved");
  });

  it("fails to reject a doctor without a reason", async () => {
    const pendingList = await getDoctors("pending");
    const targetDoc = pendingList[0] || (await getDoctors("all"))[0];

    const res = await rejectDoctor(targetDoc.id, "admin-test-id", "   ");
    expect(res.success).toBe(false);
    expect(res.error).toContain("reason is required");
  });

  it("successfully rejects a doctor with a valid reason", async () => {
    const pendingList = await getDoctors("pending");
    const targetDoc = pendingList[0] || (await getDoctors("all"))[0];

    const res = await rejectDoctor(
      targetDoc.id,
      "admin-test-id",
      "BMDC number does not match registered name."
    );
    expect(res.success).toBe(true);

    const updatedDoctors = await getDoctors("all");
    const docAfter = updatedDoctors.find((d) => d.id === targetDoc.id);
    expect(docAfter?.status).toBe("rejected");
    expect(docAfter?.rejectionReason).toContain("BMDC number");
  });

  it("revokes an approved doctor accreditation", async () => {
    const approvedList = await getDoctors("approved");
    const targetDoc = approvedList[0];
    expect(targetDoc).toBeDefined();

    const res = await revokeDoctor(targetDoc.id, "admin-test-id", "License expired");
    expect(res.success).toBe(true);

    const updated = await getDoctors("all");
    const docAfter = updated.find((d) => d.id === targetDoc.id);
    expect(docAfter?.status).toBe("rejected");
  });

  it("filters and searches user directory", async () => {
    const allUsers = await getUsers();
    expect(allUsers.length).toBeGreaterThan(0);

    const patientsOnly = await getUsers({ role: "patient" });
    expect(patientsOnly.every((u) => u.role === "patient")).toBe(true);

    const doctorsOnly = await getUsers({ role: "doctor" });
    expect(doctorsOnly.every((u) => u.role === "doctor")).toBe(true);

    const searchMatch = await getUsers({ search: "admin" });
    expect(searchMatch.length).toBeGreaterThan(0);
  });

  it("filters audit logs by action", async () => {
    const auditRes = await getAuditLogs({ action: "approve_doctor" });
    expect(auditRes.logs.every((l) => l.action === "approve_doctor")).toBe(true);
  });

  it("fetches red-flag emergency rules with bilingual conditions", async () => {
    const rules = await getAdminRules();
    expect(rules.length).toBeGreaterThan(0);

    const redRule = rules.find((r) => r.level === "red");
    expect(redRule).toBeDefined();
    expect(redRule?.message.en).toBeDefined();
    expect(redRule?.message.bn).toBeDefined();
    expect(redRule?.reason.en).toBeDefined();
    expect(redRule?.reason.bn).toBeDefined();
  });
});
