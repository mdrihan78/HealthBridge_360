"use client";

import * as React from "react";
import { Sparkles, RefreshCw, AlertTriangle, Pill, FileSpreadsheet, ExternalLink, ShieldAlert } from "lucide-react";
import type { CaseBrief, BriefSource } from "../types";
import { Skeleton } from "@/components/ui/skeleton";
import { regenerateBrief } from "../api/doctor-api";

export interface GeminiBriefCardProps {
  caseId: string;
  patientId?: string;
  brief: CaseBrief | null;
  onOpenSourceDocument?: (source: BriefSource) => void;
  locale?: "bn" | "en";
}

export function GeminiBriefCard({
  caseId,
  brief: propBrief,
  onOpenSourceDocument,
  locale = "bn",
}: GeminiBriefCardProps) {
  const isBn = locale === "bn";
  const [retriedBrief, setRetriedBrief] = React.useState<CaseBrief | null>(null);
  const [isRetrying, setIsRetrying] = React.useState(false);

  const brief = retriedBrief || propBrief;

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      const updated = await regenerateBrief(caseId);
      setRetriedBrief(updated);
    } catch (err) {
      console.error("Retry brief failed:", err);
    } finally {
      setIsRetrying(false);
    }
  };

  // 1. Pending State (Skeleton)
  if (!brief || brief.status === "pending" || isRetrying) {
    return (
      <div className="rounded-2xl border border-teal-600/20 bg-card p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-teal-600 animate-pulse" />
            <span className="font-bold text-base text-ink-900 dark:text-ink-100">
              {isBn ? "জেমিনি এআই ক্লিনিক্যাল ব্রিফ প্রস্তুত হচ্ছে..." : "Preparing Gemini AI Clinical Brief..."}
            </span>
          </div>
          <span className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-300">
            {isBn ? "প্রক্রিয়াধীন" : "In Progress"}
          </span>
        </div>
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      </div>
    );
  }

  // 2. Failed State
  if (brief.status === "failed") {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-50/20 dark:bg-red-950/20 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <AlertTriangle className="size-5" />
            <span className="font-bold text-base">
              {isBn ? "ক্লিনিক্যাল ব্রিফ তৈরি করা সম্ভব হয়নি" : "Brief Generation Incomplete"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            disabled={isRetrying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            <RefreshCw className={`size-3.5 ${isRetrying ? "animate-spin" : ""}`} />
            <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Retry"}</span>
          </button>
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {isBn
            ? "পূর্ববর্তী রেকর্ড সংশ্লেষণের সময় ত্রুটি ঘটেছে। দয়া করে 'পুনরায় চেষ্টা করুন' বাটনে ক্লিক করুন।"
            : "An issue occurred while summarizing longitudinal records. Click retry to run the AI engine again."}
        </p>
      </div>
    );
  }

  const json = brief.brief_json;
  const summaryText = json?.summary || brief.brief_text || "";
  const keyHistory = json?.key_history || [];
  const allergies = json?.allergies || [];
  const currentMedicines = json?.current_medicines || [];
  const recentTests = json?.recent_tests || [];
  const sources = json?.sources || brief.sources || [];

  return (
    <div className="rounded-2xl border border-teal-600/25 bg-card p-5 space-y-4 shadow-2xs">
      {/* Card Header */}
      <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-teal-600/15 text-teal-700 dark:text-teal-300">
            <Sparkles className="size-4" />
          </div>
          <h3 className="text-base font-bold text-ink-900 dark:text-ink-50">
            {isBn ? "এআই ক্লিনিক্যাল ব্রিফ ও সারসংক্ষেপ" : "AI Clinical Case Brief"}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleRetry}
          disabled={isRetrying}
          className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 dark:text-teal-400 p-1 rounded-md transition-colors"
          title={isBn ? "ব্রিফ রিফ্রেশ করুন" : "Regenerate AI Brief"}
        >
          <RefreshCw className={`size-3.5 ${isRetrying ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">{isBn ? "রিফ্রেশ" : "Refresh"}</span>
        </button>
      </div>

      {/* Main Narrative Summary */}
      {summaryText && (
        <p className="text-sm text-ink-800 dark:text-ink-200 leading-relaxed font-normal bg-teal-50/40 dark:bg-teal-950/20 p-3.5 rounded-xl border border-teal-600/15">
          {summaryText}
        </p>
      )}

      {/* Allergies Highlighted Banner */}
      {allergies.length > 0 && (
        <div className="rounded-xl border border-red-500/40 bg-red-50/60 dark:bg-red-950/30 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-300">
            <AlertTriangle className="size-4 text-red-600 shrink-0" />
            <span>{isBn ? "জরুরি অ্যালার্জি সতর্কতা:" : "Known Allergies Alert:"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {allergies.map((allergy, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white shadow-2xs"
              >
                {allergy}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Key History Bullets */}
      {keyHistory.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500">
            {isBn ? "পূর্ব ইতিহাস:" : "Medical History:"}
          </h4>
          <ul className="list-disc list-inside space-y-1 text-xs md:text-sm text-ink-800 dark:text-ink-200">
            {keyHistory.map((item, idx) => (
              <li key={idx} className="leading-snug">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Current Medicines & Recent Tests Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {/* Current Medicines */}
        <div className="rounded-xl border border-teal-600/15 bg-background p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
            <Pill className="size-3.5 text-teal-600" />
            <span>{isBn ? "বর্তমান ওষুধ:" : "Current Medications:"}</span>
          </div>
          {currentMedicines.length > 0 ? (
            <ul className="text-xs text-ink-700 dark:text-ink-300 space-y-1">
              {currentMedicines.map((med, idx) => (
                <li key={idx} className="flex items-center gap-1">
                  <span className="size-1 rounded-full bg-teal-500 shrink-0" />
                  <span>{med}</span>
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-ink-400 italic">
              {isBn ? "কোনো নিয়মিত ওষুধ নেই" : "No active regular medications"}
            </span>
          )}
        </div>

        {/* Recent Tests */}
        <div className="rounded-xl border border-teal-600/15 bg-background p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
            <FileSpreadsheet className="size-3.5 text-teal-600" />
            <span>{isBn ? "সাম্প্রতিক রিপোর্ট:" : "Recent Tests:"}</span>
          </div>
          {recentTests.length > 0 ? (
            <div className="space-y-1 text-xs text-ink-700 dark:text-ink-300">
              {recentTests.map((test, idx) => (
                <div key={idx} className="p-1.5 rounded-lg bg-teal-50/50 dark:bg-teal-950/20">
                  <span className="font-semibold block">{test.name}</span>
                  <span className="text-ink-600 dark:text-ink-400">{test.value}</span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-xs text-ink-400 italic">
              {isBn ? "সাম্প্রতিক কোনো রিপোর্ট নেই" : "No recent test reports recorded"}
            </span>
          )}
        </div>
      </div>

      {/* Clickable Sources */}
      {sources.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-ink-100 dark:border-ink-800">
          <span className="text-xs font-bold text-ink-500">
            {isBn ? "তথ্যসূত্র নথি (ক্লিক করে দেখুন):" : "Cited Sources (Click to inspect):"}
          </span>
          <div className="flex flex-wrap gap-2">
            {sources.map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => onOpenSourceDocument?.(src)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-600/25 dark:bg-teal-950/40 dark:hover:bg-teal-950/60 dark:text-teal-300 transition-colors"
              >
                <span>{src.title}</span>
                <ExternalLink className="size-3 text-teal-600 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mandatory Contract Footnote */}
      <div className="flex items-center gap-1.5 text-2xs text-ink-500 dark:text-ink-400 pt-1">
        <ShieldAlert className="size-3 text-teal-600 shrink-0" />
        <span>
          {isBn
            ? "এআই সারসংক্ষেপ — মূল নথি ও তথ্যসূত্রের সাথে যাচাই করুন।"
            : "AI summary — verify with source."}
        </span>
      </div>
    </div>
  );
}
