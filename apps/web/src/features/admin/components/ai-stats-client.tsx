"use client";

import * as React from "react";
import {
  BrainCircuit,
  CheckCircle2,
  AlertCircle,
  Search,
  TrendingUp,
  BarChart3,
  Stethoscope,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TriageBadge } from "@/components/ui/triage-badge";
import { formatBanglaDigits } from "@/lib/i18n";
import type { UrgencyLevel } from "@/features/doctor/types";

export interface CaseComparisonItem {
  id: string;
  token_number: string;
  patient_name: string;
  age?: number;
  sex?: string;
  area_name: string;
  urgency: UrgencyLevel;
  ai_predictions: Array<{ disease: string; percent: number }>;
  doctor_diagnosis: string;
  doctor_name: string;
  match_status: "exact_match" | "top_3_match" | "divergent";
  reviewed_at: string;
}

export const MOCK_AI_COMPARISONS: CaseComparisonItem[] = [
  {
    id: "case-001",
    token_number: "A-01",
    patient_name: "Tania Akter",
    age: 26,
    sex: "female",
    area_name: "Dhanmondi, Dhaka",
    urgency: "yellow",
    ai_predictions: [
      { disease: "Dengue", percent: 78 },
      { disease: "Typhoid", percent: 14 },
      { disease: "Viral Fever", percent: 8 },
    ],
    doctor_diagnosis: "Dengue",
    doctor_name: "Dr. Rafiqul Islam",
    match_status: "exact_match",
    reviewed_at: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: "case-002",
    token_number: "A-02",
    patient_name: "Abdul Karim",
    age: 48,
    sex: "male",
    area_name: "Mirpur, Dhaka",
    urgency: "red",
    ai_predictions: [
      { disease: "Appendicitis", percent: 68 },
      { disease: "Gastroenteritis", percent: 18 },
      { disease: "Typhoid", percent: 14 },
    ],
    doctor_diagnosis: "Appendicitis",
    doctor_name: "Dr. Rafiqul Islam",
    match_status: "exact_match",
    reviewed_at: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
  {
    id: "case-003",
    token_number: "A-03",
    patient_name: "Nasima Begum",
    age: 34,
    sex: "female",
    area_name: "Uttara, Dhaka",
    urgency: "yellow",
    ai_predictions: [
      { disease: "Viral Pneumonia", percent: 45 },
      { disease: "Bronchitis", percent: 35 },
      { disease: "Common Cold", percent: 20 },
    ],
    doctor_diagnosis: "Bronchitis",
    doctor_name: "Dr. Nusrat Jahan",
    match_status: "top_3_match",
    reviewed_at: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
  },
  {
    id: "case-004",
    token_number: "A-04",
    patient_name: "Mohammad Ali",
    age: 42,
    sex: "male",
    area_name: "Mohammadpur, Dhaka",
    urgency: "green",
    ai_predictions: [
      { disease: "Gastroenteritis", percent: 55 },
      { disease: "Peptic Ulcer", percent: 30 },
      { disease: "Food Poisoning", percent: 15 },
    ],
    doctor_diagnosis: "Acid Peptic Disease (Gastritis)",
    doctor_name: "Dr. Rafiqul Islam",
    match_status: "top_3_match",
    reviewed_at: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
  },
  {
    id: "case-005",
    token_number: "A-05",
    patient_name: "Kazi Farhad",
    age: 58,
    sex: "male",
    area_name: "Gulshan, Dhaka",
    urgency: "yellow",
    ai_predictions: [
      { disease: "Tension Headache", percent: 62 },
      { disease: "Migraine", percent: 28 },
      { disease: "Hypertension", percent: 10 },
    ],
    doctor_diagnosis: "Hypertensive Urgency with Cephalea",
    doctor_name: "Dr. Tanvir Ahmed",
    match_status: "divergent",
    reviewed_at: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
  },
  {
    id: "case-006",
    token_number: "A-06",
    patient_name: "Sabrina Sultana",
    age: 22,
    sex: "female",
    area_name: "Farmgate, Dhaka",
    urgency: "green",
    ai_predictions: [
      { disease: "Common Cold", percent: 72 },
      { disease: "Allergic Rhinitis", percent: 20 },
      { disease: "Sinusitis", percent: 8 },
    ],
    doctor_diagnosis: "Common Cold",
    doctor_name: "Dr. Nusrat Jahan",
    match_status: "exact_match",
    reviewed_at: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
  },
];

export interface AiStatsClientProps {
  locale?: "bn" | "en";
}

export function AiStatsClient({ locale = "bn" }: AiStatsClientProps) {
  const isBn = locale === "bn";

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "exact_match" | "top_3_match" | "divergent">("all");
  const [urgencyFilter, setUrgencyFilter] = React.useState<"all" | UrgencyLevel>("all");

  const totalCases = MOCK_AI_COMPARISONS.length;
  const exactMatches = MOCK_AI_COMPARISONS.filter((c) => c.match_status === "exact_match").length;
  const top3Matches = MOCK_AI_COMPARISONS.filter((c) => c.match_status === "exact_match" || c.match_status === "top_3_match").length;
  const divergentCases = MOCK_AI_COMPARISONS.filter((c) => c.match_status === "divergent").length;

  const top1Rate = Math.round((exactMatches / totalCases) * 100);
  const top3Rate = Math.round((top3Matches / totalCases) * 100);
  const divergenceRate = Math.round((divergentCases / totalCases) * 100);

  const filteredCases = React.useMemo(() => {
    return MOCK_AI_COMPARISONS.filter((item) => {
      if (statusFilter !== "all" && item.match_status !== statusFilter) return false;
      if (urgencyFilter !== "all" && item.urgency !== urgencyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const patientMatch = item.patient_name.toLowerCase().includes(q);
        const diagnosisMatch = item.doctor_diagnosis.toLowerCase().includes(q);
        const aiMatch = item.ai_predictions.some((p) => p.disease.toLowerCase().includes(q));
        if (!patientMatch && !diagnosisMatch && !aiMatch) return false;
      }
      return true;
    });
  }, [searchQuery, statusFilter, urgencyFilter]);

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      {/* Notice Card: Strict AI Confidentiality from Doctors */}
      <Card className="rounded-2xl border-teal-600/30 bg-teal-500/10 shadow-2xs">
        <CardContent className="p-4 sm:p-5 flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-2xs">
            <BrainCircuit className="size-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm">
            <h4 className="font-bold text-teal-950 dark:text-teal-100">
              {isBn
                ? "প্রশাসনিক নিরীক্ষা নীতি: ডাক্তারকে কোনো এআই রোগের পরামর্শ দেওয়া হয় না"
                : "Administrative AI Audit: Zero Diagnostic Bias for Attending Doctors"}
            </h4>
            <p className="text-teal-900/80 dark:text-teal-200/90 leading-relaxed">
              {isBn
                ? "চিকিৎসকগণ শুধুমাত্র লক্ষণ ও পূর্ববর্তী নথিপত্রের নিরপেক্ষ ক্লিনিক্যাল ব্রিফিং দেখতে পান। চিকিৎসকের সিদ্ধান্তকে প্রভাবিত না করার লক্ষ্যে এআই-এর সম্ভাব্য রোগের তালিকা ও শতাংশ শুধুমাত্র এই অ্যাডমিন প্যানেলে মডেল ক্যালিব্রেশন ও কোয়ালিটি নিয়ন্ত্রণের জন্য সংরক্ষিত থাকে।"
                : "Attending physicians only receive clinical briefing (symptoms & past records) without diagnostic suggestions. Disease likelihood percentages are strictly confined to this admin console for model calibration and diagnostic audit."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Evaluated */}
        <Card className="rounded-2xl border-border bg-card shadow-2xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                {isBn ? "মোট মূল্যায়িত কেস" : "Total Evaluated Cases"}
              </p>
              <h3 className="text-2xl font-black text-foreground">
                {isBn ? formatBanglaDigits(totalCases) : totalCases}
              </h3>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BarChart3 className="size-5" />
            </div>
          </CardContent>
        </Card>

        {/* Top-1 Match Rate */}
        <Card className="rounded-2xl border-border bg-card shadow-2xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                {isBn ? "শীর্ষ-১ সামঞ্জস্যের হার" : "AI Top-1 Match Rate"}
              </p>
              <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {isBn ? `${formatBanglaDigits(top1Rate)}%` : `${top1Rate}%`}
              </h3>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>

        {/* Top-3 Match Rate */}
        <Card className="rounded-2xl border-border bg-card shadow-2xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                {isBn ? "শীর্ষ-৩ কভারেজ হার" : "AI Top-3 Coverage Rate"}
              </p>
              <h3 className="text-2xl font-black text-teal-600 dark:text-teal-400">
                {isBn ? `${formatBanglaDigits(top3Rate)}%` : `${top3Rate}%`}
              </h3>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              <TrendingUp className="size-5" />
            </div>
          </CardContent>
        </Card>

        {/* Divergence Rate */}
        <Card className="rounded-2xl border-border bg-card shadow-2xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                {isBn ? "স্বতন্ত্র / ক্লিনিক্যাল বিচ্যুতি" : "Clinical Divergence Rate"}
              </p>
              <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400">
                {isBn ? `${formatBanglaDigits(divergenceRate)}%` : `${divergenceRate}%`}
              </h3>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <AlertCircle className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? "রোগী, রোগ বা ডাক্তারের নামে খুঁজুন..." : "Search patient, disease, doctor..."}
            className="pl-9 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | "exact_match" | "top_3_match" | "divergent"
              )
            }
            className="h-10 px-3 rounded-xl border border-input bg-card text-xs font-medium focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">{isBn ? "সকল ফলাফল" : "All Match Status"}</option>
            <option value="exact_match">{isBn ? "হুবহু মিল (Exact Match)" : "Exact Match"}</option>
            <option value="top_3_match">{isBn ? "শীর্ষ ৩-এ মিল (Top 3 Match)" : "Top-3 Match"}</option>
            <option value="divergent">{isBn ? "স্বতন্ত্র নির্ণয় (Divergent)" : "Divergent Diagnosis"}</option>
          </select>

          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value as "all" | UrgencyLevel)}
            className="h-10 px-3 rounded-xl border border-input bg-card text-xs font-medium focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">{isBn ? "সকল ট্রায়াজ লেভেল" : "All Triage Levels"}</option>
            <option value="red">{isBn ? "জরুরি (Red)" : "Red (Emergency)"}</option>
            <option value="yellow">{isBn ? "গুরুতর (Yellow)" : "Yellow (Urgent)"}</option>
            <option value="green">{isBn ? "সাধারণ (Green)" : "Green (Routine)"}</option>
          </select>
        </div>
      </div>

      {/* Detailed Comparison Table Card */}
      <Card className="rounded-3xl border-border bg-card shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 font-bold text-muted-foreground">
                <th className="p-4">{isBn ? "টোকেন ও রোগী" : "Token & Patient"}</th>
                <th className="p-4">{isBn ? "ট্রায়াজ" : "Triage"}</th>
                <th className="p-4">{isBn ? "এআই আনুমানিক সম্ভাবনা (Confidential)" : "AI Likelihoods (Confidential)"}</th>
                <th className="p-4">{isBn ? "ডাক্তারের চূড়ান্ত রোগ নির্ণয়" : "Doctor's Confirmed Diagnosis"}</th>
                <th className="p-4">{isBn ? "সামঞ্জস্য স্ট্যাটাস" : "Concordance Status"}</th>
                <th className="p-4">{isBn ? "চিকিৎসক ও সময়" : "Doctor & Date"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCases.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                  {/* Token & Patient */}
                  <td className="p-4 font-medium text-foreground">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-muted text-foreground">
                        {isBn ? formatBanglaDigits(item.token_number) : item.token_number}
                      </span>
                      <div>
                        <p className="font-bold">{item.patient_name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {item.age ? (isBn ? `${formatBanglaDigits(item.age)}y` : `${item.age}y`) : ""} • {item.area_name}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Triage */}
                  <td className="p-4">
                    <TriageBadge level={item.urgency} locale={locale} size="sm" />
                  </td>

                  {/* AI Predictions */}
                  <td className="p-4">
                    <div className="space-y-1 min-w-[180px]">
                      {item.ai_predictions.map((p, pIdx) => (
                        <div key={pIdx} className="flex items-center justify-between text-[11px]">
                          <span className={pIdx === 0 ? "font-bold text-foreground" : "text-muted-foreground"}>
                            {p.disease}
                          </span>
                          <span className="font-mono text-muted-foreground font-semibold">
                            {isBn ? `${formatBanglaDigits(p.percent)}%` : `${p.percent}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>

                  {/* Doctor Diagnosis */}
                  <td className="p-4 font-bold text-foreground">
                    <div className="flex items-center gap-1.5">
                      <Stethoscope className="size-3.5 text-teal-600 shrink-0" />
                      <span>{item.doctor_diagnosis}</span>
                    </div>
                  </td>

                  {/* Concordance Status */}
                  <td className="p-4">
                    {item.match_status === "exact_match" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="size-3" />
                        {isBn ? "হুবহু মিল (#১)" : "Exact Match (#1)"}
                      </span>
                    )}
                    {item.match_status === "top_3_match" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        <TrendingUp className="size-3" />
                        {isBn ? "শীর্ষ ৩-এর মধ্যে" : "Top-3 Match"}
                      </span>
                    )}
                    {item.match_status === "divergent" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        <AlertCircle className="size-3" />
                        {isBn ? "স্বতন্ত্র ক্লিনিক্যাল নির্ণয়" : "Clinical Divergence"}
                      </span>
                    )}
                  </td>

                  {/* Doctor & Date */}
                  <td className="p-4 text-[11px] text-muted-foreground">
                    <p className="font-semibold text-foreground">{item.doctor_name}</p>
                    <p>
                      {new Date(item.reviewed_at).toLocaleDateString(
                        isBn ? "bn-BD" : "en-US",
                        { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
                      )}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
