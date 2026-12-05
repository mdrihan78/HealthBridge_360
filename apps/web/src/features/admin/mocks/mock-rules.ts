import type { RedFlagRule } from "../types";

export const MOCK_RED_FLAG_RULES: RedFlagRule[] = [
  {
    id: "rf_acute_appendicitis",
    level: "red",
    when: {
      all: [
        { symptom: "lower_right_abdominal_pain", severity_gte: 7 },
        { symptom: "high_fever" },
      ],
    },
    message: {
      en: "Possible acute appendicitis. Severe localized lower right abdominal pain with fever requires immediate emergency hospital evaluation.",
      bn: "তীব্র অ্যাপেন্ডিসাইটিসের আশঙ্কা। তলপেটের ডানপাশের তীব্র ব্যথার সাথে জ্বর থাকলে জরুরি বিভাগে অস্ত্রোপচার বিশেষজ্ঞের পরামর্শ নিন।",
    },
    reason: {
      en: "Severe right lower quadrant abdominal pain combined with fever strongly suggests acute appendiceal inflammation with high risk of perforation.",
      bn: "তলপেটের ডানপাশে তীব্র ব্যথার সাথে জ্বর অ্যাপেন্ডিক্স ফেটে যাওয়ার মতো জীবনঘাতী জটিলতার উচ্চ ঝুঁকি নির্দেশ করে।",
    },
    clinician_review: true,
  },
  {
    id: "rf_cardiac_emergency",
    level: "red",
    when: {
      at_least: {
        n: 2,
        of: [
          { symptom: "chest_pain", severity_gte: 7 },
          { symptom: "sweating" },
          { symptom: "breathlessness" },
          { symptom: "fast_heart_rate" },
        ],
      },
    },
    message: {
      en: "Possible acute coronary emergency or heart attack. Severe chest pain with sweating, shortness of breath, or fast heartbeat requires immediate emergency care.",
      bn: "হার্ট অ্যাটাক বা গুরুতর হৃদরোগের আশঙ্কা। বুকে তীব্র ব্যথার সাথে অতিরিক্ত ঘাম, শ্বাসকষ্ট বা বুক ধড়ফড় করলে অবিলম্বে জরুরি বিভাগে যান।",
    },
    reason: {
      en: "Severe chest pain combined with autonomic symptoms such as diaphoresis or dyspnea is a hallmark of acute myocardial infarction.",
      bn: "বুকে তীব্র ব্যথার সাথে অতিরিক্ত ঘাম এবং শ্বাসকষ্ট মায়োকার্ডিয়াল ইনফার্কশন বা হার্ট অ্যাটাকের ক্লাসিক্যাল লক্ষণ।",
    },
    clinician_review: true,
  },
  {
    id: "rf_acute_breathlessness",
    level: "red",
    when: {
      all: [{ symptom: "breathlessness", severity_gte: 7 }],
    },
    message: {
      en: "Severe breathing difficulty is a life-threatening emergency. Go to the nearest emergency department immediately.",
      bn: "তীব্র শ্বাসকষ্ট একটি জীবনঘাতী জরুরি অবস্থা। অনতিবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।",
    },
    reason: {
      en: "Severe shortness of breath indicates potential acute respiratory failure, pulmonary edema, severe bronchospasm, or pulmonary embolism.",
      bn: "তীব্র শ্বাসকষ্ট শরীরের অক্সিজেন কমে যাওয়া, ফুসফুসে পানি জমা বা তীব্র হাঁপানির মারাত্মক লক্ষণ হতে পারে।",
    },
    clinician_review: true,
  },
  {
    id: "rf_dengue_warning_signs",
    level: "red",
    when: {
      all: [
        { symptom: "high_fever" },
        { symptom: "severe_vomiting" },
        { symptom: "abdominal_pain", severity_gte: 6 },
      ],
    },
    message: {
      en: "Dengue with warning signs (plasma leakage / severe abdominal pain / persistent vomiting). Hospital admission required immediately.",
      bn: "ডেঙ্গুর মারাত্মক সতর্কবার্তা (প্লাজমা লিকেজ/অবিরাম বমি/তীব্র পেটে ব্যথা)। অবিলম্বে হাসপাতালে ভর্তি প্রয়োজন।",
    },
    reason: {
      en: "Persistent vomiting and severe abdominal pain during acute dengue episode signal progression to Dengue Shock Syndrome (DSS).",
      bn: "ডেঙ্গু জ্বরে অবিরাম বমি ও পেটে ব্যথা প্লাটিলেট হ্রাস ও হেমোরেজিক শকের আশঙ্কাজনক পূর্বাভাস।",
    },
    clinician_review: true,
  },
  {
    id: "rf_cholera_severe_dehydration",
    level: "red",
    when: {
      all: [
        { symptom: "watery_diarrhea", severity_gte: 8 },
        { symptom: "extreme_thirst" },
      ],
    },
    message: {
      en: "Profuse acute watery diarrhea with extreme dehydration. High risk of hypovolemic shock. Drink ORS immediately and visit emergency ward.",
      bn: "মারাত্মক পানিশূন্যতাসহ চাল ধোয়া পানির মতো পাতলা পায়খানা। অবিলম্বে ওআরএস ও আইভি স্যালাইনের জন্য নিকটস্থ স্বাস্থ্যকেন্দ্রে যান।",
    },
    reason: {
      en: "Rapid dehydration from massive secretory diarrhea can cause fatal circulatory collapse within hours if uncorrected.",
      bn: "তীব্র পানিশূন্যতা ও ইলেক্ট্রোলাইট ক্ষয়জনিত কারণে কয়েক ঘণ্টার মধ্যে রোগী মারাত্মক শকে চলে যেতে পারে।",
    },
    clinician_review: true,
  },
  {
    id: "yf_persistent_high_fever",
    level: "yellow",
    when: {
      all: [{ symptom: "high_fever", duration_hours_gte: 72 }],
    },
    message: {
      en: "High fever continuing for more than 3 days. Consult a registered physician for laboratory tests (CBC, NS1/Widal).",
      bn: "টানা ৩ দিনের বেশি উচ্চমাত্রার জ্বর। চিকিৎসকের পরামর্শ নিয়ে সিবিসি ও ডেঙ্গু/টাইফয়েড পরীক্ষা করান।",
    },
    reason: {
      en: "Fever persisting over 72 hours requires clinical workup to rule out enteric fever, dengue, or secondary bacterial infection.",
      bn: "৩ দিনের বেশি দীর্ঘস্থায়ী জ্বরে সুনির্দিষ্ট কারণ নির্ণয়ে রক্ত পরীক্ষা ও চিকিৎসকের মূল্যায়ন আবশ্যক।",
    },
    clinician_review: true,
  },
  {
    id: "yf_moderate_asthma_flare",
    level: "yellow",
    when: {
      all: [
        { symptom: "wheezing" },
        { symptom: "cough" },
      ],
    },
    message: {
      en: "Noticeable wheezing and persistent cough. Use prescribed bronchodilator inhaler and consult doctor within 24 hours.",
      bn: "বুকে সাঁই সাঁই শব্দ এবং কাশি। ইনহেলার ব্যবহার করুন এবং ২৪ ঘণ্টার মধ্যে ডাক্তারের পরামর্শ নিন।",
    },
    reason: {
      en: "Bronchospasm without severe hypoxia warrants prompt step-up therapy before deterioration.",
      bn: "হালকা থেকে মাঝারি শ্বাসকষ্টের অবনতি রোধে দ্রুত চিকিৎসা গ্রহণ সমীচীন।",
    },
    clinician_review: true,
  },
];
