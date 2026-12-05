"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, ShieldCheck, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { savePatientProfile } from "@/features/patient/api/patient-client";
import { useLocale } from "next-intl";

const COMMON_ALLERGIES = [
  { id: "Penicillin", en: "Penicillin", bn: "পেনিসিলিন" },
  { id: "Dust", en: "Dust", bn: "ধুলাবালি" },
  { id: "Sulfa", en: "Sulfa Drugs", bn: "সালফা ওষুধ" },
  { id: "Prawn", en: "Prawn", bn: "চিংড়ি" },
];

const COMMON_CONDITIONS = [
  { id: "Diabetes", en: "Diabetes", bn: "ডায়াবেটিস" },
  { id: "High BP", en: "High BP", bn: "উচ্চ রক্তচাপ" },
  { id: "Asthma", en: "Asthma", bn: "হাঁপানি" },
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function PatientOnboardingPage() {
  const router = useRouter();
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  // Streamlined 1-Screen Quick Profile Setup (15 seconds instead of 5 steps!)
  const [birthDate, setBirthDate] = React.useState("1995-04-12");
  const [sex, setSex] = React.useState<"male" | "female" | "other">("female");
  const [bloodGroup, setBloodGroup] = React.useState("B+");
  const [allergies, setAllergies] = React.useState<string[]>([]);
  const [chronicConditions, setChronicConditions] = React.useState<string[]>([]);
  const [emergencyPhone, setEmergencyPhone] = React.useState("");
  const [consentAgreed, setConsentAgreed] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    val: string
  ) => {
    setter(list.includes(val) ? list.filter((v) => v !== val) : [...list, val]);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAgreed) return;

    setIsSubmitting(true);
    try {
      await savePatientProfile({
        user_id: "mock-user-001",
        birth_date: birthDate || null,
        sex,
        blood_group: bloodGroup || null,
        area_code: "BD30260020",
        district_code: "BD3026",
        allergies,
        chronic_conditions: chronicConditions,
        emergency_contact: {
          name: "Family Contact",
          relationship: "Family",
          phone: emergencyPhone.trim(),
        },
        consent_at: new Date().toISOString(),
        consent_version: "v1",
        onboarded: true,
      });
      router.push("/patient");
    } catch (err) {
      console.error("Failed to save quick setup:", err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6 px-4 space-y-6 pb-20">
      <div className="text-center space-y-2">
        <Badge
          variant="outline"
          className="border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 px-3 py-1 text-xs"
        >
          <Sparkles className="h-3.5 w-3.5 mr-1" />
          {isBn ? "১-ধাপে দ্রুত সেটআপ" : "15-Second Quick Setup"}
        </Badge>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          {isBn ? "আপনার স্বাস্থ্য প্রোফাইল" : "Quick Patient Profile"}
        </h1>
        <p className="text-xs text-slate-500">
          {isBn
            ? "কোনো জটিল ধাপ নেই—শুধু জরুরি তথ্য দিয়ে শুরু করুন।"
            : "No multi-step forms—just fill essential info and start immediately."}
        </p>
      </div>

      <form
        onSubmit={handleComplete}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-6 space-y-5 shadow-sm"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200 border-b pb-2">
          <User className="size-4 text-teal-600" />
          <span>{isBn ? "মৌলিক তথ্য" : "Essential Details"}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">{isBn ? "জন্ম তারিখ" : "Date of Birth"}</Label>
            <Input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold">{isBn ? "লিঙ্গ" : "Gender"}</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {(["female", "male", "other"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSex(g)}
                  className={`h-11 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    sex === g
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-background border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {g === "female"
                    ? isBn ? "মহিলা" : "Female"
                    : g === "male"
                    ? isBn ? "পুরুষ" : "Male"
                    : isBn ? "অন্যান্য" : "Other"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-bold">{isBn ? "রক্তের গ্রুপ" : "Blood Group"}</Label>
          <div className="flex flex-wrap gap-1.5">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setBloodGroup(bg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  bloodGroup === bg
                    ? "bg-teal-600 text-white border-teal-600"
                    : "bg-background border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold">{isBn ? "পরিচিত অ্যালার্জি (যদি থাকে)" : "Known Allergies (Optional)"}</Label>
          <div className="flex flex-wrap gap-2">
            {COMMON_ALLERGIES.map((a) => {
              const active = allergies.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleItem(allergies, setAllergies, a.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-background border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {isBn ? a.bn : a.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold">{isBn ? "দীর্ঘমেয়াদী রোগ (যদি থাকে)" : "Chronic Conditions (Optional)"}</Label>
          <div className="flex flex-wrap gap-2">
            {COMMON_CONDITIONS.map((c) => {
              const active = chronicConditions.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleItem(chronicConditions, setChronicConditions, c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-background border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {isBn ? c.bn : c.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-bold">{isBn ? "জরুরি যোগাযোগের মোবাইল (ঐচ্ছিক)" : "Emergency Contact Phone (Optional)"}</Label>
          <Input
            value={emergencyPhone}
            onChange={(e) => setEmergencyPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            className="h-11 rounded-xl"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={consentAgreed}
            onChange={(e) => setConsentAgreed(e.target.checked)}
            className="mt-0.5 rounded accent-teal-600"
          />
          <span className="flex items-center gap-1">
            <ShieldCheck className="size-3.5 text-teal-600 shrink-0" />
            {isBn
              ? "আমি জানি এটি ডাক্তার-যাচাইকৃত স্বাস্থ্য রেকর্ড; সিস্টেম সরাসরি রোগ নির্ণয় করে না।"
              : "I understand HealthBridge 360 stores my records securely and only doctors diagnose."}
          </span>
        </label>

        <Button
          type="submit"
          disabled={!consentAgreed || isSubmitting}
          className="w-full h-12 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm gap-2 cursor-pointer"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          <span>{isBn ? "সেভ করে শুরু করুন" : "Save & Start Using App"}</span>
        </Button>
      </form>
    </div>
  );
}
