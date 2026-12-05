import { describe, it, expect } from "vitest";
import {
  PATIENT_NAV,
  DOCTOR_NAV,
  CLINIC_NAV,
  ADMIN_NAV,
  getNavItemsForRole,
} from "./nav";

describe("Navigation Configuration", () => {
  it("patient navigation contains streamlined routes and localized labels", () => {
    expect(PATIENT_NAV.length).toBe(4);
    const hrefs = PATIENT_NAV.map((item) => item.href);
    expect(hrefs).toContain("/patient");
    expect(hrefs).toContain("/patient/check");
    expect(hrefs).toContain("/patient/record");
    expect(hrefs).toContain("/settings");

    for (const item of PATIENT_NAV) {
      expect(item.labels.en).toBeTruthy();
      expect(item.labels.bn).toBeTruthy();
      expect(item.icon).toBeDefined();
    }
  });

  it("clinic navigation contains send report, history, and settings", () => {
    expect(CLINIC_NAV.length).toBe(3);
    const hrefs = CLINIC_NAV.map((item) => item.href);
    expect(hrefs).toContain("/clinic");
    expect(hrefs).toContain("/clinic/history");
    expect(hrefs).toContain("/settings");

    for (const item of CLINIC_NAV) {
      expect(item.labels.en).toBeTruthy();
      expect(item.labels.bn).toBeTruthy();
      expect(item.icon).toBeDefined();
    }
  });

  it("doctor navigation contains queue, patients, profile, and settings", () => {
    expect(DOCTOR_NAV.length).toBe(4);
    const hrefs = DOCTOR_NAV.map((item) => item.href);
    expect(hrefs).toContain("/doctor");
    expect(hrefs).toContain("/doctor/patients");
    expect(hrefs).toContain("/doctor/profile");
    expect(hrefs).toContain("/settings");

    for (const item of DOCTOR_NAV) {
      expect(item.labels.en).toBeTruthy();
      expect(item.labels.bn).toBeTruthy();
      expect(item.icon).toBeDefined();
    }
  });

  it("admin navigation contains overview, doctors, question tree, outbreaks, and settings", () => {
    expect(ADMIN_NAV.length).toBeGreaterThanOrEqual(5);
    const hrefs = ADMIN_NAV.map((item) => item.href);
    expect(hrefs).toContain("/admin");
    expect(hrefs).toContain("/admin/doctors");
    expect(hrefs).toContain("/admin/question-tree");
    expect(hrefs).toContain("/admin/outbreaks");
    expect(hrefs).toContain("/admin/ai-stats");
    expect(hrefs).toContain("/settings");

    for (const item of ADMIN_NAV) {
      expect(item.labels.en).toBeTruthy();
      expect(item.labels.bn).toBeTruthy();
      expect(item.icon).toBeDefined();
    }
  });

  it("getNavItemsForRole returns the matching roster for every role", () => {
    expect(getNavItemsForRole("patient")).toBe(PATIENT_NAV);
    expect(getNavItemsForRole("doctor")).toBe(DOCTOR_NAV);
    expect(getNavItemsForRole("clinic")).toBe(CLINIC_NAV);
    expect(getNavItemsForRole("admin")).toBe(ADMIN_NAV);
  });
});
