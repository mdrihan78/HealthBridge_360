import { HotspotRecord, OutbreakSignal, DiseaseOption } from "../types";

export const MOCK_DISEASE_OPTIONS: DiseaseOption[] = [
  { slug: "all", label_en: "All Diseases", label_bn: "সকল সংক্রামক রোগ" },
  { slug: "dengue", label_en: "Dengue", label_bn: "ডেঙ্গু" },
  { slug: "diarrhoea", label_en: "Diarrhoea", label_bn: "ডায়রিয়া" },
  { slug: "typhoid", label_en: "Typhoid", label_bn: "টাইফয়েড" },
  { slug: "chikungunya", label_en: "Chikungunya", label_bn: "চিকুনগুনিয়া" },
  { slug: "malaria", label_en: "Malaria", label_bn: "ম্যালেরিয়া" },
];

/**
 * 12 Districts with Dengue surge centered in Dhaka and surrounding divisions.
 * Enforces k-anonymity >= 3 in all aggregated groups.
 */
export const MOCK_HOTSPOT_RECORDS: HotspotRecord[] = [
  // 1. Dhaka (BD3026) - Sharp Dengue surge
  { area_code: "BD3026", disease_slug: "dengue", week_start: "2026-11-09", case_count: 84 },
  { area_code: "BD3026", disease_slug: "dengue", week_start: "2026-11-02", case_count: 42 },
  { area_code: "BD3026", disease_slug: "dengue", week_start: "2026-10-26", case_count: 24 },
  { area_code: "BD3026", disease_slug: "dengue", week_start: "2026-10-19", case_count: 15 },
  { area_code: "BD3026", disease_slug: "dengue", week_start: "2026-10-12", case_count: 8 },

  // 2. Gazipur (BD3033) - Elevated
  { area_code: "BD3033", disease_slug: "dengue", week_start: "2026-11-09", case_count: 32 },
  { area_code: "BD3033", disease_slug: "dengue", week_start: "2026-11-02", case_count: 18 },
  { area_code: "BD3033", disease_slug: "dengue", week_start: "2026-10-26", case_count: 11 },
  { area_code: "BD3033", disease_slug: "dengue", week_start: "2026-10-19", case_count: 6 },

  // 3. Narayanganj (BD3067)
  { area_code: "BD3067", disease_slug: "dengue", week_start: "2026-11-09", case_count: 26 },
  { area_code: "BD3067", disease_slug: "dengue", week_start: "2026-11-02", case_count: 14 },
  { area_code: "BD3067", disease_slug: "dengue", week_start: "2026-10-26", case_count: 9 },

  // 4. Cumilla (BD2019)
  { area_code: "BD2019", disease_slug: "dengue", week_start: "2026-11-09", case_count: 21 },
  { area_code: "BD2019", disease_slug: "dengue", week_start: "2026-11-02", case_count: 16 },
  { area_code: "BD2019", disease_slug: "dengue", week_start: "2026-10-26", case_count: 7 },

  // 5. Chattogram (BD2015)
  { area_code: "BD2015", disease_slug: "dengue", week_start: "2026-11-09", case_count: 28 },
  { area_code: "BD2015", disease_slug: "dengue", week_start: "2026-11-02", case_count: 22 },
  { area_code: "BD2015", disease_slug: "dengue", week_start: "2026-10-26", case_count: 12 },

  // 6. Mymensingh (BD4561)
  { area_code: "BD4561", disease_slug: "dengue", week_start: "2026-11-09", case_count: 14 },
  { area_code: "BD4561", disease_slug: "dengue", week_start: "2026-11-02", case_count: 9 },

  // 7. Khulna (BD4047)
  { area_code: "BD4047", disease_slug: "dengue", week_start: "2026-11-09", case_count: 11 },
  { area_code: "BD4047", disease_slug: "dengue", week_start: "2026-11-02", case_count: 8 },

  // 8. Rajshahi (BD5081)
  { area_code: "BD5081", disease_slug: "dengue", week_start: "2026-11-09", case_count: 9 },
  { area_code: "BD5081", disease_slug: "dengue", week_start: "2026-11-02", case_count: 6 },

  // 9. Sylhet (BD6091)
  { area_code: "BD6091", disease_slug: "dengue", week_start: "2026-11-09", case_count: 7 },
  { area_code: "BD6091", disease_slug: "dengue", week_start: "2026-11-02", case_count: 4 },

  // 10. Barishal (BD1006) - Also has Diarrhoea
  { area_code: "BD1006", disease_slug: "dengue", week_start: "2026-11-09", case_count: 8 },
  { area_code: "BD1006", disease_slug: "diarrhoea", week_start: "2026-11-09", case_count: 36 },
  { area_code: "BD1006", disease_slug: "diarrhoea", week_start: "2026-11-02", case_count: 19 },

  // 11. Rangpur (BD5585)
  { area_code: "BD5585", disease_slug: "dengue", week_start: "2026-11-09", case_count: 5 },
  { area_code: "BD5585", disease_slug: "dengue", week_start: "2026-11-02", case_count: 3 },

  // 12. Cox's Bazar (BD2022)
  { area_code: "BD2022", disease_slug: "dengue", week_start: "2026-11-09", case_count: 6 },
  { area_code: "BD2022", disease_slug: "malaria", week_start: "2026-11-09", case_count: 12 },
];

export const MOCK_OUTBREAK_SIGNALS: OutbreakSignal[] = [
  {
    id: "sig-001",
    disease_slug: "dengue",
    area_code: "BD3026",
    area_name_en: "Dhaka",
    area_name_bn: "ঢাকা",
    area_level: "district",
    week_start: "2026-11-09",
    case_count: 84,
    baseline_mean: 19.8,
    baseline_std: 7.2,
    status: "pending",
    created_at: "2026-11-12T08:00:00Z",
    areas: {
      name_en: "Dhaka",
      name_bn: "ঢাকা",
      level: "district",
    },
  },
  {
    id: "sig-002",
    disease_slug: "diarrhoea",
    area_code: "BD1006",
    area_name_en: "Barishal",
    area_name_bn: "বরিশাল",
    area_level: "district",
    week_start: "2026-11-09",
    case_count: 36,
    baseline_mean: 10.5,
    baseline_std: 3.1,
    status: "pending",
    created_at: "2026-11-12T09:30:00Z",
    areas: {
      name_en: "Barishal",
      name_bn: "বরিশাল",
      level: "district",
    },
  },
  {
    id: "sig-003",
    disease_slug: "dengue",
    area_code: "BD3033",
    area_name_en: "Gazipur",
    area_name_bn: "গাজীপুর",
    area_level: "district",
    week_start: "2026-11-09",
    case_count: 32,
    baseline_mean: 11.7,
    baseline_std: 4.0,
    status: "approved",
    created_at: "2026-11-11T14:15:00Z",
    reviewed_by: "admin-01",
    areas: {
      name_en: "Gazipur",
      name_bn: "গাজীপুর",
      level: "district",
    },
  },
  {
    id: "sig-004",
    disease_slug: "dengue",
    area_code: "BD2019",
    area_name_en: "Cumilla",
    area_name_bn: "কুমিল্লা",
    area_level: "district",
    week_start: "2026-11-02",
    case_count: 16,
    baseline_mean: 4.2,
    baseline_std: 1.5,
    status: "sent",
    created_at: "2026-11-05T10:00:00Z",
    reviewed_by: "admin-01",
    areas: {
      name_en: "Cumilla",
      name_bn: "কুমিল্লা",
      level: "district",
    },
  },
  {
    id: "sig-005",
    disease_slug: "typhoid",
    area_code: "BD4047",
    area_name_en: "Khulna",
    area_name_bn: "খুলনা",
    area_level: "district",
    week_start: "2026-10-26",
    case_count: 6,
    baseline_mean: 5.8,
    baseline_std: 1.8,
    status: "rejected",
    created_at: "2026-10-29T11:00:00Z",
    reviewed_by: "admin-02",
    areas: {
      name_en: "Khulna",
      name_bn: "খুলনা",
      level: "district",
    },
  },
];
