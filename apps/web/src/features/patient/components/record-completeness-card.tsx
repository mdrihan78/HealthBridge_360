"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, ShieldCheck, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "next-intl";

export interface RecordCompletenessCardProps {
  percent: number;
  suggestions: Array<{
    id: string;
    labelEn: string;
    labelBn: string;
    weight: number;
    href: string;
  }>;
  className?: string;
}

export function RecordCompletenessCard({
  percent,
  suggestions,
  className = "",
}: RecordCompletenessCardProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const isComplete = percent >= 95;

  return (
    <div
      className={`rounded-2xl border border-teal-100 dark:border-teal-900/60 bg-gradient-to-br from-teal-50/50 via-white to-teal-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 p-5 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-teal-600/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-400 flex items-center justify-center">
            {isComplete ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "স্বাস্থ্য রেকর্ডের পূর্ণতা" : "Health Record Completeness"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isComplete
                ? isBn
                  ? "আপনার রেকর্ড সম্পূর্ণ এবং ডাক্তারের পর্যালোচনার জন্য প্রস্তুত"
                  : "Your record is comprehensive and fully verified"
                : isBn
                ? "রেকর্ড যত পূর্ণ হবে, ডাক্তার তত নির্ভুল পরামর্শ দিতে পারবেন"
                : "More complete records help doctors advise you better"}
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-extrabold text-teal-700 dark:text-teal-400">
            {isBn ? `${percent}%` : `${percent}%`}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <Progress value={percent} className="h-2.5 bg-teal-100 dark:bg-teal-950" />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>{isBn ? "শুরু" : "Basic"}</span>
          <span>{isBn ? "পূর্ণাঙ্গ রেকর্ড" : "Fully Complete"}</span>
        </div>
      </div>

      {!isComplete && suggestions.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-teal-100/60 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "রেকর্ড সমৃদ্ধ করার পরামর্শ:" : "Suggested steps to reach 100%:"}
          </p>
          <div className="space-y-1.5">
            {suggestions.slice(0, 3).map((sug) => (
              <Link
                key={sug.id}
                href={sug.href}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700/60 hover:border-teal-300 dark:hover:border-teal-700 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200">
                  <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                    +{sug.weight}%
                  </span>
                  <span>{isBn ? sug.labelBn : sug.labelEn}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {isComplete && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-600/10 text-teal-800 dark:text-teal-200 text-xs font-medium">
          <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
          <span>
            {isBn
              ? "অভিনন্দন! আপনার স্বাস্থ্য রেকর্ড ১০০% পূর্ণ।"
              : "Great job! Your health profile is in excellent shape."}
          </span>
        </div>
      )}
    </div>
  );
}
