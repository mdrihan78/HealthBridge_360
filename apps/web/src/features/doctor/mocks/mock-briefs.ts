import type { CaseBrief } from "../types";

export const MOCK_BRIEFS: Record<string, CaseBrief> = {
  "case-anika-001": {
    case_id: "case-anika-001",
    status: "ready",
    brief_text:
      "31-year-old female (Anika Rahman) presenting with 2 days of high fever (102°F), dry cough, and fatigue. Past history significant for Bronchial Asthma (maintained on Montelukast 10mg) and severe Penicillin allergy (hives/anaphylaxis). Last lab CBC & HbA1c (Jan 2026) were stable.",
    brief_json: {
      summary:
        "31-year-old female with 48 hours of fever, cough, and fatigue on a background of well-controlled Bronchial Asthma. Critical known allergy to Penicillin — avoid beta-lactam antibiotics.",
      key_history: [
        "Bronchial Asthma (diagnosed 2020, maintained on Montelukast 10mg nightly).",
        "Laparoscopic Appendectomy (2019) at DMCH — uncomplicated.",
      ],
      red_flags: [
        "History of asthma exacerbations with viral respiratory infections",
      ],
      allergies: ["Penicillin (Severe hives & anaphylaxis)", "Dust", "Prawn"],
      current_medicines: ["Montelukast 10mg (0+0+1)", "Amlodipine 5mg (1+0+0)"],
      recent_tests: [
        {
          name: "HbA1c & CBC (Ibn Sina)",
          value: "Hb 12.6 g/dL, HbA1c 5.9%",
          date: "2026-01-05",
          source_doc_id: "doc-002",
        },
      ],
      sources: [
        {
          type: "document",
          id: "doc-002",
          title: "CBC & Metabolic Report - Ibn Sina Clinic",
          date: "2026-01-05",
        },
      ],
    },
    model: "gemini-2.5-flash",
    sources: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  "case-red-001": {
    case_id: "case-red-001",
    status: "ready",
    brief_text:
      "Patient presents with an acute onset of severe lower right quadrant abdominal pain starting 8 hours ago, escalating to 9/10 with high fever (103°F) and vomiting. History shows no prior surgeries. Known allergy to Penicillin. Acute appendicitis warning triggered.",
    brief_json: {
      summary:
        "28-year-old male with acute severe right lower abdominal pain (9/10), high fever (103°F) and nausea. Symptoms started acutely 8 hours ago with migration from periumbilical to right iliac fossa. High suspicion of acute appendiceal inflammation.",
      key_history: [
        "No prior abdominal surgeries or major chronic medical conditions.",
        "Previous episode of mild gastritis 6 months ago treated conservatively.",
        "Non-smoker, no regular daily medications.",
      ],
      red_flags: [
        "Severe right iliac fossa localized pain (Severity: 9/10)",
        "High fever (103°F) with tachycardia",
        "Sign of peritoneal irritation / localized guarding reported",
      ],
      allergies: ["Penicillin (Severe hives and anaphylactic reaction)"],
      current_medicines: ["None currently active"],
      recent_tests: [
        {
          name: "Complete Blood Count (CBC)",
          value: "WBC: 16,800/mm³ (Neutrophilia 86%), Hb: 13.8 g/dL",
          date: "2026-11-14",
          source_doc_id: "doc-cbc-001",
        },
      ],
      sources: [
        {
          type: "document",
          id: "doc-cbc-001",
          title: "Urgent CBC Report - Popular Diagnostic (Nov 14, 2026)",
          date: "2026-11-14",
        },
        {
          type: "record",
          id: "rec-allergy-001",
          title: "Allergy Record: Penicillin",
          date: "2024-05-10",
        },
      ],
    },
    model: "gemini-2.5-flash",
    sources: [
      {
        type: "document",
        id: "doc-cbc-001",
        title: "CBC Report - Popular Diagnostic (Nov 14, 2026)",
      },
    ],
    created_at: "2026-11-14T14:10:00Z",
    updated_at: "2026-11-14T14:11:00Z",
  },

  "case-yel-002": {
    case_id: "case-yel-002",
    status: "ready",
    brief_text:
      "22-year-old female presenting with 3 days of high persistent fever (103.5°F), retro-orbital eye pain, severe breakbone myalgia, and mild petechial rash. No bleeding manifestations yet. Blood report reveals thrombocytopenia.",
    brief_json: {
      summary:
        "22-year-old female presenting with classic dengue triade: high continuous fever for 3 days, retro-orbital headache, and severe arthralgia/myalgia. Platelet count dropping to 110,000/µL. High risk for plasma leakage in upcoming 24-48 hours.",
      key_history: [
        "Resident of Dhanmondi, Dhaka (known dengue cluster zone).",
        "No past dengue infections reported.",
        "Baseline healthy with no chronic metabolic disorders.",
      ],
      red_flags: [
        "Persistent high fever > 3 days with severe retro-orbital pain",
        "Platelet count drop below 120,000/µL",
        "Persistent nausea and mild fluid intake reduction",
      ],
      allergies: ["Sulfa drugs (Cotrimoxazole rash)"],
      current_medicines: ["Paracetamol 500mg (as needed)"],
      recent_tests: [
        {
          name: "Dengue NS1 Antigen",
          value: "Positive (+)",
          date: "2026-11-13",
          source_doc_id: "doc-dengue-ns1",
        },
        {
          name: "CBC / Platelet Count",
          value: "Platelets: 112,000/µL, Hematocrit: 41%",
          date: "2026-11-14",
          source_doc_id: "doc-cbc-dengue",
        },
      ],
      sources: [
        {
          type: "document",
          id: "doc-dengue-ns1",
          title: "Dengue NS1 Antigen Report - Ibn Sina Hospital",
          date: "2026-11-13",
        },
        {
          type: "document",
          id: "doc-cbc-dengue",
          title: "CBC Platelet Count - Ibn Sina Hospital",
          date: "2026-11-14",
        },
      ],
    },
    model: "gemini-2.5-flash",
    sources: [
      {
        type: "document",
        id: "doc-dengue-ns1",
        title: "Dengue NS1 Report",
      },
    ],
    created_at: "2026-11-14T13:30:00Z",
    updated_at: "2026-11-14T13:31:00Z",
  },

  "case-yel-003": {
    case_id: "case-yel-003",
    status: "ready",
    brief_text:
      "56-year-old male with Type 2 Diabetes presenting with 10 days of progressive scleral icterus (yellowish eyes), dark amber urine, right upper quadrant discomfort, nausea, and marked anorexia.",
    brief_json: {
      summary:
        "56-year-old diabetic male presenting with acute hepatobiliary symptoms: scleral jaundice, dark tea-colored urine, right upper quadrant abdominal heaviness, and loss of appetite for 10 days. Sputum negative for blood.",
      key_history: [
        "Type 2 Diabetes Mellitus for 8 years (HbA1c 7.6% on Metformin).",
        "Hypertension for 5 years on Amlodipine 5mg.",
        "Recent consumption of street water/food during travel 3 weeks ago.",
      ],
      red_flags: [
        "Deep jaundice with tea-colored urine",
        "Deranged liver enzymes (SGPT > 800 U/L)",
      ],
      allergies: ["Aspirin (Gastric irritation)"],
      current_medicines: ["Metformin 500mg (1+0+1)", "Amlodipine 5mg (0+0+1)"],
      recent_tests: [
        {
          name: "Liver Function Tests (LFT)",
          value: "Total Bilirubin: 4.8 mg/dL, SGPT (ALT): 840 U/L, SGOT: 620 U/L",
          date: "2026-11-12",
          source_doc_id: "doc-lft-001",
        },
      ],
      sources: [
        {
          type: "document",
          id: "doc-lft-001",
          title: "Liver Function Profile - Square Hospital",
          date: "2026-11-12",
        },
      ],
    },
    model: "gemini-2.5-flash",
    sources: [
      {
        type: "document",
        id: "doc-lft-001",
        title: "LFT Report - Square Hospital",
      },
    ],
    created_at: "2026-11-14T12:45:00Z",
    updated_at: "2026-11-14T12:46:00Z",
  },

  "case-grn-004": {
    case_id: "case-grn-004",
    status: "ready",
    brief_text:
      "31-year-old female presenting with 2 days of mild low-grade fever, rhinorrhea, nasal congestion, and dry cough. No shortness of breath, chest pain, or wheeze.",
    brief_json: {
      summary:
        "31-year-old female with uncomplicated viral upper respiratory tract infection. Low-grade fever, clear nasal discharge, mild throat irritation, and sneezing for 48 hours. Lungs clear, vital signs stable.",
      key_history: [
        "Occasional seasonal allergic rhinitis in autumn/winter.",
        "No history of asthma or cardiac disease.",
      ],
      red_flags: [],
      allergies: ["No known drug allergies (NKDA)"],
      current_medicines: ["None"],
      recent_tests: [],
      sources: [],
    },
    model: "gemini-2.5-flash",
    sources: [],
    created_at: "2026-11-14T12:00:00Z",
    updated_at: "2026-11-14T12:01:00Z",
  },

  "case-grn-005": {
    case_id: "case-grn-005",
    status: "ready",
    brief_text:
      "42-year-old male with an itchy, annular ring-shaped rash on the trunk and upper thighs lasting 2 weeks. Mild scaling and raised erythematous border.",
    brief_json: {
      summary:
        "42-year-old male presenting with dermatophyte infection (Tinea corporis) localized to the abdomen and groins. Intense pruritus exacerbated by heat and sweating. No systemic symptoms.",
      key_history: [
        "Works in active outdoor environment with frequent perspiration.",
        "Previously used OTC steroid cream with temporary relief and worsening upon cessation.",
      ],
      red_flags: [],
      allergies: ["No known allergies"],
      current_medicines: ["None"],
      recent_tests: [],
      sources: [],
    },
    model: "gemini-2.5-flash",
    sources: [],
    created_at: "2026-11-14T11:15:00Z",
    updated_at: "2026-11-14T11:16:00Z",
  },

  "case-grn-006": {
    case_id: "case-grn-006",
    status: "ready",
    brief_text:
      "19-year-old male presenting with paroxysms of sneezing, watery eyes, and clear nasal discharge triggered by house dust and cool air. No fever or purulent discharge.",
    brief_json: {
      summary:
        "19-year-old student with classic allergic rhinitis flare-up. Watery rhinorrhea, itchy conjunctiva, and nasal obstruction. Afebrile, no signs of lower respiratory involvement.",
      key_history: [
        "Family history of atopy (mother has bronchial asthma).",
        "Known dust and pollens sensitivity.",
      ],
      red_flags: [],
      allergies: ["Dust, pollens, shrimp"],
      current_medicines: ["Cetirizine 10mg PRN"],
      recent_tests: [],
      sources: [],
    },
    model: "gemini-2.5-flash",
    sources: [],
    created_at: "2026-11-14T10:30:00Z",
    updated_at: "2026-11-14T10:31:00Z",
  },
};
