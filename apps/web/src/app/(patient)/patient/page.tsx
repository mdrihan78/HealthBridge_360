"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  Stethoscope,
  ArrowRight,
  ChevronRight,
  HeartPulse,
  Pill,
  FlaskConical,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getPatientProfile,
  getDashboardStats,
} from "@/features/patient/api/patient-client";
import { DashboardStats, PatientProfile } from "@/features/patient/types";
import { useTranslations, useLocale } from "next-intl";
import { PatientLiveQueueCard } from "@/features/queue/components/patient-live-queue-card";
import { getPatientActiveQueueToken } from "@/features/queue/api/queue-api";
import type { QueueToken } from "@/features/queue/types";
import {
  getSharedDiseaseEpisodes,
  type DiseaseEpisode,
} from "@/features/shared/medical-bridge";

export default function PatientDashboardPage() {
  const t = useTranslations("patient.dashboard");
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState<boolean>(true);
  const [profile, setProfile] = React.useState<PatientProfile | null>(null);
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [queueToken, setQueueToken] = React.useState<QueueToken | null>(null);
  const [latestEpisode, setLatestEpisode] = React.useState<DiseaseEpisode | null>(null);

  React.useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        setLoading(true);
        const [prof, dStats, qToken] = await Promise.all([
          getPatientProfile(),
          getDashboardStats(),
          getPatientActiveQueueToken(),
        ]);
        if (!ignore) {
          setProfile(prof);
          setStats(dStats);
          setQueueToken(qToken);
          const eps = getSharedDiseaseEpisodes(prof?.user_id || "mock-user-001");
          setLatestEpisode(eps[0] || null);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load dashboard data:", err);
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5 max-w-4xl mx-auto py-2">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-44 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </div>
    );
  }

  const patientName = profile?.full_name || (isBn ? "রোগী" : "Patient");

  return (
    <div className="space-y-5 max-w-4xl mx-auto py-2 pb-16">
      {/* Simple Clean Greeting */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            {isBn ? `স্বাগতম, ${patientName}` : `Hello, ${patientName}`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isBn
              ? "সহজ স্বাস্থ্য পরীক্ষা, সরাসরি ডাক্তারের প্রেসক্রিপশন ও ক্লিনিক রিপোর্ট — এক জায়গায়।"
              : "Check symptoms, receive doctor prescriptions & clinic lab reports in one place."}
          </p>
        </div>

        <Link
          href="/patient/doctors"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-card hover:border-teal-500 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs"
        >
          <Stethoscope className="size-4 text-teal-600" />
          <span>
            {stats?.activeDoctor
              ? stats.activeDoctor.name
              : isBn ? "ডাক্তার বাছুন" : "Choose Doctor"}
          </span>
        </Link>
      </div>

      {/* 1. Live Queue Token Card (only shown when patient has active token) */}
      {queueToken && (
        <PatientLiveQueueCard token={queueToken} locale={locale} />
      )}

      {/* 2. Primary 1-Tap Action: Check My Symptoms */}
      <div className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 text-white p-6 sm:p-7 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-6 translate-y-6">
          <HeartPulse className="w-48 h-48 text-white" />
        </div>
        <div className="relative z-10 space-y-2 max-w-lg">
          <h2 className="text-xl sm:text-2xl font-black leading-snug">
            {t("checkCta.title")}
          </h2>
          <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
            {isBn
              ? "অসুস্থ বোধ করলে মাত্র ২ মিনিটে লক্ষণ জানান—সরাসরি ডাক্তারের কিউ টোকেন পান।"
              : "Share symptoms in 2 minutes and get your live queue token directly for your doctor."}
          </p>
        </div>
        <Link
          href="/patient/check"
          className="relative z-10 inline-flex items-center justify-center gap-2.5 h-13 px-7 rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-bold text-sm shadow-lg transition-transform active:scale-95 shrink-0"
        >
          <Activity className="h-5 w-5 text-teal-600" />
          <span>{t("checkCta.button")}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 3. Direct Prescriptions & Clinic Lab Reports (Readable Summary) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Latest Doctor Prescription */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-5 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Pill className="size-4 text-teal-600" />
                <span>{isBn ? "সর্বশেষ ডাক্তারের প্রেসক্রিপশন" : "Latest Doctor Prescription"}</span>
              </div>
              {latestEpisode && (
                <Badge className="bg-teal-600 text-white text-[10px]">
                  {isBn ? latestEpisode.disease_name_bn : latestEpisode.disease_name_en}
                </Badge>
              )}
            </div>

            {latestEpisode && latestEpisode.prescriptions.length > 0 ? (
              <div className="space-y-2">
                {latestEpisode.prescriptions.slice(0, 3).map((med, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-600/15 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {med.drug}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {med.dose} &bull; {med.duration}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-[11px] shrink-0">
                      {med.frequency}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">
                {isBn ? "এখনও কোনো প্রেসক্রিপশন আসেনি।" : "No prescriptions issued yet."}
              </p>
            )}
          </div>

          <Link
            href="/patient/record"
            className="inline-flex items-center justify-center gap-1.5 w-full h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 text-xs font-bold text-teal-800 dark:text-teal-300 transition-colors"
          >
            <BookOpen className="size-4" />
            <span>{isBn ? "সম্পূর্ণ স্বাস্থ্য বই দেখুন" : "Open Full Health Book"}</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {/* Latest Clinic Lab Reports */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-5 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <FlaskConical className="size-4 text-amber-600" />
                <span>{isBn ? "ক্লিনিক থেকে প্রাপ্ত টেস্ট রিপোর্ট" : "Direct Clinic Lab Reports"}</span>
              </div>
            </div>

            {latestEpisode && latestEpisode.lab_reports.length > 0 ? (
              <div className="space-y-2">
                {latestEpisode.lab_reports.slice(0, 3).map((rep) => (
                  <div
                    key={rep.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {rep.test_name}
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          rep.result_status === "urgent"
                            ? "bg-red-50 text-red-700 border-red-300 text-[10px]"
                            : rep.result_status === "abnormal"
                            ? "bg-amber-50 text-amber-700 border-amber-300 text-[10px]"
                            : "bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]"
                        }
                      >
                        {rep.result_status}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                      {rep.result_value}
                    </p>
                    <p className="text-[11px] text-slate-500">{rep.clinic_name}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">
                {isBn
                  ? "ক্লিনিক থেকে কোনো রিপোর্ট পাঠানো হলে তা সরাসরি এখানে দেখা যাবে।"
                  : "Lab reports sent by clinics appear directly here."}
              </p>
            )}
          </div>

          <Link
            href="/patient/record?tab=files"
            className="inline-flex items-center justify-center gap-1.5 w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
          >
            <span>{isBn ? "সকল রিপোর্ট ও ফাইল দেখুন" : "View All Reports & Files"}</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
