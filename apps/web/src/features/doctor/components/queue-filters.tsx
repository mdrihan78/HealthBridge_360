"use client";

import * as React from "react";
import { Search, Volume2, VolumeX, Filter, X } from "lucide-react";
import type { UrgencyLevel, CaseStatus } from "../types";

export interface QueueFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedUrgency: UrgencyLevel | "all";
  onUrgencyChange: (urgency: UrgencyLevel | "all") => void;
  selectedStatus: CaseStatus | "all";
  onStatusChange: (status: CaseStatus | "all") => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  locale?: "bn" | "en";
}

export function QueueFilters({
  searchQuery,
  onSearchChange,
  selectedUrgency,
  onUrgencyChange,
  selectedStatus,
  onStatusChange,
  soundEnabled,
  onToggleSound,
  locale = "bn",
}: QueueFiltersProps) {
  const isBn = locale === "bn";

  return (
    <div className="space-y-3 bg-card p-4 rounded-2xl border border-teal-600/15 shadow-2xs">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              isBn
                ? "রোগীর নাম বা লক্ষণ লিখে খুঁজুন..."
                : "Search by patient name or symptom..."
            }
            className="w-full h-11 pl-10 pr-9 rounded-xl border border-teal-600/20 bg-background text-sm text-ink-900 dark:text-ink-100 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 dark:hover:text-ink-200"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Audio Alert Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? (isBn ? "সাউন্ড বন্ধ করুন" : "Mute audio") : (isBn ? "সাউন্ড চালু করুন" : "Enable sound")}
          className={`flex items-center justify-center gap-2 h-11 px-4 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
            soundEnabled
              ? "bg-teal-50 border-teal-600/30 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
              : "bg-ink-100/60 border-ink-200 text-ink-600 dark:bg-ink-800/60 dark:border-ink-700 dark:text-ink-400"
          }`}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="size-4 text-teal-600 dark:text-teal-400" />
              <span>{isBn ? "জরুরি শব্দ: চালু" : "Alert Chime: ON"}</span>
            </>
          ) : (
            <>
              <VolumeX className="size-4" />
              <span>{isBn ? "জরুরি শব্দ: বন্ধ" : "Alert Chime: OFF"}</span>
            </>
          )}
        </button>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-ink-100 dark:border-ink-800/60">
        {/* Urgency Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-ink-500 dark:text-ink-400 mr-1 flex items-center gap-1">
            <Filter className="size-3" />
            {isBn ? "জরুরিতা:" : "Urgency:"}
          </span>
          <button
            type="button"
            onClick={() => onUrgencyChange("all")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              selectedUrgency === "all"
                ? "bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900"
                : "bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
            }`}
          >
            {isBn ? "সকল" : "All"}
          </button>
          <button
            type="button"
            onClick={() => onUrgencyChange("red")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
              selectedUrgency === "red"
                ? "bg-red-600 text-white shadow-xs"
                : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800"
            }`}
          >
            <span className="size-1.5 rounded-full bg-red-500" />
            {isBn ? "লাল (জরুরি)" : "Red (Emergency)"}
          </button>
          <button
            type="button"
            onClick={() => onUrgencyChange("yellow")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
              selectedUrgency === "yellow"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800"
            }`}
          >
            <span className="size-1.5 rounded-full bg-amber-500" />
            {isBn ? "হলুদ (মনোযোগ)" : "Yellow"}
          </button>
          <button
            type="button"
            onClick={() => onUrgencyChange("green")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
              selectedUrgency === "green"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800"
            }`}
          >
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {isBn ? "সবুজ (সাধারণ)" : "Green"}
          </button>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-ink-500 dark:text-ink-400 mr-1">
            {isBn ? "অবস্থা:" : "Status:"}
          </span>
          <button
            type="button"
            onClick={() => onStatusChange("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedStatus === "all"
                ? "bg-teal-600 text-white font-semibold"
                : "text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
            }`}
          >
            {isBn ? "সব" : "All"}
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("new")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedStatus === "new"
                ? "bg-teal-600 text-white font-semibold"
                : "text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
            }`}
          >
            {isBn ? "নতুন" : "New"}
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("in_review")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedStatus === "in_review"
                ? "bg-teal-600 text-white font-semibold"
                : "text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
            }`}
          >
            {isBn ? "পর্যালোচনাধীন" : "In Review"}
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("completed")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedStatus === "completed"
                ? "bg-teal-600 text-white font-semibold"
                : "text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
            }`}
          >
            {isBn ? "সম্পন্ন" : "Completed"}
          </button>
        </div>
      </div>
    </div>
  );
}
