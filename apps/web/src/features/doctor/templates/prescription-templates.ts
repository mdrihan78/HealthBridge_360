import type { PrescriptionItem } from "../types";

export interface PrescriptionTemplate {
  id: string;
  name: {
    en: string;
    bn: string;
  };
  category: "fever" | "respiratory" | "gastro" | "chronic" | "general";
  description: {
    en: string;
    bn: string;
  };
  drugs: PrescriptionItem[];
  suggestedTests: string[];
  clinicalNotes: {
    en: string;
    bn: string;
  };
}

export const PRESCRIPTION_TEMPLATES: PrescriptionTemplate[] = [
  {
    id: "viral-fever-flu",
    name: {
      en: "Acute Viral Fever / Flu",
      bn: "তীব্র ভাইরাল জ্বর ও ফ্লু",
    },
    category: "fever",
    description: {
      en: "Paracetamol, Antihistamine, Vitamin C, Hydration advice",
      bn: "প্যারাসিটামল, অ্যান্টিহিস্টামিন, ভিটামিন সি এবং তরল গ্রহণের পরামর্শ",
    },
    drugs: [
      {
        drug: "Tab. Paracetamol 500mg (Napa / Ace)",
        dose: "1 tablet",
        frequency: "1+1+1",
        duration: "3-5 days",
        instructions: "খাবার পর ভরা পেটে, জ্বর বা গা ব্যথা থাকলে খাবেন",
      },
      {
        drug: "Tab. Fexofenadine 120mg (Fexo / Telfast)",
        dose: "1 tablet",
        frequency: "0+0+1",
        duration: "5 days",
        instructions: "রাতে ঘুমানোর আগে খাবেন",
      },
      {
        drug: "Tab. Vitamin C 250mg (Ceevit)",
        dose: "1 chewable tablet",
        frequency: "1+0+1",
        duration: "7 days",
        instructions: "চিবিয়ে খাবেন",
      },
    ],
    suggestedTests: ["CBC with ESR", "Dengue NS1 Antigen (if fever > 48h)"],
    clinicalNotes: {
      en: "Complete bed rest. Drink plenty of safe fluids (minimum 2.5-3 liters/day), coconut water, and soups. Tepid sponging for high fever. Report immediately if persistent vomiting, severe belly pain, or bleeding occurs.",
      bn: "পর্যাপ্ত বিশ্রাম নিন। প্রতিদিন প্রচুর পরিমাণে নিরাপদ তরল (ডাবের পানি, স্যুপ, স্যালাইন) পান করুন (কমপক্ষে ২.৫-৩ লিটার)। অতিরিক্ত জ্বরে শরীর মুছে দিন। পেটে তীব্র ব্যথা, অনবরত বমি বা রক্তক্ষরণ দেখা দিলে অবিলম্বে জরুরি বিভাগে যোগাযোগ করুন।",
    },
  },
  {
    id: "urti-cough-cold",
    name: {
      en: "Upper Respiratory Tract Infection (URTI)",
      bn: "সর্দি, কাশি ও গলায় সংক্রমণ",
    },
    category: "respiratory",
    description: {
      en: "Antihistamine, Cough syrup, Gargle, Warm fluids",
      bn: "কাশি উপশমকারী, অ্যান্টিহিস্টামিন, গার্গল ও গরম পানির ভাপ",
    },
    drugs: [
      {
        drug: "Syr. Dextromethorphan + Guaifenesin (Tusca / Adrylex)",
        dose: "2 teaspoonfuls",
        frequency: "1+1+1",
        duration: "5-7 days",
        instructions: "খাবার পর খাবেন",
      },
      {
        drug: "Tab. Montelukast 10mg (Monas / Montene)",
        dose: "1 tablet",
        frequency: "0+0+1",
        duration: "14 days",
        instructions: "রাতে খাবারের পর",
      },
      {
        drug: "Povidone Iodine 1% Gargle (Povisept)",
        dose: "10 ml in half cup lukewarm water",
        frequency: "1+1+1",
        duration: "5 days",
        instructions: "দিনে ৩ বার কুসুম গরম পানিতে গার্গল করবেন",
      },
      {
        drug: "Tab. Paracetamol 500mg",
        dose: "1 tablet",
        frequency: "1+0+1",
        duration: "3 days",
        instructions: "গলাব্যথা বা মাথা ব্যথায় খাবার পর",
      },
    ],
    suggestedTests: ["Chest X-Ray P/A view (if cough > 2 weeks)", "CBC"],
    clinicalNotes: {
      en: "Inhale warm steam twice daily. Avoid chilled foods, dust, and smoking. Return if shortness of breath or persistent chest tightness develops.",
      bn: "দিনে দুবার কুসুম গরম পানির ভাপ নিন। ঠান্ডা পানি, ধুলাবালি ও ধূমপান পরিহার করুন। শ্বাসকষ্ট বা বুকে অতিরিক্ত চাপ অনুভূত হলে অবিলম্বে দেখান।",
    },
  },
  {
    id: "dyspepsia-gastritis",
    name: {
      en: "Acid Peptic Disease / Gastritis",
      bn: "গ্যাস্ট্রিক, এসিডিটি ও বুকজ্বালা",
    },
    category: "gastro",
    description: {
      en: "PPI (Esomeprazole), Antacid, Prokinetic, Dietary rules",
      bn: "ইসোমিপ্রাজল, অ্যান্টাসিড সিরাপ এবং সঠিক খাদ্যাভ্যাসের পরামর্শ",
    },
    drugs: [
      {
        drug: "Cap. Esomeprazole 20mg (Nexum / Maxpro)",
        dose: "1 capsule",
        frequency: "1+0+1",
        duration: "14 days",
        instructions: "খাবারের ৩০ মিনিট পূর্বে ভরা পেটে নয়",
      },
      {
        drug: "Susp. Aluminium Hydroxide + Magnesium (Noveltis / Entacyd)",
        dose: "2 teaspoonfuls",
        frequency: "1+1+1",
        duration: "7 days",
        instructions: "খাবারের ১ ঘণ্টা পর এবং রাতে শোবার আগে",
      },
      {
        drug: "Tab. Domperidone 10mg (Omidon / Motigut)",
        dose: "1 tablet",
        frequency: "1+1+1",
        duration: "7 days",
        instructions: "খাবারের ১৫ মিনিট পূর্বে বমি বমি ভাব থাকলে",
      },
    ],
    suggestedTests: ["Ultrasonography of Whole Abdomen", "Serum Lipase & Amylase (if severe upper pain)"],
    clinicalNotes: {
      en: "Eat smaller meals at regular times. Avoid deep-fried, excessively oily, and spicy foods. Do not lie down immediately after dinner (wait at least 2 hours). Avoid NSAID painkillers on an empty stomach.",
      bn: "নির্দিষ্ট সময়ে পরিমিত খাবার খান। অতিরিক্ত তেল, মসলাযুক্ত ও ভাজাপোড়া খাবার পরিহার করুন। রাতের খাবারের পরপরই শুয়ে পড়বেন না (কমপক্ষে ২ ঘণ্টা পর ঘুমান)। খালি পেটে কোনো ব্যথানাশক ওষুধ খাবেন না।",
    },
  },
  {
    id: "acute-gastroenteritis-diarrhea",
    name: {
      en: "Acute Gastroenteritis / Diarrhea",
      bn: "ডায়রিয়া ও পেটের তীব্র ইনফেকশন",
    },
    category: "gastro",
    description: {
      en: "ORS, Zinc, Probiotics, Ciprofloxacin/Azithromycin if indicated",
      bn: "খাবার স্যালাইন, জিংক, পর্যাপ্ত পানীয় ও সতর্ক পর্যবেক্ষণ",
    },
    drugs: [
      {
        drug: "Oral Rehydration Salts (ORS saline)",
        dose: "1 packet in 500ml clean water",
        frequency: "After each loose stool",
        duration: "Until diarrhea stops",
        instructions: "প্রতিবার পাতলা পায়খানার পর ১ গ্লাস করে গুলিয়ে পান করবেন",
      },
      {
        drug: "Tab. Zinc Sulfate 20mg (Baby Zinc / Zif)",
        dose: "1 tablet",
        frequency: "1+0+0",
        duration: "10 days",
        instructions: "পানিতে গুলিয়ে বা খাবার পর খাবেন",
      },
      {
        drug: "Cap. Probiotic (Lacidofil / Bifilac)",
        dose: "1 capsule",
        frequency: "1+0+1",
        duration: "5 days",
        instructions: "খাবারের পর খাবেন",
      },
    ],
    suggestedTests: ["Stool Routine & Microscopic Examination (R/M/E)", "Serum Electrolytes"],
    clinicalNotes: {
      en: "Maintain strict hand hygiene. Drink only boiled or filtered water. Danger signs: Extreme thirst, sunken eyes, lethargy, blood in stool, or inability to retain fluids — seek emergency admission immediately.",
      bn: "সাবান দিয়ে হাত ধোয়ার অভ্যাস বজায় রাখুন। শুধুমাত্র ফুটানো বা নিরাপদ পানি পান করুন। বিপদের লক্ষণ: অতিরিক্ত তৃষ্ণা, চোখ বসে যাওয়া, প্রস্রাব কমে যাওয়া, মলে রক্ত আসা বা পানি খেতে না পারলে দ্রুত হাসপাতালে ভর্তি হোন।",
    },
  },
  {
    id: "hypertension-maintenance",
    name: {
      en: "Essential Hypertension Maintenance",
      bn: "উচ্চ রক্তচাপ নিয়মিত নিয়ন্ত্রণ ও ফলোআপ",
    },
    category: "chronic",
    description: {
      en: "Amlodipine / Telmisartan, Salt restriction, BP log",
      bn: "অ্যামলোডিপিন/টেলমিসারটান, কাঁচা লবণ বর্জন ও নিয়মিত প্রেশার রেকর্ড",
    },
    drugs: [
      {
        drug: "Tab. Amlodipine 5mg (Amdocal / Camlosart)",
        dose: "1 tablet",
        frequency: "1+0+0",
        duration: "30 days",
        instructions: "প্রতিদিন সকালে নির্দিষ্ট সময়ে খাবেন",
      },
      {
        drug: "Tab. Telmisartan 40mg (Telmi / Angilock)",
        dose: "1 tablet",
        frequency: "0+0+1",
        duration: "30 days",
        instructions: "রাতে খাবারের পর",
      },
    ],
    suggestedTests: ["Serum Creatinine", "Lipid Profile (Fasting)", "Serum Electrolytes", "ECG"],
    clinicalNotes: {
      en: "Never skip medication without consulting your doctor. Strictly avoid added table salt. Perform 30 minutes of brisk walking 5 days a week. Record blood pressure reading weekly in your HealthBridge 360 app.",
      bn: "ডাক্তারের পরামর্শ ছাড়া হঠাৎ ওষুধ বন্ধ করবেন না। খাবারে কাঁচা লবণ সম্পূর্ণ বর্জন করুন। সপ্তাহে অন্তত ৫ দিন ৩০ মিনিট করে হাঁটুন। প্রতি সপ্তাহে ব্লাড প্রেশার মেপে হেলথব্রিজ অ্যাপে রেকর্ড রাখুন।",
    },
  },
  {
    id: "type2-diabetes-routine",
    name: {
      en: "Type 2 Diabetes Routine Control",
      bn: "টাইপ ২ ডায়াবেটিস নিয়মিত নিয়ন্ত্রণ",
    },
    category: "chronic",
    description: {
      en: "Metformin, Diet control, Foot care, Glucose monitoring",
      bn: "মেটফরমিন, সুষম খাদ্য, পায়ের যত্ন এবং নিয়মিত সুগার পরীক্ষা",
    },
    drugs: [
      {
        drug: "Tab. Metformin 500mg Extended Release (Comet XR / Glucnor)",
        dose: "1 tablet",
        frequency: "1+0+1",
        duration: "30 days",
        instructions: "প্রধান খাবারের ঠিক পরপরই ভরা পেটে খাবেন",
      },
      {
        drug: "Tab. Multivitamin & Minerals (B-50 Forte)",
        dose: "1 tablet",
        frequency: "1+0+0",
        duration: "30 days",
        instructions: "দুপুরে খাবারের পর",
      },
    ],
    suggestedTests: ["HbA1c", "Fasting Blood Glucose (FBG)", "2-Hours Post-Prandial Glucose (2hPP)", "Urine for Microalbumin"],
    clinicalNotes: {
      en: "Adhere to diabetic diet chart (low glycemic index carbohydrates, high fiber vegetables). Avoid sweets, soft drinks, and refined sugar. Inspect feet daily for cuts or sores. Follow up in 1 month with test reports.",
      bn: "ডায়াবেটিস ডায়েট চার্ট কঠোরভাবে মেনে চলুন। মিষ্টি, কোমল পানীয় ও চিনিযুক্ত খাবার পরিহার করুন। প্রতিদিন পায়ের তলায় কোনো ক্ষত বা ঘা আছে কিনা পরীক্ষা করুন। ১ মাস পর রক্তের রিপোর্ট নিয়ে ফলোআপে আসুন।",
    },
  },
];
