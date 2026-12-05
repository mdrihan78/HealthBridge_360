import { describe, it, expect, beforeEach } from "vitest";
import {
  publishDoctorPrescriptionBridge,
  deliverClinicReportBridge,
  getSharedDiseaseEpisodes,
  getClinicPendingOrders,
  getClinicSentReports,
} from "./medical-bridge";
import { getDocuments, getRecordEntries } from "@/features/patient/api/patient-client";

describe("4-Shareholder Clinical Bridge (Doctor -> Clinic -> Patient)", () => {
  beforeEach(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  });

  it("delivers doctor prescription directly to patient Health Book and routes test orders to clinic", async () => {
    publishDoctorPrescriptionBridge({
      caseId: "case-demo-101",
      patientId: "mock-user-001",
      patientName: "Anika Rahman",
      doctorName: "Dr. Rafiqul Islam",
      diseaseNameEn: "Acute Viral Fever",
      diseaseNameBn: "তীব্র ভাইরাল জ্বর",
      urgency: "yellow",
      clinicalNotes: "Stay hydrated and take rest.",
      prescriptionItems: [
        {
          drug: "Paracetamol 500mg",
          dose: "1 tablet",
          frequency: "1+1+1",
          duration: "5 days",
          instructions: "After meals",
        },
      ],
      testOrders: [{ test_name: "Dengue NS1 Antigen", instructions: "Urgent" }],
    });

    const episodes = getSharedDiseaseEpisodes("mock-user-001");
    expect(episodes[0].id).toBe("case-demo-101");
    expect(episodes[0].prescriptions[0].drug).toBe("Paracetamol 500mg");

    const docs = await getDocuments("mock-user-001");
    expect(docs.some((d) => d.kind === "prescription" && d.title.includes("Acute Viral Fever"))).toBe(true);

    const pending = getClinicPendingOrders();
    expect(pending.some((o) => o.case_id === "case-demo-101" && o.test_name === "Dengue NS1 Antigen")).toBe(true);
  });

  it("delivers clinic lab report directly to patient records and marks order resulted", async () => {
    publishDoctorPrescriptionBridge({
      caseId: "case-demo-202",
      patientId: "mock-user-001",
      patientName: "Anika Rahman",
      doctorName: "Dr. Rafiqul Islam",
      diseaseNameEn: "Suspected Fever",
      diseaseNameBn: "জ্বর পরীক্ষা",
      urgency: "green",
      clinicalNotes: "Check CBC",
      prescriptionItems: [],
      testOrders: [{ test_name: "CBC with ESR" }],
    });

    const order = getClinicPendingOrders().find((o) => o.case_id === "case-demo-202");
    expect(order).toBeDefined();

    deliverClinicReportBridge({
      patientId: "mock-user-001",
      patientName: "Anika Rahman",
      patientHealthId: "HB-9541",
      testOrderId: order?.id,
      caseId: "case-demo-202",
      testName: "CBC with ESR",
      kind: "lab_report",
      resultValue: "Hb 13.4 g/dL, WBC 6,800/mm³",
      referenceRange: "Normal range",
      resultStatus: "normal",
      summary: "Complete blood count normal.",
      clinicName: "Ibn Sina Diagnostic & Clinic",
    });

    const updatedOrder = getClinicPendingOrders().find((o) => o.id === order?.id);
    expect(updatedOrder?.status).toBe("resulted");

    const sentReports = getClinicSentReports();
    expect(sentReports[0].test_name).toBe("CBC with ESR");

    const episodes = getSharedDiseaseEpisodes("mock-user-001");
    const ep = episodes.find((e) => e.id === "case-demo-202");
    expect(ep?.lab_reports.length).toBe(1);
    expect(ep?.lab_reports[0].clinic_name).toBe("Ibn Sina Diagnostic & Clinic");

    const entries = await getRecordEntries("mock-user-001");
    expect(entries.some((e) => e.type === "lab_value" && e.title.includes("CBC with ESR"))).toBe(true);
  });
});
