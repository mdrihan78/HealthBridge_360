import type {
  AnswerItem,
  CaseSubmissionRequest,
  CaseSubmissionResponse,
  FollowupResponse,
  PatientCaseView,
  PublishedTreeRecord,
} from "../types";
import { MOCK_QUESTION_TREE_V1 } from "./mock-tree";
import { deriveSymptomData } from "../engine/tree-walker";

export const MOCK_PUBLISHED_TREE_RECORD: PublishedTreeRecord = {
  id: "mock-tree-v1-uuid",
  version: 1,
  name: "National Clinical Protocol v1 (Bangladesh)",
  status: "published",
  tree: MOCK_QUESTION_TREE_V1,
  published_at: "2026-11-01T00:00:00Z",
};

export const MOCK_SYMPTOMS_CATALOG: Record<
  string,
  { name_en: string; name_bn: string; body_area: string; is_sensitive: boolean }
> = {
  abdominal_pain: {
    name_en: "Abdominal / Belly pain",
    name_bn: "পেটে ব্যথা",
    body_area: "abdomen",
    is_sensitive: false,
  },
  lower_right_abdominal_pain: {
    name_en: "Lower right abdominal pain",
    name_bn: "পেটের নিচের ডান দিকে ব্যথা",
    body_area: "abdomen",
    is_sensitive: false,
  },
  upper_abdominal_pain: {
    name_en: "Upper abdominal pain",
    name_bn: "পেটের উপরের অংশে ব্যথা",
    body_area: "abdomen",
    is_sensitive: false,
  },
  stomach_pain: {
    name_en: "Stomach pain",
    name_bn: "পাকস্থলীতে ব্যথা",
    body_area: "abdomen",
    is_sensitive: false,
  },
  cramping: {
    name_en: "Abdominal cramping",
    name_bn: "পেট মোচড়ানো",
    body_area: "abdomen",
    is_sensitive: false,
  },
  vomiting: {
    name_en: "Vomiting",
    name_bn: "বমি",
    body_area: "digestive",
    is_sensitive: false,
  },
  nausea: {
    name_en: "Nausea",
    name_bn: "বমি ভাব",
    body_area: "digestive",
    is_sensitive: false,
  },
  diarrhoea: {
    name_en: "Watery loose stool / Diarrhoea",
    name_bn: "পাতলা পায়খানা বা ডায়রিয়া",
    body_area: "digestive",
    is_sensitive: false,
  },
  abdominal_distension: {
    name_en: "Abdominal bloating / distension",
    name_bn: "পেট ফোলা বা গ্যাস",
    body_area: "abdomen",
    is_sensitive: false,
  },
  loss_of_appetite: {
    name_en: "Loss of appetite",
    name_bn: "খাবারের রুচি কমে যাওয়া",
    body_area: "digestive",
    is_sensitive: false,
  },
  constipation: {
    name_en: "Constipation",
    name_bn: "কোষ্ঠকাঠিন্য",
    body_area: "digestive",
    is_sensitive: false,
  },
  yellowish_skin: {
    name_en: "Yellowish skin or eyes",
    name_bn: "ত্বক বা চোখ হলুদ হওয়া",
    body_area: "general",
    is_sensitive: false,
  },
  dark_urine: {
    name_en: "Dark yellow urine",
    name_bn: "গাঢ় হলুদ প্রস্রাব",
    body_area: "urinary",
    is_sensitive: false,
  },
  high_fever: {
    name_en: "High fever",
    name_bn: "তীব্র জ্বর",
    body_area: "general",
    is_sensitive: false,
  },
  mild_fever: {
    name_en: "Mild fever",
    name_bn: "হালকা জ্বর",
    body_area: "general",
    is_sensitive: false,
  },
  chills: {
    name_en: "Chills or shivering",
    name_bn: "শীতভাব বা কাঁপুনি",
    body_area: "general",
    is_sensitive: false,
  },
  pain_behind_the_eyes: {
    name_en: "Pain behind the eyes",
    name_bn: "চোখের পেছনে ব্যথা",
    body_area: "head",
    is_sensitive: false,
  },
  skin_rash: {
    name_en: "Skin rash",
    name_bn: "ত্বকে ফুসকুড়ি বা র‍্যাশ",
    body_area: "skin",
    is_sensitive: false,
  },
  itching: {
    name_en: "Itching",
    name_bn: "চুলকানি",
    body_area: "skin",
    is_sensitive: false,
  },
  joint_pain: {
    name_en: "Joint pain",
    name_bn: "হাড়ের জোড়ায় ব্যথা",
    body_area: "musculoskeletal",
    is_sensitive: false,
  },
  back_pain: {
    name_en: "Back pain",
    name_bn: "পিঠে বা কোমরে ব্যথা",
    body_area: "musculoskeletal",
    is_sensitive: false,
  },
  chest_pain: {
    name_en: "Chest pain",
    name_bn: "বুকে ব্যথা",
    body_area: "chest",
    is_sensitive: false,
  },
  breathlessness: {
    name_en: "Shortness of breath",
    name_bn: "শ্বাসকষ্ট বা হাঁপ ধরা",
    body_area: "chest",
    is_sensitive: false,
  },
  cough: {
    name_en: "Cough",
    name_bn: "কাশি",
    body_area: "chest",
    is_sensitive: false,
  },
  phlegm: {
    name_en: "Phlegm / Sputum",
    name_bn: "কফ",
    body_area: "chest",
    is_sensitive: false,
  },
  sweating: {
    name_en: "Excessive sweating",
    name_bn: "প্রচুর ঘাম",
    body_area: "general",
    is_sensitive: false,
  },
  fast_heart_rate: {
    name_en: "Rapid heart palpitations",
    name_bn: "দ্রুত হৃদস্পন্দন বা বুক ধড়ফড়",
    body_area: "chest",
    is_sensitive: false,
  },
  burning_micturition: {
    name_en: "Burning during urination",
    name_bn: "প্রস্রাবে জ্বালাপোড়া",
    body_area: "urinary",
    is_sensitive: true,
  },
  headache: {
    name_en: "Headache",
    name_bn: "মাথাব্যথা",
    body_area: "head",
    is_sensitive: false,
  },
  fatigue: {
    name_en: "Fatigue or exhaustion",
    name_bn: "চরম ক্লান্তি বা দুর্বলতা",
    body_area: "general",
    is_sensitive: false,
  },
  dizziness: {
    name_en: "Dizziness or lightheadedness",
    name_bn: "মাথা ঘোরা",
    body_area: "head",
    is_sensitive: false,
  },
  muscle_weakness: {
    name_en: "Muscle weakness",
    name_bn: "পেশির দুর্বলতা",
    body_area: "musculoskeletal",
    is_sensitive: false,
  },
  weakness_of_one_body_side: {
    name_en: "Weakness on one side of the body",
    name_bn: "শরীরের একপাশে অবশ ভাব",
    body_area: "neurological",
    is_sensitive: false,
  },
  stomach_bleeding: {
    name_en: "Stomach bleeding / Vomiting blood",
    name_bn: "রক্তবমি বা রক্তক্ষরণ",
    body_area: "digestive",
    is_sensitive: true,
  },
  bloody_stool: {
    name_en: "Blood in stool",
    name_bn: "পায়খানার সাথে রক্ত",
    body_area: "digestive",
    is_sensitive: true,
  },
};

const ADAPTIVE_FOLLOWUP_POOL = [
  {
    tag: "nausea",
    text: {
      en: "Have you felt any nausea or vomiting sensation today?",
      bn: "আপনার কি আজকে কোনো বমি ভাব বা অস্থিরতা লেগেছে?",
    },
  },
  {
    tag: "chills",
    text: {
      en: "Have you experienced shivering or cold chills with goosebumps?",
      bn: "আপনার কি শরীর কাঁপুনি বা তীব্র শীত শীত ভাব লেগেছে?",
    },
  },
  {
    tag: "dizziness",
    text: {
      en: "Have you felt faint, dizzy, or unsteady on your feet?",
      bn: "হাঁটতে গিয়ে কি মাথা ঘোরা বা দুর্বল অনুভূতি হয়েছে?",
    },
  },
  {
    tag: "loss_of_appetite",
    text: {
      en: "Have you lost your desire to eat food normally?",
      bn: "আপনার কি স্বাভাবিক খাবার খাওয়ার ইচ্ছা বা ক্ষুধা কমে গেছে?",
    },
  },
];

export async function getMockFollowupQuestion(
  answers: AnswerItem[],
  askedTags: string[]
): Promise<FollowupResponse> {
  // CONTRACT §8: max 4 followups
  if (askedTags.length >= 4) {
    return { question: null };
  }

  const derived = deriveSymptomData(MOCK_QUESTION_TREE_V1, answers);
  const alreadyKnown = new Set([
    ...derived.symptoms,
    ...derived.absent,
    ...askedTags,
  ]);

  const candidate = ADAPTIVE_FOLLOWUP_POOL.find((item) => !alreadyKnown.has(item.tag));
  if (!candidate) {
    return { question: null };
  }

  return { question: candidate };
}

export async function mockSubmitCase(
  payload: CaseSubmissionRequest
): Promise<CaseSubmissionResponse> {
  const derived = deriveSymptomData(MOCK_QUESTION_TREE_V1, payload.answers);
  const hasEmergency =
    derived.symptoms.includes("stomach_bleeding") ||
    derived.symptoms.includes("bloody_stool") ||
    derived.symptoms.includes("weakness_of_one_body_side") ||
    (derived.symptoms.includes("chest_pain") &&
      (derived.symptom_context["chest_pain"]?.severity ?? 0) >= 7);

  const isYellow =
    !hasEmergency &&
    (derived.symptoms.includes("high_fever") ||
      derived.symptoms.includes("lower_right_abdominal_pain") ||
      (derived.symptom_context["abdominal_pain"]?.severity ?? 0) >= 6 ||
      derived.symptoms.length < 2);

  let urgency: "green" | "yellow" | "red" = "green";
  if (hasEmergency) {
    urgency = "red";
  } else if (isYellow) {
    urgency = "yellow";
  }

  const generatedCaseId = `case-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const messageByUrgency = {
    red: {
      title: {
        en: "Urgent Medical Attention Required",
        bn: "অবিলম্বে জরুরি চিকিৎসার মনোযোগ প্রয়োজন",
      },
      next_steps: [
        {
          en: "Go to the nearest hospital emergency department immediately.",
          bn: "অবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।",
        },
        {
          en: "Call Bangladesh National Emergency Service at 999 if transport is needed.",
          bn: "প্রয়োজনে জাতীয় জরুরি সেবা ৯৯৯ এ কল করুন।",
        },
        {
          en: "Your allocated doctor has been alerted with top priority.",
          bn: "আপনার দায়িত্বপ্রাপ্ত ডাক্তারকে সর্বোচ্চ অগ্রাধিকার দিয়ে জানানো হয়েছে।",
        },
      ],
    },
    yellow: {
      title: {
        en: "Medical Evaluation Needed Today",
        bn: "আজকেই চিকিৎসকের পরামর্শ প্রয়োজন",
      },
      next_steps: [
        {
          en: "Consult your doctor or visit the nearest healthcare chamber today.",
          bn: "আজকের মধ্যেই আপনার ডাক্তারের সাথে যোগাযোগ করুন বা নিকটস্থ ক্লিনিকে যান।",
        },
        {
          en: "Monitor for severe warning signs such as worsening pain or breathlessness.",
          bn: "ব্যথা বৃদ্ধি বা তীব্র শ্বাসকষ্টের মতো বিপজ্জনক লক্ষণগুলোর প্রতি খেয়াল রাখুন।",
        },
        {
          en: "Stay rested and drink adequate clean fluids.",
          bn: "পর্যাপ্ত বিশ্রাম নিন এবং নিরাপদ তরল বা পানি পান করুন।",
        },
      ],
    },
    green: {
      title: {
        en: "Mild Symptoms — Monitor and Rest",
        bn: "লক্ষণগুলো সহনশীল — বিশ্রাম নিন ও লক্ষ্য রাখুন",
      },
      next_steps: [
        {
          en: "Rest well, drink clean water or oral rehydration saline if indicated.",
          bn: "ভালোভাবে বিশ্রাম নিন, পর্যাপ্ত পানি বা প্রয়োজন হলে ওরস্যালাইন পান করুন।",
        },
        {
          en: "Your allocated doctor has received your responses for record review.",
          bn: "আপনার উত্তরের অনুলিপি আপনার নির্বাচিত ডাক্তারের নিকট পর্যালোচনার জন্য পৌঁছেছে।",
        },
        {
          en: "If symptoms worsen, new problems appear, or high fever develops, see a doctor promptly.",
          bn: "লক্ষণ তীব্র হলে বা নতুন কোনো সমস্যা দেখা দিলে দ্রুত ডাক্তারের পরামর্শ নিন।",
        },
      ],
    },
  }[urgency];

  if (typeof window !== "undefined") {
    try {
      const mockResultRecord: PatientCaseView = {
        id: generatedCaseId,
        patient_id: "mock-patient-id",
        doctor_id: payload.doctor_id,
        tree_version_id: payload.tree_version_id,
        answers: payload.answers,
        symptoms: derived.symptoms,
        symptom_context: derived.symptom_context,
        urgency,
        status: "new",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        doctor: {
          id: payload.doctor_id,
          full_name: "Dr. Rafiqul Islam, MBBS, FCPS",
          specialty: "Internal Medicine",
          hospital: "Dhaka Medical College Hospital",
        },
      };
      sessionStorage.setItem(
        `mock_case_${generatedCaseId}`,
        JSON.stringify(mockResultRecord)
      );
    } catch {
      // storage unavailable
    }
  }

  return {
    case_id: generatedCaseId,
    urgency,
    patient_message: messageByUrgency,
  };
}

export async function getMockCaseResult(
  caseId: string
): Promise<PatientCaseView | null> {
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem(`mock_case_${caseId}`);
      if (stored) {
        return JSON.parse(stored) as PatientCaseView;
      }
    } catch {
      // fallback
    }
  }

  return {
    id: caseId,
    patient_id: "mock-patient-id",
    doctor_id: "mock-doctor-uuid",
    tree_version_id: "mock-tree-v1-uuid",
    answers: [
      { node_id: "q_safety_screening", option_ids: ["opt_safety_none"] },
      { node_id: "q_main_complaint", option_ids: ["opt_main_belly"] },
      { node_id: "q_belly_sev", value: 6 },
      { node_id: "q_belly_location", option_ids: ["opt_belly_loc_lower_right"] },
      { node_id: "q_belly_dur", option_ids: ["opt_bdur_24h"] },
      { node_id: "q_belly_digestive", option_ids: ["opt_bdig_vomit"] },
    ],
    symptoms: ["abdominal_pain", "lower_right_abdominal_pain", "vomiting", "nausea"],
    symptom_context: {
      abdominal_pain: { severity: 6, duration_hours: 16 },
    },
    urgency: "yellow",
    status: "new",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    doctor: {
      id: "mock-doctor-uuid",
      full_name: "Dr. Rafiqul Islam, MBBS, FCPS",
      specialty: "Internal Medicine",
      hospital: "Dhaka Medical College Hospital",
    },
  };
}
