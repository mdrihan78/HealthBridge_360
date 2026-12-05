import type { QuestionTree } from "../types";

export const MOCK_QUESTION_TREE_V1: QuestionTree = {
  schema: 1,
  start: "q_safety_screening",
  nodes: {
    q_safety_screening: {
      type: "single_choice",
      safety: true,
      text: {
        en: "Are you currently experiencing severe emergency signs: crushing chest pain, inability to breathe, sudden facial droop, or heavy bleeding?",
        bn: "আপনার কি এখনই কোনো জরুরি লক্ষণ আছে: তীব্র বুকে চাপ, মারাত্মক শ্বাসকষ্ট, হঠাৎ মুখ বেকে যাওয়া, বা প্রচুর রক্তপাত?",
      },
      help: {
        en: "If this is a life-threatening medical emergency, seek hospital emergency care or call 999 immediately.",
        bn: "এটি যদি জীবনঘাতী জরুরি অবস্থা হয়, অবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান অথবা ৯৯৯ এ কল করুন।",
      },
      options: [
        {
          id: "opt_safety_chest",
          label: {
            en: "Yes, severe crushing chest pain or severe breathlessness",
            bn: "হ্যাঁ, তীব্র বুকে অসহ্য ব্যথা বা মারাত্মক শ্বাসকষ্ট হচ্ছে",
          },
          symptoms: ["chest_pain", "breathlessness"],
          next: "q_chest_sev",
        },
        {
          id: "opt_safety_neuro",
          label: {
            en: "Yes, sudden weakness or paralysis on one side of the body",
            bn: "হ্যাঁ, হঠাৎ শরীরের একপাশ অবশ বা অবশ ভাব দেখা দিয়েছে",
          },
          symptoms: ["weakness_of_one_body_side", "slurred_speech"],
          next: "q_end",
        },
        {
          id: "opt_safety_bleeding",
          label: {
            en: "Yes, vomiting blood or large amount of blood in stool",
            bn: "হ্যাঁ, রক্তবমি বা পায়খানার সাথে প্রচুর রক্ত যাচ্ছে",
          },
          symptoms: ["stomach_bleeding", "bloody_stool"],
          next: "q_belly_sev",
        },
        {
          id: "opt_safety_none",
          label: {
            en: "No, I do not have these severe emergency symptoms",
            bn: "না, আমার এই ধরনের তীব্র জরুরি লক্ষণগুলো নেই",
          },
          symptoms: [],
          next: "q_main_complaint",
        },
        {
          id: "opt_safety_ns",
          label: {
            en: "Not sure / Unclear",
            bn: "নিশ্চিত নই / স্পষ্ট বুঝতে পারছি না",
          },
          not_sure: true,
          symptoms: [],
          next: "q_main_complaint",
        },
      ],
    },
    q_main_complaint: {
      type: "single_choice",
      safety: false,
      text: {
        en: "What is your main health problem today?",
        bn: "আজকে আপনার প্রধান শারীরিক সমস্যা কী?",
      },
      help: {
        en: "Choose the main category that best describes what you are feeling.",
        bn: "আপনার কষ্ট সবচেয়ে ভালো বোঝায় এমন বিভাগটি নির্বাচন করুন।",
      },
      options: [
        {
          id: "opt_main_belly",
          label: {
            en: "Stomach or abdominal pain, vomiting, or diarrhea",
            bn: "পেটে ব্যথা, বমি বা পাতলা পায়খানা",
          },
          symptoms: ["abdominal_pain"],
          next: "q_belly_sev",
        },
        {
          id: "opt_main_fever",
          label: {
            en: "Fever, high body temperature, chills, or shivers",
            bn: "জ্বর, অতিরিক্ত তাপমাত্রা বা কাঁপুনি",
          },
          symptoms: ["high_fever"],
          next: "q_fever_type",
        },
        {
          id: "opt_main_chest",
          label: {
            en: "Chest discomfort, cough, or breathing problems",
            bn: "বুকে অস্বস্তি বা ব্যথা, কাশি বা শ্বাস নিতে কষ্ট",
          },
          symptoms: ["chest_pain"],
          next: "q_chest_type",
        },
        {
          id: "opt_main_general",
          label: {
            en: "Extreme weakness, headache, or general body pain",
            bn: "চরম দুর্বলতা, মাথাব্যথা বা সারা শরীরে ব্যথা",
          },
          symptoms: ["fatigue"],
          next: "q_headache_check",
        },
        {
          id: "opt_main_ns",
          label: {
            en: "Not sure / Multiple different problems",
            bn: "নিশ্চিত না / একাধিক সমস্যা একসাথে",
          },
          not_sure: true,
          symptoms: [],
          next: "q_general_multi",
        },
      ],
    },

    // Belly pain branch (7 nodes)
    q_belly_sev: {
      type: "scale",
      min: 1,
      max: 10,
      context_key: "abdominal_pain",
      text: {
        en: "On a scale of 1 to 10, how severe is your abdominal pain?",
        bn: "১ থেকে ১০-এর স্কেলে আপনার পেটের ব্যথা কতটা তীব্র?",
      },
      help: {
        en: "1 is very mild discomfort, 10 is unbearable agony.",
        bn: "১ হলো খুব হালকা অস্বস্তি, ১০ হলো চরম অসহনীয় যন্ত্রণা।",
      },
      next: "q_belly_location",
    },
    q_belly_location: {
      type: "single_choice",
      text: {
        en: "Where on your stomach or abdomen is the pain strongest?",
        bn: "পেটের ঠিক কোন অংশে ব্যথা সবচেয়ে বেশি অনুভব হচ্ছে?",
      },
      options: [
        {
          id: "opt_belly_loc_lower_right",
          label: {
            en: "Lower right side of the abdomen",
            bn: "পেটের নিচের ডান দিকে",
          },
          symptoms: ["lower_right_abdominal_pain"],
          next: "q_belly_dur",
        },
        {
          id: "opt_belly_loc_upper",
          label: {
            en: "Upper abdomen / epigastric region (below ribcage)",
            bn: "পেটের ওপরের মাঝখানে (বুকের নিচে)",
          },
          symptoms: ["upper_abdominal_pain", "stomach_pain"],
          next: "q_belly_dur",
        },
        {
          id: "opt_belly_loc_cramps",
          label: {
            en: "All over the stomach with twisting cramps",
            bn: "সারা পেট জুড়ে মোচড় দিয়ে ব্যথা",
          },
          symptoms: ["abdominal_pain", "cramping"],
          next: "q_belly_dur",
        },
        {
          id: "opt_belly_loc_ns",
          label: {
            en: "Not sure / Diffuse",
            bn: "নির্দিষ্ট কোনো জায়গা নেই / নিশ্চিত নই",
          },
          not_sure: true,
          symptoms: [],
          next: "q_belly_dur",
        },
      ],
    },
    q_belly_dur: {
      type: "duration",
      context_key: "abdominal_pain",
      text: {
        en: "How long has this abdominal pain been bothering you?",
        bn: "এই পেটের ব্যথা কতক্ষণ বা কতদিন ধরে হচ্ছে?",
      },
      options: [
        {
          id: "opt_bdur_6h",
          label: { en: "Less than 6 hours", bn: "৬ ঘণ্টার কম সময় ধরে" },
          hours: 4,
          next: "q_belly_digestive",
        },
        {
          id: "opt_bdur_24h",
          label: { en: "6 to 24 hours", bn: "৬ থেকে ২৪ ঘণ্টা ধরে" },
          hours: 16,
          next: "q_belly_digestive",
        },
        {
          id: "opt_bdur_3d",
          label: { en: "2 to 3 days", bn: "২ থেকে ৩ দিন ধরে" },
          hours: 48,
          next: "q_belly_digestive",
        },
        {
          id: "opt_bdur_long",
          label: { en: "More than 3 days", bn: "৩ দিনেরও বেশি সময় ধরে" },
          hours: 96,
          next: "q_belly_digestive",
        },
      ],
    },
    q_belly_digestive: {
      type: "single_choice",
      text: {
        en: "Do you also have nausea, vomiting, or loose watery stool?",
        bn: "আপনার কি বমি ভাব, বমি বা পাতলা পায়খানা হচ্ছে?",
      },
      options: [
        {
          id: "opt_bdig_vomit",
          label: { en: "Yes, repeated vomiting or nausea", bn: "হ্যাঁ, ঘন ঘন বমি বা বমি ভাব" },
          symptoms: ["vomiting", "nausea"],
          next: "q_belly_associated",
        },
        {
          id: "opt_bdig_diarrhea",
          label: { en: "Yes, frequent watery loose stool", bn: "হ্যাঁ, ঘন ঘন পাতলা পায়খানা" },
          symptoms: ["diarrhoea"],
          next: "q_belly_associated",
        },
        {
          id: "opt_bdig_both",
          label: { en: "Both vomiting and loose stool", bn: "বমি এবং পাতলা পায়খানা দুটোই" },
          symptoms: ["vomiting", "diarrhoea", "nausea"],
          next: "q_belly_associated",
        },
        {
          id: "opt_bdig_none",
          label: { en: "Neither vomiting nor loose stool", bn: "কোনোটিই না" },
          absent_symptoms: ["vomiting", "diarrhoea"],
          next: "q_belly_associated",
        },
        {
          id: "opt_bdig_ns",
          label: { en: "Not sure", bn: "নিশ্চিত না" },
          not_sure: true,
          next: "q_belly_associated",
        },
      ],
    },
    q_belly_associated: {
      type: "multi_choice",
      none_option: true,
      text: {
        en: "Do you have any of these other digestive symptoms? (Select all that apply)",
        bn: "পেটের আর কোনো সমস্যা কি লক্ষ্য করেছেন? (প্রযোজ্য সবগুলো নির্বাচন করুন)",
      },
      options: [
        {
          id: "opt_b_distension",
          label: { en: "Swelling or bloating in the belly", bn: "পেট অস্বাভাবিক ফুলে যাওয়া বা গ্যাস" },
          symptoms: ["abdominal_distension"],
        },
        {
          id: "opt_b_appetite",
          label: { en: "Complete loss of appetite", bn: "খাবারের রুচি একেবারে চলে যাওয়া" },
          symptoms: ["loss_of_appetite"],
        },
        {
          id: "opt_b_constipation",
          label: { en: "Severe constipation or inability to pass gas", bn: "তীব্র কোষ্ঠকাঠিন্য বা গ্যাস বের না হওয়া" },
          symptoms: ["constipation"],
        },
        {
          id: "opt_b_jaundice",
          label: { en: "Yellowish eyes or dark yellow urine", bn: "চোখ হলুদ হওয়া বা গাঢ় হলুদ প্রস্রাব" },
          symptoms: ["yellowish_skin", "dark_urine"],
        },
      ],
      next: "q_general_multi",
    },

    // Fever branch (6 nodes)
    q_fever_type: {
      type: "single_choice",
      text: {
        en: "How would you describe the fever pattern?",
        bn: "আপনার জ্বরের প্রকৃতি কেমন?",
      },
      options: [
        {
          id: "opt_fev_high",
          label: { en: "Continuous high fever with intense body heat", bn: "টানা তীব্র গরম জ্বর" },
          symptoms: ["high_fever"],
          next: "q_fever_sev",
        },
        {
          id: "opt_fev_chills",
          label: { en: "Fever coming with intense shivering and chills", bn: "তীব্র কাঁপুনি ও শীতভাব দিয়ে জ্বর আসা" },
          symptoms: ["high_fever", "chills", "shivering"],
          next: "q_fever_sev",
        },
        {
          id: "opt_fev_mild",
          label: { en: "Mild, low-grade fever that lingers", bn: "হালকা জ্বর যা দীর্ঘক্ষণ থাকে" },
          symptoms: ["mild_fever"],
          next: "q_fever_dur",
        },
        {
          id: "opt_fev_ns",
          label: { en: "Not sure about temperature", bn: "তাপমাত্রা নির্দিষ্টভাবে বুঝতে পারছি না" },
          not_sure: true,
          next: "q_fever_dur",
        },
      ],
    },
    q_fever_sev: {
      type: "scale",
      min: 1,
      max: 10,
      context_key: "high_fever",
      text: {
        en: "On a scale of 1 to 10, how intense is the fever discomfort?",
        bn: "১ থেকে ১০-এর স্কেলে জ্বরের তীব্রতা ও শারীরিক কষ্ট কতটুকু?",
      },
      help: {
        en: "1 is mild warmth, 10 is burning high fever with delirium.",
        bn: "১ হলো হালকা গরম ভাব, ১০ হলো চরম তীব্র ও দুর্বলকারী জ্বর।",
      },
      next: "q_fever_dur",
    },
    q_fever_dur: {
      type: "duration",
      context_key: "high_fever",
      text: {
        en: "How many days have you had this fever?",
        bn: "কতদিন ধরে আপনার এই জ্বর চলছে?",
      },
      options: [
        {
          id: "opt_fdur_1d",
          label: { en: "1 day (started today/yesterday)", bn: "১ দিন (আজ বা গতকাল শুরু)" },
          hours: 24,
          next: "q_fever_associated",
        },
        {
          id: "opt_fdur_3d",
          label: { en: "2 to 3 days", bn: "২ থেকে ৩ দিন" },
          hours: 72,
          next: "q_fever_associated",
        },
        {
          id: "opt_fdur_7d",
          label: { en: "4 to 7 days (nearly a week)", bn: "৪ থেকে ৭ দিন (প্রায় এক সপ্তাহ)" },
          hours: 140,
          next: "q_fever_associated",
        },
        {
          id: "opt_fdur_long",
          label: { en: "More than a week", bn: "এক সপ্তাহেরও বেশি সময়" },
          hours: 200,
          next: "q_fever_associated",
        },
      ],
    },
    q_fever_associated: {
      type: "multi_choice",
      none_option: true,
      text: {
        en: "Do you have any of these symptoms alongside the fever? (Select all that apply)",
        bn: "জ্বরের সাথে কি নিচের লক্ষণগুলো আছে? (প্রযোজ্য সবগুলো নির্বাচন করুন)",
      },
      options: [
        {
          id: "opt_f_eyepain",
          label: { en: "Pain behind the eyes (retro-orbital pain)", bn: "চোখের পেছনের দিকে তীব্র ব্যথা" },
          symptoms: ["pain_behind_the_eyes"],
        },
        {
          id: "opt_f_rash",
          label: { en: "Skin rash, red spots, or itching", bn: "ত্বকে লালচে ফুসকুড়ি, দাগ বা চুলকানি" },
          symptoms: ["skin_rash", "itching"],
        },
        {
          id: "opt_f_jointpain",
          label: { en: "Severe bone, back, or joint aching", bn: "হাড়, কোমর বা শরীরের জোড়ায় তীব্র ব্যথা" },
          symptoms: ["joint_pain", "back_pain"],
        },
        {
          id: "opt_f_headache",
          label: { en: "Severe throbbing headache", bn: "তীব্র মাথাব্যথা" },
          symptoms: ["headache"],
        },
      ],
      next: "q_general_multi",
    },

    // Chest / Breathing branch (7 nodes)
    q_chest_type: {
      type: "single_choice",
      text: {
        en: "What kind of chest or respiratory trouble are you feeling?",
        bn: "বুকে বা শ্বাসে কী ধরনের সমস্যা অনুভব করছেন?",
      },
      options: [
        {
          id: "opt_c_breath",
          label: { en: "Shortness of breath or difficulty catching breath", bn: "দম আটকে আসা বা শ্বাস নিতে কষ্ট" },
          symptoms: ["breathlessness"],
          next: "q_breathing_trigger",
        },
        {
          id: "opt_c_pain",
          label: { en: "Tightness or pressing discomfort in the chest", bn: "বুকে চাপ বা ভারী ভারী ভাব" },
          symptoms: ["chest_pain"],
          next: "q_chest_sev",
        },
        {
          id: "opt_c_cough",
          label: { en: "Persistent dry or phlegm-producing cough", bn: "টানা শুকনো বা কফযুক্ত কাশি" },
          symptoms: ["cough"],
          next: "q_cough_type",
        },
        {
          id: "opt_c_ns",
          label: { en: "Not sure / Mild discomfort", bn: "স্পষ্ট নয় / সামান্য অস্বস্তি" },
          not_sure: true,
          next: "q_chest_dur",
        },
      ],
    },
    q_breathing_trigger: {
      type: "single_choice",
      text: {
        en: "Does breathlessness occur even when resting, or only when moving?",
        bn: "বিশ্রামরত অবস্থাতেও কি শ্বাসকষ্ট হয়, নাকি চলাফেরা করলে বাড়ে?",
      },
      options: [
        {
          id: "opt_btrig_rest",
          label: { en: "Even while resting or lying down", bn: "বিশ্রামে বা শুয়ে থাকলেও হচ্ছে" },
          symptoms: ["breathlessness"],
          next: "q_chest_sev",
        },
        {
          id: "opt_btrig_exert",
          label: { en: "Only on walking or physical effort", bn: "শুধু হাঁটাচলা বা পরিশ্রমে বাড়ে" },
          symptoms: ["breathlessness"],
          next: "q_chest_dur",
        },
        {
          id: "opt_btrig_ns",
          label: { en: "Not sure", bn: "নিশ্চিত না" },
          not_sure: true,
          next: "q_chest_dur",
        },
      ],
    },
    q_cough_type: {
      type: "single_choice",
      text: {
        en: "Is your cough dry or with mucus/phlegm?",
        bn: "কাশি কি শুকনো নাকি কফযুক্ত?",
      },
      options: [
        {
          id: "opt_cough_dry",
          label: { en: "Dry and persistent tickling cough", bn: "খুকখুকে শুকনো কাশি" },
          symptoms: ["cough"],
          next: "q_chest_dur",
        },
        {
          id: "opt_cough_wet",
          label: { en: "Wet cough with yellow/green phlegm", bn: "হলুদ বা সবুজ কফযুক্ত কাশি" },
          symptoms: ["cough", "phlegm"],
          next: "q_chest_dur",
        },
        {
          id: "opt_cough_ns",
          label: { en: "Not sure", bn: "নিশ্চিত নই" },
          not_sure: true,
          next: "q_chest_dur",
        },
      ],
    },
    q_chest_sev: {
      type: "scale",
      min: 1,
      max: 10,
      context_key: "chest_pain",
      text: {
        en: "On a scale of 1 to 10, how distressing is your chest symptom?",
        bn: "১ থেকে ১০-এর স্কেলে আপনার বুকের অস্বস্তির তীব্রতা কতটুকু?",
      },
      next: "q_chest_dur",
    },
    q_chest_dur: {
      type: "duration",
      context_key: "chest_pain",
      text: {
        en: "How long has this chest problem been present?",
        bn: "এই বুকের সমস্যা কতক্ষণ বা কতদিন ধরে হচ্ছে?",
      },
      options: [
        {
          id: "opt_cdur_1h",
          label: { en: "Under 2 hours (just started)", bn: "২ ঘণ্টার কম (এইমাত্র শুরু হয়েছে)" },
          hours: 2,
          next: "q_chest_associated",
        },
        {
          id: "opt_cdur_1d",
          label: { en: "Today (under 24 hours)", bn: "আজকে (২৪ ঘণ্টার কম)" },
          hours: 12,
          next: "q_chest_associated",
        },
        {
          id: "opt_cdur_days",
          label: { en: "Several days", bn: "কয়েক দিন ধরে" },
          hours: 72,
          next: "q_chest_associated",
        },
      ],
    },
    q_chest_associated: {
      type: "multi_choice",
      none_option: true,
      text: {
        en: "Do you have any of these additional signs with your chest problem?",
        bn: "বুকের সমস্যার সাথে কি নিচের লক্ষণগুলো আছে?",
      },
      options: [
        {
          id: "opt_ca_sweat",
          label: { en: "Profuse cold sweating", bn: "প্রচুর ঠান্ডা ঘাম বের হওয়া" },
          symptoms: ["sweating"],
        },
        {
          id: "opt_ca_phlegm",
          label: { en: "Coughing up yellowish or rusty phlegm", bn: "হলুদ বা রক্তাভ কফ কাশি" },
          symptoms: ["phlegm"],
        },
        {
          id: "opt_ca_fast_heart",
          label: { en: "Pounding or rapid heart palpitations", bn: "বুক ধড়ফড় করা বা হৃদস্পন্দন দ্রুত হওয়া" },
          symptoms: ["fast_heart_rate"],
        },
      ],
      next: "q_urinary_check",
    },

    // Urinary check (2 nodes)
    q_urinary_check: {
      type: "single_choice",
      text: {
        en: "Do you experience pain or burning when urinating?",
        bn: "প্রস্রাবের সময় কি জ্বালাপোড়া বা ব্যথা হয়?",
      },
      options: [
        {
          id: "opt_urin_yes",
          label: { en: "Yes, burning or difficulty urinating", bn: "হ্যাঁ, প্রস্রাবে জ্বালাপোড়া বা কষ্ট হয়" },
          symptoms: ["burning_micturition"],
          next: "q_urinary_dur",
        },
        {
          id: "opt_urin_no",
          label: { en: "No urinary discomfort", bn: "না, প্রস্রাবে কোনো সমস্যা নেই" },
          absent_symptoms: ["burning_micturition"],
          next: "q_general_multi",
        },
        {
          id: "opt_urin_ns",
          label: { en: "Not sure", bn: "নিশ্চিত না" },
          not_sure: true,
          next: "q_general_multi",
        },
      ],
    },
    q_urinary_dur: {
      type: "duration",
      context_key: "burning_micturition",
      text: {
        en: "How long have you had this urinary burning?",
        bn: "কতদিন ধরে প্রস্রাবে এই জ্বালাপোড়া হচ্ছে?",
      },
      options: [
        {
          id: "opt_udur_1d",
          label: { en: "1 to 2 days", bn: "১ থেকে ২ দিন" },
          hours: 24,
          next: "q_general_multi",
        },
        {
          id: "opt_udur_more",
          label: { en: "3 days or longer", bn: "৩ দিন বা তার বেশি" },
          hours: 72,
          next: "q_general_multi",
        },
      ],
    },

    // Headache / General branch (5 nodes)
    q_headache_check: {
      type: "single_choice",
      text: {
        en: "Are you suffering from a headache?",
        bn: "আপনার কি মাথাব্যথা হচ্ছে?",
      },
      options: [
        {
          id: "opt_hd_yes",
          label: { en: "Yes, prominent headache", bn: "হ্যাঁ, বেশ মাথাব্যথা হচ্ছে" },
          symptoms: ["headache"],
          next: "q_headache_sev",
        },
        {
          id: "opt_hd_no",
          label: { en: "No headache, mainly body weakness", bn: "না, মাথাব্যথা নেই, মূলত দুর্বলতা" },
          absent_symptoms: ["headache"],
          next: "q_general_multi",
        },
        {
          id: "opt_hd_ns",
          label: { en: "Not sure", bn: "নিশ্চিত না" },
          not_sure: true,
          next: "q_general_multi",
        },
      ],
    },
    q_headache_sev: {
      type: "scale",
      min: 1,
      max: 10,
      context_key: "headache",
      text: {
        en: "On a scale of 1 to 10, how severe is your headache?",
        bn: "১ থেকে ১০-এর স্কেলে আপনার মাথাব্যথা কতটা তীব্র?",
      },
      next: "q_general_multi",
    },
    q_general_multi: {
      type: "multi_choice",
      none_option: true,
      text: {
        en: "Finally, do you have any of these overall body symptoms? (Select all that apply)",
        bn: "সবশেষে, আপনার কি নিচের শারীরিক লক্ষণগুলোর কোনোটি আছে? (প্রযোজ্য সবগুলো নির্বাচন করুন)",
      },
      help: {
        en: "Choose whichever apply, or select None of the above.",
        bn: "যা অনুভব করছেন নির্বাচন করুন, অথবা কোনটিই নয় বেছে নিন।",
      },
      options: [
        {
          id: "opt_gen_fatigue",
          label: { en: "Severe tiredness or lethargy", bn: "চরম ক্লান্তি বা শরীর দুর্বল লাগা" },
          symptoms: ["fatigue", "lethargy"],
        },
        {
          id: "opt_gen_dizziness",
          label: { en: "Dizziness or feeling lightheaded", bn: "মাথা ঘোরা বা চোখে অন্ধকার দেখা" },
          symptoms: ["dizziness"],
        },
        {
          id: "opt_gen_chills",
          label: { en: "Feeling unusually cold or shivering", bn: "অস্বাভাবিক ঠান্ডা লাগা বা কাঁপুনি" },
          symptoms: ["chills"],
        },
        {
          id: "opt_gen_muscle",
          label: { en: "Widespread muscle weakness or aches", bn: "পেশিতে ব্যথা বা মাংসপেশির দুর্বলতা" },
          symptoms: ["muscle_weakness", "muscle_pain"],
        },
      ],
      next: "q_end",
    },

    q_end: {
      type: "end",
    },
  },
};
