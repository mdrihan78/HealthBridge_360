import type { UserSettingsProfile, AlertSubscriptionData, AreaItem } from "../types";

export const MOCK_SETTINGS_PROFILE: UserSettingsProfile = {
  id: "mock-user-001",
  email: "patient@healthbridge360.local",
  role: "patient",
  fullName: "Anika Rahman",
  avatarUrl: null,
  preferredLanguage: "bn",
  isGoogleUser: false,
};

export const MOCK_POPULAR_DISEASES = [
  { slug: "dengue", name_en: "Dengue Fever", name_bn: "ডেঙ্গু জ্বর" },
  { slug: "chikungunya", name_en: "Chikungunya", name_bn: "চিকুনগুনিয়া" },
  { slug: "cholera", name_en: "Cholera / Waterborne Diarrhea", name_bn: "কলেরা / পানিবাহিত ডায়রিয়া" },
  { slug: "covid19", name_en: "COVID-19 / Acute Respiratory Infection", name_bn: "কোভিড-১৯ / তীব্র শ্বাসতন্ত্রের সংক্রমণ" },
  { slug: "malaria", name_en: "Malaria", name_bn: "ম্যালেরিয়া" },
  { slug: "typhoid", name_en: "Typhoid Fever", name_bn: "টাইফয়েড জ্বর" },
];

export const MOCK_AREAS: AreaItem[] = [
  // Divisions
  { code: "BD10", level: "division", name_en: "Dhaka", name_bn: "ঢাকা", parent_code: null },
  { code: "BD20", level: "division", name_en: "Chattogram", name_bn: "চট্টগ্রাম", parent_code: null },
  { code: "BD60", level: "division", name_en: "Sylhet", name_bn: "সিলেট", parent_code: null },
  // Districts
  { code: "BD13", level: "district", name_en: "Dhaka", name_bn: "ঢাকা", parent_code: "BD10" },
  { code: "BD14", level: "district", name_en: "Gazipur", name_bn: "গাজীপুর", parent_code: "BD10" },
  { code: "BD24", level: "district", name_en: "Chattogram", name_bn: "চট্টগ্রাম", parent_code: "BD20" },
  { code: "BD62", level: "district", name_en: "Sylhet", name_bn: "সিলেট", parent_code: "BD60" },
  // Upazilas
  { code: "BD1322", level: "upazila", name_en: "Dhanmondi", name_bn: "ধানমন্ডি", parent_code: "BD13" },
  { code: "BD1323", level: "upazila", name_en: "Mirpur", name_bn: "মিরপুর", parent_code: "BD13" },
  { code: "BD1324", level: "upazila", name_en: "Gulshan", name_bn: "গুলশান", parent_code: "BD13" },
  { code: "BD1325", level: "upazila", name_en: "Uttara", name_bn: "উত্তরা", parent_code: "BD13" },
  { code: "BD1401", level: "upazila", name_en: "Gazipur Sadar", name_bn: "গাজীপুর সদর", parent_code: "BD14" },
  { code: "BD2401", level: "upazila", name_en: "Panchlaish", name_bn: "পাঁচলাইশ", parent_code: "BD24" },
  { code: "BD6201", level: "upazila", name_en: "Sylhet Sadar", name_bn: "সিলেট সদর", parent_code: "BD62" },
];

export const MOCK_ALERT_SUBSCRIPTION: AlertSubscriptionData = {
  userId: "mock-user-001",
  areaCode: "BD1322", // Dhanmondi Upazila
  email: true,
  inApp: true,
  enabled: true,
  optOutDiseases: [],
};

export const MOCK_EXPORT_PAYLOAD = {
  export_version: "1.0",
  exported_at: new Date().toISOString(),
  profile: {
    id: "mock-user-001",
    email: "patient@healthbridge360.local",
    role: "patient",
    full_name: "Anika Rahman",
    preferred_language: "bn",
    created_at: "2026-10-15T10:00:00Z",
  },
  patient_profile: {
    birth_date: "1994-06-12",
    sex: "female",
    blood_group: "B+",
    allergies: ["Penicillin"],
    chronic_conditions: ["Mild Asthma"],
    area_code: "BD1322",
    district_code: "BD13",
    onboarded: true,
  },
  record_entries: [
    {
      id: "rec-001",
      type: "condition",
      title: "Seasonal Bronchial Asthma",
      details: { onset: "2018", trigger: "Winter cold and dust" },
      occurred_on: "2018-11-01",
      source: "patient",
    },
    {
      id: "rec-002",
      type: "allergy",
      title: "Penicillin Allergy",
      details: { severity: "moderate", reaction: "Hives and skin rash" },
      occurred_on: "2015-04-10",
      source: "patient",
    },
  ],
  documents: [
    {
      id: "doc-001",
      title: "Chest X-Ray Digital Report",
      kind: "imaging",
      doc_date: "2026-09-10",
      ai_status: "ready",
      ai_summary: "Clear lung fields bilaterally, no acute infiltration or effusion detected.",
    },
    {
      id: "doc-002",
      title: "Complete Blood Count (CBC)",
      kind: "lab_report",
      doc_date: "2026-10-02",
      ai_status: "ready",
      ai_summary: "Hemoglobin 12.8 g/dL, Platelets 240,000 /uL, WBC within normal limits.",
    },
  ],
  cases: [
    {
      id: "case-001",
      symptoms: ["high_fever", "headache", "fatigue"],
      urgency: "yellow",
      status: "completed",
      completed_at: "2026-11-10T14:30:00Z",
      doctor_name: "Dr. Rafiqul Islam, MBBS, FCPS",
    },
  ],
  follow_ups: [
    {
      id: "fu-001",
      case_id: "case-001",
      due_at: "2026-11-13T14:30:00Z",
      status: "answered",
      outcome: "improved",
      note: "Fever settled after 48 hours of prescribed paracetamol and hydration.",
    },
  ],
};
