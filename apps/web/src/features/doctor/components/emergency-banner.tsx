"use client";

import * as React from "react";
import { AlertOctagon, AlertTriangle, ArrowRight } from "lucide-react";
import type { RedFlagRuleItem, UrgencyLevel } from "../types";

export interface EmergencyBannerProps {
  urgency: UrgencyLevel;
  redFlags: RedFlagRuleItem[];
  locale?: "bn" | "en";
}

export function EmergencyBanner({
  urgency,
  redFlags,
  locale = "bn",
}: EmergencyBannerProps) {
  const isBn = locale === "bn";

  if (urgency === "green") {
    return null;
  }

  const isRed = urgency === "red";
  const firstFlag = redFlags[0];
  const title = firstFlag
    ? (isBn ? firstFlag.message?.bn || firstFlag.message?.en : firstFlag.message?.en)
    : (isRed
        ? (isBn ? "জরুরি মূল্যায়ন প্রয়োজন" : "Emergency evaluation needed")
        : (isBn ? "বিশেষ পর্যবেক্ষণ প্রয়োজন" : "Attention needed"));

  const actionText = isRed
    ? (isBn ? "পদক্ষেপ: আইভি অ্যাক্সেস ও জরুরি রেফারাল বিবেচনা করুন।" : "Action: Secure IV access & emergency referral.")
    : (isBn ? "পদক্ষেপ: ইতিহাস ও লক্ষণভিত্তিক চিকিৎসা দিন।" : "Action: Review history & prescribe targeted care.");

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 transition-all shadow-xs ${
        isRed
          ? "border-red-500/40 bg-red-500/10 text-red-950 dark:text-red-100"
          : "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100"
      }`}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-white ${
              isRed ? "bg-red-600" : "bg-amber-600"
            }`}
          >
            {isRed ? <AlertOctagon className="size-5" /> : <AlertTriangle className="size-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider text-white ${
                  isRed ? "bg-red-600" : "bg-amber-600"
                }`}
              >
                {isRed ? (isBn ? "জরুরি সতর্কতা" : "Red Emergency") : (isBn ? "সতর্কতা" : "Attention")}
              </span>
            </div>
            <p className="font-bold text-sm mt-0.5 text-foreground leading-snug">{title}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/80 pl-12 sm:pl-0">
          <ArrowRight className="size-3.5 shrink-0" />
          <span>{actionText}</span>
        </div>
      </div>
    </div>
  );
}
