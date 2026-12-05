"use client";

import * as React from "react";
import { Activity, Clock, HelpCircle, Check, X } from "lucide-react";
import type { SymptomContextItem } from "../types";
import { SYMPTOMS_LOOKUP } from "../mocks/mock-data";
import { formatBanglaDigits } from "@/lib/i18n";

export interface SymptomReviewPanelProps {
  symptoms: string[];
  absentSymptoms?: string[];
  notSureSymptoms?: string[];
  symptomContext: Record<string, SymptomContextItem>;
  locale?: "bn" | "en";
}

export function SymptomReviewPanel({
  symptoms,
  absentSymptoms = [],
  notSureSymptoms = [],
  symptomContext,
  locale = "bn",
}: SymptomReviewPanelProps) {
  const isBn = locale === "bn";

  const getSymptomName = (tag: string) => {
    const lookup = SYMPTOMS_LOOKUP[tag];
    if (lookup) {
      return isBn ? lookup.bn : lookup.en;
    }
    return tag.replace(/_/g, " ");
  };

  return (
    <div className="rounded-2xl border border-teal-600/15 bg-card p-5 space-y-4 shadow-2xs">
      <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-teal-600/10 text-teal-700 dark:text-teal-300">
            <Activity className="size-4" />
          </div>
          <h3 className="text-base font-bold text-ink-900 dark:text-ink-50">
            {isBn ? "লক্ষণ ও উপসর্গের পর্যালোচনা" : "Reported Symptoms Review"}
          </h3>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-600/20">
          {isBn ? `${formatBanglaDigits(symptoms.length)}টি উপস্থিত লক্ষণ` : `${symptoms.length} Present`}
        </span>
      </div>

      {/* 1. Present Symptoms List */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-900 dark:text-teal-300">
          {isBn ? "উপস্থিত লক্ষণসমূহ:" : "Present Symptoms:"}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {symptoms.map((tag) => {
            const ctx = symptomContext[tag];
            const severity = ctx?.severity;
            const duration = ctx?.duration_hours;

            return (
              <div
                key={tag}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-teal-600/20 bg-teal-50/40 dark:bg-teal-950/20"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Check className="size-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span className="font-semibold text-sm text-ink-900 dark:text-ink-100 leading-snug">
                    {getSymptomName(tag)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  {severity !== undefined && (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${
                        severity >= 7
                          ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300"
                          : severity >= 4
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                          : "bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
                      }`}
                    >
                      <span>
                        {isBn
                          ? `তীব্রতা ${formatBanglaDigits(severity)}/১০`
                          : `Sev ${severity}/10`}
                      </span>
                    </span>
                  )}

                  {duration !== undefined && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                      <Clock className="size-3" />
                      <span>
                        {duration >= 24
                          ? isBn
                            ? `${formatBanglaDigits(Math.round(duration / 24))} দিন`
                            : `${Math.round(duration / 24)}d`
                          : isBn
                          ? `${formatBanglaDigits(duration)} ঘণ্টা`
                          : `${duration}h`}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Absent Symptoms Muted Row */}
      {absentSymptoms.length > 0 && (
        <div className="rounded-xl border border-ink-200 dark:border-ink-800 bg-ink-50/60 dark:bg-ink-900/40 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-600 dark:text-ink-400">
            <X className="size-3.5 text-ink-400" />
            <span>{isBn ? "অনুপস্থিত লক্ষণ:" : "Absent Symptoms:"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {absentSymptoms.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-background text-ink-500 border border-ink-200 dark:border-ink-800 line-through decoration-ink-300"
              >
                {getSymptomName(tag)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 3. Not Sure Symptoms Marked Row */}
      {notSureSymptoms.length > 0 && (
        <div className="rounded-xl border border-amber-200/50 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <HelpCircle className="size-3.5 text-amber-600" />
            <span>{isBn ? "অনিশ্চিত লক্ষণ:" : "Uncertain Symptoms:"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {notSureSymptoms.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-amber-100/60 text-amber-900 border border-amber-300 dark:bg-amber-900/40 dark:text-amber-200"
              >
                <span>{getSymptomName(tag)}</span>
                <span className="text-2xs opacity-70">({isBn ? "অনিশ্চিত" : "Unsure"})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
