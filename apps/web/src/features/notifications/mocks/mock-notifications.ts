import type { NotificationItem } from "../types";

const now = new Date();
const todayISO = now.toISOString();
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString();

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-001",
    userId: "mock-user-001",
    type: "follow_up_due",
    title: {
      en: "Health Check-in Due Today",
      bn: "শারীরিক অবস্থার খোঁজ নেওয়ার সময় হয়েছে",
    },
    body: {
      en: "Please take 30 seconds to report how you are feeling following your recent consultation with Dr. Rafiqul Islam.",
      bn: "ডাঃ রফিকুল ইসলামের সাথে সাম্প্রতিক পরামর্শের পর আপনি কেমন বোধ করছেন তা অনুগ্রহ করে ৩০ সেকেন্ডে রিপোর্ট করুন।",
    },
    data: {
      follow_up_id: "fu-001",
      case_id: "case-001",
    },
    readAt: null,
    createdAt: todayISO,
  },
  {
    id: "notif-002",
    userId: "mock-user-001",
    type: "area_alert",
    title: {
      en: "Community Health Alert: Dengue Advisory",
      bn: "এলাকার রোগ প্রাদুর্ভাব সতর্কতা: ডেঙ্গু সংক্রান্ত তথ্য",
    },
    body: {
      en: "Public health surveillance recorded an increase in doctor-confirmed dengue cases in Dhanmondi Upazila. Use mosquito nets and eliminate standing water.",
      bn: "ধানমন্ডি উপজেলায় ডাক্তার-নিশ্চিত ডেঙ্গু রোগীর সংখ্যা বৃদ্ধি লক্ষ্য করা গেছে। মশারি ব্যবহার করুন এবং জমে থাকা পানি পরিষ্কার রাখুন।",
    },
    data: {
      area_code: "BD1322",
      disease: "dengue",
      alert_id: "alert-101",
    },
    readAt: null,
    createdAt: todayISO,
  },
  {
    id: "notif-003",
    userId: "mock-user-001",
    type: "visit_summary_ready",
    title: {
      en: "Prescription & Visit Summary Available",
      bn: "প্রেসক্রিপশন ও ডাক্তারের পরামর্শ প্রস্তুত",
    },
    body: {
      en: "Dr. Rafiqul Islam has signed and uploaded your consultation summary, instructions, and electronic prescription.",
      bn: "ডাঃ রফিকুল ইসলাম আপনার পরামর্শের সারাংশ, জরুরি নির্দেশনা এবং ই-প্রেসক্রিপশন প্রদান করেছেন।",
    },
    data: {
      case_id: "case-001",
    },
    readAt: yesterday,
    createdAt: yesterday,
  },
  {
    id: "notif-004",
    userId: "mock-user-001",
    type: "doctor_approved",
    title: {
      en: "Doctor Accepted Consultation",
      bn: "ডাক্তার আপনার আবেদন গ্রহণ করেছেন",
    },
    body: {
      en: "Dr. Farzana Ahmed has accepted your case allocation and reviewed your previous health timeline.",
      bn: "ডাঃ ফারজানা আহমেদ আপনার কেস গ্রহণ করেছেন এবং আপনার পূর্ববর্তী স্বাস্থ্য রেকর্ড পর্যালোচনা করেছেন।",
    },
    data: {
      doctor_id: "doc-002",
      case_id: "case-002",
    },
    readAt: threeDaysAgo,
    createdAt: threeDaysAgo,
  },
  {
    id: "notif-005",
    userId: "mock-user-001",
    type: "new_case",
    title: {
      en: "Symptom Check Forwarded to Clinic",
      bn: "নতুন লক্ষণ পরীক্ষা ডাক্তারের কাছে পাঠানো হয়েছে",
    },
    body: {
      en: "Your Akinator symptom interview and likelihood overview have been securely forwarded to your allocated physician.",
      bn: "আপনার লক্ষণ পরীক্ষার বিবরণ এবং সম্ভাব্য রোগের তালিকা যাচাইয়ের জন্য চিকিৎসকের কাছে পাঠানো হয়েছে।",
    },
    data: {
      case_id: "case-001",
    },
    readAt: fiveDaysAgo,
    createdAt: fiveDaysAgo,
  },
];
