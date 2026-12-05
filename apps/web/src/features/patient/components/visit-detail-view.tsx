"use client";

import * as React from "react";
import Link from "next/link";
import {
  Stethoscope,
  Pill,
  Microscope,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileCheck,
  HeartHandshake,
  PhoneCall,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TriageBadge } from "@/components/ui/triage-badge";
import { VisitDetail } from "../types";
import { useLocale } from "next-intl";

export interface VisitDetailViewProps {
  visit: VisitDetail;
  className?: string;
}

export function VisitDetailView({ visit, className = "" }: VisitDetailViewProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const urgency = visit.urgency || "green";
  const isRed = urgency === "red";
  const isYellow = urgency === "yellow";

  const nextStepsConfig = {
    red: {
      headline: isBn ? "অবিলম্বে নিকটস্থ জরুরি বিভাগে যান" : "Go to emergency department immediately",
      description: isBn
        ? "জরুরি বা বিপজ্জনক লক্ষণ শনাক্ত হয়েছে। অনলাইনের অপেক্ষা না করে সরাসরি হাসপাতালে যান।"
        : "Critical signs have been flagged. Seek immediate emergency medical care.",
      steps: [
        isBn ? "অবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।" : "Proceed directly to the nearest emergency hospital.",
        isBn ? "জরুরি যাতায়াত বা অ্যাম্বুলেন্স সহায়তায় ৯৯৯-এ কল করুন।" : "Dial 999 immediately if emergency transport is required.",
        isBn ? "আপনার ডাক্তারকে জরুরি সতর্কবার্তা পাঠানো হয়েছে।" : "Your assigned doctor has been notified with high priority.",
      ],
    },
    yellow: {
      headline: isBn ? "আজকেই চিকিৎসকের পরামর্শ নিন" : "Consult a doctor today",
      description: isBn
        ? "আপনার শারীরিক সমস্যাটির পর্যালোচনার জন্য আজকেই চিকিৎসকের পরামর্শ নেওয়া প্রয়োজন।"
        : "Your condition requires clinical evaluation by a doctor today.",
      steps: [
        isBn ? "আজকের মধ্যেই ডাক্তারের চেম্বার বা স্বাস্থ্যকেন্দ্রে যোগাযোগ করুন।" : "Contact your assigned physician or nearest clinic today.",
        isBn ? "লক্ষণ তীব্র হলে অবিলম্বে জরুরি বিভাগে যান।" : "If symptoms worsen, escalate to emergency care immediately.",
        isBn ? "পর্যাপ্ত বিশ্রাম নিন ও নিরাপদ পানি পান করুন।" : "Rest adequately and keep yourself well hydrated.",
      ],
    },
    green: {
      headline: isBn ? "বিশ্রাম নিন এবং লক্ষণ পর্যবেক্ষণ করুন" : "Rest and monitor symptoms",
      description: isBn
        ? "আপনার লক্ষণগুলো মৃদু মাত্রার। বিশ্রাম নিন ও লক্ষণ বৃদ্ধি পেলে ডাক্তার দেখান।"
        : "Your reported symptoms indicate a mild condition. Follow self-care.",
      steps: [
        isBn ? "পর্যাপ্ত বিশ্রাম ও তরল খাবার গ্রহণ করুন।" : "Get ample rest and maintain good hydration.",
        isBn ? "আপনার উত্তরের অনুলিপি ডাক্তারের রেকর্ডে সংরক্ষিত আছে।" : "Your responses are saved in your doctor's record.",
        isBn ? "লক্ষণ ৩ দিনের বেশি স্থায়ী হলে ডাক্তার দেখান।" : "Consult your doctor if symptoms persist past 3 days.",
      ],
    },
  }[urgency];

  const statusLabel =
    visit.status === "completed"
      ? isBn
        ? "ভিজিট সম্পন্ন"
        : "Completed Consultation"
      : visit.status === "in_review"
      ? isBn
        ? "পর্যালোচনাধীন"
        : "Under Clinical Review"
      : isBn
      ? "ডাক্তারের পর্যালোচনার অপেক্ষায়"
      : "Awaiting Doctor Review";

  const formattedDate = visit.completed_at
    ? new Date(visit.completed_at).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : visit.created_at
    ? new Date(visit.created_at).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Recent";

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Back button */}
      <div>
        <Link
          href="/patient/record"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-teal-600 transition-colors font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isBn ? "স্বাস্থ্য রেকর্ডে ফিরে যান" : "Back to Health Record"}</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-2xl border border-teal-100 dark:border-teal-900/60 bg-gradient-to-br from-teal-50/60 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 p-5 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold shrink-0">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-teal-600 text-white text-[10px] px-2 py-0.5">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {statusLabel}
                </Badge>
                <TriageBadge level={urgency} locale={isBn ? "bn" : "en"} size="sm" />
                <span className="text-xs text-slate-500">{formattedDate}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                {visit.doctor?.name || "Consulting Physician"}
              </h2>
              <p className="text-xs text-slate-500">
                {visit.doctor?.specialty} {visit.doctor?.hospital ? `&bull; ${visit.doctor.hospital}` : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Triage Urgency & Recommended Next Steps */}
      <div
        className={`rounded-2xl p-5 shadow-sm space-y-3.5 border ${
          isRed
            ? "border-rose-300 bg-rose-50/80 dark:bg-rose-950/40 dark:border-rose-900"
            : isYellow
            ? "border-amber-300 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-900"
            : "border-teal-200 bg-teal-50/60 dark:bg-teal-950/30 dark:border-teal-900"
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <HeartHandshake
              className={`h-5 w-5 ${
                isRed ? "text-rose-600" : isYellow ? "text-amber-600" : "text-teal-600"
              }`}
            />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "জরুরি মাত্রা ও পরবর্তী করণীয়" : "Urgency Level & Next Steps"}
            </h3>
          </div>
          <TriageBadge level={urgency} locale={isBn ? "bn" : "en"} size="md" />
        </div>

        <div className="space-y-1">
          <h4
            className={`text-base font-bold ${
              isRed
                ? "text-rose-950 dark:text-rose-200"
                : isYellow
                ? "text-amber-950 dark:text-amber-200"
                : "text-teal-950 dark:text-teal-200"
            }`}
          >
            {nextStepsConfig.headline}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {nextStepsConfig.description}
          </p>
        </div>

        <ul className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-800">
          {nextStepsConfig.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2
                className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                  isRed ? "text-rose-600" : isYellow ? "text-amber-600" : "text-teal-600"
                }`}
              />
              <span>{step}</span>
            </li>
          ))}
        </ul>

        {isRed && (
          <div className="pt-1">
            <a
              href="tel:999"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{isBn ? "অবিলম্বে ৯৯৯-এ জরুরি কল করুন" : "Call Emergency 999"}</span>
            </a>
          </div>
        )}
      </div>

      {/* Doctor-Confirmed Diagnosis */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isBn ? "চিকিৎসকের চূড়ান্ত রোগ নির্ণয়" : "Doctor-Confirmed Diagnosis"}
          </h3>
        </div>

        {visit.diagnoses.length === 0 ? (
          <p className="text-xs text-slate-500">
            {isBn ? "কোনো নির্দিষ্ট রোগ নথিভুক্ত করা হয়নি" : "No specific diagnosis recorded"}
          </p>
        ) : (
          <div className="space-y-3">
            {visit.diagnoses.map((diag) => (
              <div
                key={diag.id}
                className="p-4 rounded-xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/60 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-teal-950 dark:text-teal-200">
                    {isBn ? diag.disease_name_bn || diag.disease_name_en : diag.disease_name_en}
                  </span>
                  <Badge variant="outline" className="text-[10px] bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400">
                    {isBn ? "ডাক্তার দ্বারা নিশ্চিত" : "Doctor Confirmed"}
                  </Badge>
                </div>
                {diag.free_text && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {diag.free_text}
                  </p>
                )}
                {diag.notes && (
                  <p className="text-[11px] text-slate-500 pt-1 border-t border-teal-100 dark:border-teal-900">
                    <strong>{isBn ? "নোট:" : "Doctor Notes:"}</strong> {diag.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visit Summary (bn/en plain language) */}
      {visit.summary && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isBn ? "পরামর্শের সহজ সারসংক্ষেপ" : "Plain-Language Visit Summary"}
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            {isBn
              ? visit.summary.summary_bn || visit.summary.summary_en
              : visit.summary.summary_en || visit.summary.summary_bn}
          </p>
        </div>
      )}

      {/* Prescriptions */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Pill className="h-5 w-5 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isBn ? "প্রেসক্রিপশন ও ওষুধ তালিকা" : "Prescribed Medications"}
          </h3>
        </div>

        {visit.prescriptions.length === 0 ? (
          <p className="text-xs text-slate-500">
            {isBn ? "কোনো ওষুধ প্রেসক্রাইব করা হয়নি" : "No medications prescribed during this visit"}
          </p>
        ) : (
          <div className="space-y-3">
            {visit.prescriptions.flatMap((rx) => rx.items).map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.drug}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 flex-wrap">
                    <span className="font-medium text-teal-700 dark:text-teal-400">
                      {item.dose}
                    </span>
                    &bull;
                    <span>{item.frequency}</span>
                    &bull;
                    <span>{item.duration}</span>
                  </div>
                  {item.instructions && (
                    <p className="text-[11px] text-slate-500 italic mt-0.5">
                      {item.instructions}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tests Ordered */}
      {visit.test_orders.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Microscope className="h-5 w-5 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "পরামর্শকৃত মেডিকেল পরীক্ষা" : "Diagnostic Tests Ordered"}
            </h3>
          </div>

          <div className="space-y-2">
            {visit.test_orders.map((test) => (
              <div
                key={test.id}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 flex items-start justify-between gap-2"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {test.test_name}
                  </h4>
                  {test.instructions && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {test.instructions}
                    </p>
                  )}
                </div>
                <Badge variant="outline" className="text-[10px] capitalize">
                  {test.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warning Signs / Red Flags */}
      {visit.red_flags && visit.red_flags.length > 0 && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-sm font-bold">
              {isBn ? "জরুরি সতর্ক সংকেত (Warning Signs)" : "Emergency Warning Signs"}
            </h3>
          </div>
          <p className="text-xs text-red-800 dark:text-red-300">
            {isBn
              ? "নিচের কোনো লক্ষণ দেখা দিলে অবিলম্বে নিকটস্থ জরুরি বিভাগে যোগাযোগ করুন:"
              : "Seek immediate emergency medical attention if you experience any of the following:"}
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-red-900 dark:text-red-200">
            {visit.red_flags.map((flag: unknown, idx) => {
              const flagObj = flag && typeof flag === "object" ? (flag as Record<string, unknown>) : null;
              const msgObj = flagObj?.message && typeof flagObj.message === "object" ? (flagObj.message as Record<string, string>) : null;
              const text: string =
                typeof flag === "string"
                  ? flag
                  : msgObj
                  ? (isBn ? msgObj.bn || msgObj.en : msgObj.en || msgObj.bn) || ""
                  : String(flagObj?.message || flagObj?.reason || flagObj?.id || flag || "");
              return <li key={idx}>{text}</li>;
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
