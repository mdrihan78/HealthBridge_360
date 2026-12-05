"use client";

import * as React from "react";
import { Check, X, HelpCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BigChoiceButton } from "@/components/ui/big-choice-button";
import { pickLang } from "@/lib/i18n";
import type { FollowupQuestion } from "../types";

interface FollowupStepProps {
  question: FollowupQuestion;
  locale: "bn" | "en";
  followupNumber: number;
  maxFollowups?: number;
  onAnswer: (choice: "yes" | "no" | "ns") => void;
  onSkip: () => void;
}

export function FollowupStep({
  question,
  locale,
  followupNumber,
  maxFollowups = 4,
  onAnswer,
  onSkip,
}: FollowupStepProps) {
  const isBn = locale === "bn";
  const questionText = pickLang(question.text, locale);

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-primary dark:bg-teal-950/60 dark:text-teal-300">
          <Sparkles className="size-3.5" />
          <span>
            {isBn
              ? `ক্লিনিক্যাল স্পষ্টীকরণ প্রশ্ন (${followupNumber}/${maxFollowups})`
              : `Clinical clarification (${followupNumber}/${maxFollowups})`}
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
          {questionText}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isBn
            ? "ডাক্তারকে স্পষ্ট তথ্য দিতে কয়েকটি দ্রুত অতিরিক্ত প্রশ্ন:"
            : "A quick clarification to help your doctor assess the condition:"}
        </p>
      </div>

      <div className="space-y-3">
        <BigChoiceButton
          onClick={() => onAnswer("yes")}
          label={isBn ? "হ্যাঁ, এই সমস্যা আছে" : "Yes, I have this"}
          icon={<Check className="size-5 text-emerald-600" />}
          className="border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-emerald-900"
        />

        <BigChoiceButton
          onClick={() => onAnswer("no")}
          label={isBn ? "না, এই সমস্যা নেই" : "No, I do not have this"}
          icon={<X className="size-5 text-muted-foreground" />}
          className="hover:border-primary/50"
        />

        <BigChoiceButton
          notSure={true}
          onClick={() => onAnswer("ns")}
          label={isBn ? "নিশ্চিত নই / জানি না" : "Not sure / Uncertain"}
          icon={<HelpCircle className="size-5 text-muted-foreground" />}
          className="border-dashed"
        />
      </div>

      <div className="pt-2 text-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSkip}
          className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {isBn ? "অতিরিক্ত প্রশ্ন এড়িয়ে পর্যালোচনায় যান" : "Skip remaining questions and review"}
        </Button>
      </div>
    </div>
  );
}
