import { describe, it, expect } from "vitest";
import {
  pickLang,
  formatBanglaDigits,
  localizeNumber,
} from "./i18n";

describe("i18n formatters and helpers", () => {
  describe("formatBanglaDigits", () => {
    it("converts all ASCII digits 0-9 to Bengali digits", () => {
      expect(formatBanglaDigits("0123456789")).toBe("০১২৩৪৫৬৭৮৯");
    });

    it("formats numbers properly", () => {
      expect(formatBanglaDigits(2026)).toBe("২০২৬");
      expect(formatBanglaDigits(0)).toBe("০");
      expect(formatBanglaDigits(42.5)).toBe("৪২.৫");
    });

    it("preserves non-digit characters in strings", () => {
      expect(formatBanglaDigits("Case #102: Dengue")).toBe("Case #১০২: Dengue");
      expect(formatBanglaDigits("March 15, 2026")).toBe("March ১৫, ২০২৬");
    });

    it("handles null and undefined safely", () => {
      expect(formatBanglaDigits(null)).toBe("");
      expect(formatBanglaDigits(undefined)).toBe("");
      expect(formatBanglaDigits("")).toBe("");
    });
  });

  describe("localizeNumber", () => {
    it("returns Bengali digits when locale is bn", () => {
      expect(localizeNumber(48, "bn")).toBe("৪৮");
      expect(localizeNumber(100, "bn")).toBe("১০০");
    });

    it("returns ASCII digits when locale is en", () => {
      expect(localizeNumber(48, "en")).toBe("48");
      expect(localizeNumber(100, "en")).toBe("100");
    });

    it("defaults to bn when locale is omitted", () => {
      expect(localizeNumber(7)).toBe("৭");
    });
  });

  describe("pickLang", () => {
    it("picks name_bn when locale is bn and name_en when locale is en", () => {
      const disease = {
        name_en: "Dengue",
        name_bn: "ডেঙ্গু জ্বর",
      };
      expect(pickLang(disease, "bn")).toBe("ডেঙ্গু জ্বর");
      expect(pickLang(disease, "en")).toBe("Dengue");
    });

    it("falls back to the available name if preferred is empty", () => {
      const symptomEnOnly = { name_en: "High fever", name_bn: "" };
      expect(pickLang(symptomEnOnly, "bn")).toBe("High fever");

      const symptomBnOnly = { name_en: "", name_bn: "তীব্র জ্বর" };
      expect(pickLang(symptomBnOnly, "en")).toBe("তীব্র জ্বর");
    });

    it("supports nested bilingual dictionary { bn, en }", () => {
      const message = {
        bn: "অবিলম্বে হাসপাতালে যান",
        en: "Seek emergency care immediately",
      };
      expect(pickLang(message, "bn")).toBe("অবিলম্বে হাসপাতালে যান");
      expect(pickLang(message, "en")).toBe("Seek emergency care immediately");
    });

    it("supports title_bn and title_en", () => {
      const doc = {
        title_bn: "রক্ত পরীক্ষা রিপোর্ট",
        title_en: "Blood Test Report",
      };
      expect(pickLang(doc, "bn")).toBe("রক্ত পরীক্ষা রিপোর্ট");
      expect(pickLang(doc, "en")).toBe("Blood Test Report");
    });

    it("supports custom fallback key", () => {
      const item = { code: "DNG_01" };
      expect(pickLang(item, "bn", "code")).toBe("DNG_01");
    });

    it("returns empty string for null, undefined, or empty object", () => {
      expect(pickLang(null, "bn")).toBe("");
      expect(pickLang(undefined, "en")).toBe("");
      expect(pickLang({}, "bn")).toBe("");
    });
  });
});
