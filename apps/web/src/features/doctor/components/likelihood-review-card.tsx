"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import type { LikelihoodItem, DecisionKind } from "../types";

export interface LikelihoodReviewCardProps {
  likelihoods?: LikelihoodItem[];
  onSelectAction?: (diseaseSlug: string, kind: DecisionKind) => void;
  selectedDiseaseSlug?: string | null;
  locale?: "bn" | "en";
}

/**
 * GOLDEN UPDATE: LikelihoodReviewCard is permanently disabled for physician review.
 * Doctors receive objective clinical briefing only without disease suggestions or percentage rankings,
 * preventing cognitive anchoring bias. Likelihood statistics are restricted to Admin AI Stats.
 */
export function LikelihoodReviewCard({
  locale = "bn",
}: LikelihoodReviewCardProps) {
  const isBn = locale === "bn";

  return (
    <div className="rounded-2xl border border-teal-600/20 bg-teal-50/40 dark:bg-teal-950/20 p-4.5 flex items-start gap-3.5 shadow-2xs">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-2xs">
        <CheckCircle2 className="size-5" />
      </div>
      <div className="space-y-1 text-xs text-teal-950 dark:text-teal-100">
        <h4 className="font-bold text-sm">
          {isBn ? "স্বাধীন ক্লিনিক্যাল রোগ নির্ণয় (Zero Bias)" : "Physician Clinical Autonomy (Zero Bias)"}
        </h4>
        <p className="text-teal-900/80 dark:text-teal-200/80 leading-relaxed">
          {isBn
            ? "এআই কোনো রোগের নাম বা আনুমানিক শতকরা হার সাজেস্ট করে না। এটি শুধুমাত্র লক্ষণ ও পূর্ববর্তী রেকর্ডের সারসংক্ষেপ তুলে ধরে। আপনার নিজস্ব ক্লিনিক্যাল অভিজ্ঞতা অনুযায়ী স্বাধীনভাবে রোগ নির্ণয় করুন।"
            : "AI provides objective clinical briefing only and does not suggest disease names or likelihood percentages to avoid anchoring bias. Formulate and record your independent diagnosis in the decision panel."}
        </p>
      </div>
    </div>
  );
}
