"use client";

import * as React from "react";
import { PatientStory } from "../types";
import { BookOpen, Sparkles, UserCheck } from "lucide-react";
import { useLocale } from "next-intl";

export interface PatientStoryCardProps {
  story: PatientStory | null;
  className?: string;
}

export function PatientStoryCard({ story, className = "" }: PatientStoryCardProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  if (!story || !story.story_text) {
    return (
      <div
        className={`rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center bg-slate-50/50 dark:bg-slate-950/30 ${className}`}
      >
        <BookOpen className="h-8 w-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {isBn ? "কোনো রোগী সারাংশ এখনও প্রস্তুত হয়নি" : "No Doctor Story Available Yet"}
        </h4>
        <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-1">
          {isBn
            ? "আপনার নির্ধারিত চিকিৎসক আপনার পূর্বের রেকর্ড পর্যালোচনা করে একটি বিস্তারিত স্বাস্থ্য সারাংশ প্রস্তুত করবেন।"
            : "Your allocated doctor will summarize your lifelong health history after your initial consultation."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-teal-100 dark:border-teal-900/60 bg-gradient-to-br from-teal-50/40 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 p-5 shadow-sm space-y-3 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-teal-600/10 text-teal-600 flex items-center justify-center">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "চিকিৎসকের লিখিত স্বাস্থ্য সারাংশ" : "Doctor's Patient Story"}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isBn
                ? `সংকলিত: ${new Date(story.generated_at).toLocaleDateString(isBn ? "bn-BD" : "en-US")}`
                : `Compiled on ${new Date(story.generated_at).toLocaleDateString("en-US")}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-100/80 dark:bg-teal-950 text-teal-800 dark:text-teal-300 text-[11px] font-medium border border-teal-200 dark:border-teal-800">
          <UserCheck className="h-3 w-3" />
          <span>{isBn ? "চিকিৎসক দ্বারা যাচাইকৃত" : "Doctor Verified"}</span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed shadow-sm">
        {story.story_text}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Sparkles className="h-3 w-3 text-teal-600 shrink-0" />
        <span>
          {isBn
            ? "এই সারাংশটি চিকিৎসক প্রস্তুত করেছেন যাতে কোনো নতুন ডাক্তার দ্রুত আপনার অতীত স্বাস্থ্য ইতিহাস বুঝতে পারেন।"
            : "This clinical narrative is maintained by your doctor for seamless care coordination."}
        </span>
      </div>
    </div>
  );
}
