import type { AuditLogItem } from "../types";

export const MOCK_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "aud-001",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "approve_doctor",
    entity: "doctor_profiles",
    entityId: "doc-approved-001",
    diff: {
      before: {
        status: "pending",
        reviewed_by: null,
        reviewed_at: null,
      },
      after: {
        status: "approved",
        reviewed_by: "usr-admin-001",
        reviewed_at: "2026-11-01T12:00:00Z",
        bmdc_verified: true,
        nid_verified: true,
      },
    },
    createdAt: "2026-11-01T12:00:00Z",
  },
  {
    id: "aud-002",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "publish_tree",
    entity: "question_trees",
    entityId: "tree-v1-prod",
    diff: {
      before: {
        version: 1,
        status: "draft",
        nodes_count: 38,
      },
      after: {
        version: 2,
        status: "published",
        nodes_count: 42,
        published_at: "2026-11-03T10:00:00Z",
      },
    },
    createdAt: "2026-11-03T10:00:00Z",
  },
  {
    id: "aud-003",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "approve_doctor",
    entity: "doctor_profiles",
    entityId: "doc-approved-002",
    diff: {
      before: {
        status: "pending",
      },
      after: {
        status: "approved",
        bmdc_number: "A-73105",
        specialty: "Gynecology & Obstetrics",
      },
    },
    createdAt: "2026-11-04T15:30:00Z",
  },
  {
    id: "aud-004",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "approve_doctor",
    entity: "doctor_profiles",
    entityId: "doc-approved-003",
    diff: {
      before: {
        status: "pending",
      },
      after: {
        status: "approved",
        bmdc_number: "A-48902",
      },
    },
    createdAt: "2026-11-06T17:00:00Z",
  },
  {
    id: "aud-005",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "reject_doctor",
    entity: "doctor_profiles",
    entityId: "doc-rejected-001",
    diff: {
      before: {
        status: "pending",
      },
      after: {
        status: "rejected",
        rejection_reason:
          "BMDC number mismatch with official registry records. Provided registration belongs to another practitioner.",
      },
    },
    createdAt: "2026-11-08T09:45:00Z",
  },
  {
    id: "aud-006",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "approve_signal",
    entity: "outbreak_signals",
    entityId: "sig-oct-dengue-dhaka",
    diff: {
      before: {
        status: "pending",
        baseline_mean: 12.4,
      },
      after: {
        status: "approved",
        reviewed_by: "usr-admin-001",
        alert_scheduled: true,
      },
    },
    createdAt: "2026-11-10T11:20:00Z",
  },
  {
    id: "aud-007",
    actorId: "usr-admin-001",
    actorEmail: "admin@healthbridge360.local",
    actorName: "System Admin",
    action: "send_alert",
    entity: "alerts",
    entityId: "alt-dengue-mirpur",
    diff: {
      action: "broadcast",
      area_code: "dhaka-mirpur",
      channel: "email_and_in_app",
      recipients_reached: 420,
    },
    createdAt: "2026-11-10T11:35:00Z",
  },
];
