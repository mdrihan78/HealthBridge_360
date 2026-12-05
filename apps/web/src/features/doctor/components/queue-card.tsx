"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, Sparkles, ChevronRight, AlertCircle } from "lucide-react";
import { TriageBadge } from "@/components/ui/triage-badge";
import type { CaseItem } from "../types";
import { SYMPTOMS_LOOKUP } from "../mocks/mock-data";
import { formatBanglaDigits } from "@/lib/i18n";

export interface QueueCardProps {
  item: CaseItem;
  locale?: "bn" | "en";
}

function emptySubscribe(): () => void {
  return () => {};
}

function getClientTime(): number {
  return Date.now();
}

function getServerTime(): number {
  return 0;
}

export function QueueCard({ item, locale = "bn" }: QueueCardProps) {
  const isBn = locale === "bn";
  const isRed = item.urgency === "red";
  const isYellow = item.urgency === "yellow";

  // Pure, hydration-safe timestamp subscription without calling setState in effects
  const now = React.useSyncExternalStore(emptySubscribe, getClientTime, getServerTime);

  // Compute relative waiting time safely
  const waitingTimeText = React.useMemo(() => {
    if (!now) {
      return isBn ? "কিছুক্ষণ আগে" : "Just now";
    }
    const elapsedMinutes = Math.max(
      1,
      Math.floor((now - new Date(item.created_at).getTime()) / (1000 * 60))
    );
    if (elapsedMinutes < 60) {
      return isBn
        ? `${formatBanglaDigits(elapsedMinutes)} মিনিট আগে`
        : `${elapsedMinutes}m ago`;
    }
    const elapsedHours = Math.floor(elapsedMinutes / 60);
    return isBn
      ? `${formatBanglaDigits(elapsedHours)} ঘণ্টা আগে`
      : `${elapsedHours}h ago`;
  }, [item.created_at, isBn, now]);

  // Format patient first name and demographic summary
  const patientDisplayName = item.patient?.first_name || item.patient?.full_name?.split(" ")[0] || "Patient";
  const patientAge = item.patient?.age;
  const patientSex = item.patient?.sex;

  const tokenNumber = item.id.includes("001")
    ? "A-01"
    : item.id.includes("002")
    ? "A-02"
    : item.id.includes("003")
    ? "A-03"
    : item.id.includes("004")
    ? "A-04"
    : `A-${item.id.slice(-2)}`;

  const demoText = React.useMemo(() => {
    const parts: string[] = [];
    if (patientAge !== undefined) {
      parts.push(isBn ? `${formatBanglaDigits(patientAge)} বছর` : `${patientAge}y`);
    }
    if (patientSex) {
      if (isBn) {
        parts.push(patientSex === "male" ? "পুরুষ" : patientSex === "female" ? "মহিলা" : "অন্যান্য");
      } else {
        parts.push(patientSex === "male" ? "M" : patientSex === "female" ? "F" : "O");
      }
    }
    return parts.length > 0 ? parts.join(", ") : "";
  }, [patientAge, patientSex, isBn]);

  // Top symptoms localized
  const topSymptoms = item.symptoms.slice(0, 3).map((tag) => {
    const lookup = SYMPTOMS_LOOKUP[tag];
    return lookup ? (isBn ? lookup.bn : lookup.en) : tag.replace(/_/g, " ");
  });

  return (
    <Link
      href={`/doctor/cases/${item.id}`}
      className={`group relative block rounded-2xl border transition-all duration-200 bg-card p-4 md:p-5 shadow-2xs hover:shadow-md ${
        isRed
          ? "border-red-500/40 hover:border-red-500 bg-red-50/20 dark:bg-red-950/10 ring-1 ring-red-500/20"
          : isYellow
          ? "border-amber-500/40 hover:border-amber-500 bg-amber-50/15 dark:bg-amber-950/10"
          : "border-teal-600/15 hover:border-teal-600/40 bg-card hover:bg-teal-50/20 dark:hover:bg-teal-950/10"
      }`}
    >
      {/* Subtle pulse ring for red emergency cases */}
      {isRed && (
        <span className="absolute -top-1 -right-1 flex size-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full size-3 bg-red-500" />
        </span>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Triage + Patient basic identity */}
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Queue Token Badge */}
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-teal-700 text-white shadow-2xs">
              {isBn ? `টোকেন #${formatBanglaDigits(tokenNumber)}` : `Token #${tokenNumber}`}
            </span>

            <TriageBadge level={item.urgency} locale={locale} size="sm" />

            {/* Status chip */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                item.status === "completed"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                  : item.status === "in_review"
                  ? "bg-teal-50 text-teal-800 border-teal-300 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800"
                  : "bg-ink-100 text-ink-700 border-ink-200 dark:bg-ink-800 dark:text-ink-200 dark:border-ink-700"
              }`}
            >
              {item.status === "completed"
                ? isBn
                  ? "সম্পন্ন"
                  : "Completed"
                : item.status === "in_review"
                ? isBn
                  ? "পর্যালোচনাধীন"
                  : "In Review"
                : isBn
                ? "নতুন কেস"
                : "New"}
            </span>

            {/* Waiting time */}
            <div className="flex items-center gap-1 text-xs text-ink-500 dark:text-ink-400">
              <Clock className="size-3.5" />
              <span>{waitingTimeText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <h3 className="text-base md:text-lg font-bold text-ink-900 dark:text-ink-50 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
              {patientDisplayName}
            </h3>
            {demoText && (
              <span className="text-xs md:text-sm font-medium text-ink-500 dark:text-ink-400">
                ({demoText})
              </span>
            )}
          </div>
        </div>

        {/* Right: Brief status indicator + action arrow */}
        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
          {item.brief_status === "ready" ? (
            <div className="flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-full border border-teal-600/20">
              <Sparkles className="size-3 text-teal-600 dark:text-teal-400" />
              <span>{isBn ? "ব্রিফ প্রস্তুত" : "Brief Ready"}</span>
            </div>
          ) : item.brief_status === "pending" ? (
            <div className="flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-600/20">
              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>{isBn ? "ব্রিফ তৈরি হচ্ছে..." : "Preparing brief..."}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs font-medium text-ink-500 bg-ink-100 dark:bg-ink-800 px-2.5 py-1 rounded-full">
              <AlertCircle className="size-3" />
              <span>{isBn ? "ব্রিফ মুলতবি" : "Brief Pending"}</span>
            </div>
          )}

          <div className="flex size-9 items-center justify-center rounded-xl bg-ink-100 group-hover:bg-teal-600 text-ink-500 group-hover:text-white transition-all dark:bg-ink-800">
            <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>

      {/* Symptoms tags */}
      <div className="mt-3 pt-3 border-t border-ink-100 dark:border-ink-800/80">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-ink-500 dark:text-ink-400 mr-1">
            {isBn ? "প্রধান লক্ষণ:" : "Chief Complaints:"}
          </span>
          {topSymptoms.map((sym, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-teal-50 text-teal-900 border border-teal-600/15 dark:bg-teal-950/40 dark:text-teal-200"
            >
              {sym}
            </span>
          ))}
          {item.symptoms.length > 3 && (
            <span className="text-xs text-ink-500 font-medium">
              +{isBn ? formatBanglaDigits(item.symptoms.length - 3) : item.symptoms.length - 3}{" "}
              {isBn ? "আরও" : "more"}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
