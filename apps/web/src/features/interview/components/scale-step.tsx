"use client";

import * as React from "react";
import { ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BigChoiceButton } from "@/components/ui/big-choice-button";
import { localizeNumber, pickLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { QuestionNode } from "../types";

interface ScaleStepProps {
  nodeId: string;
  node: QuestionNode;
  locale: "bn" | "en";
  initialValue?: number;
  onConfirm: (value: number) => void;
  onNotSure: () => void;
}

export function ScaleStep({
  node,
  locale,
  initialValue = 5,
  onConfirm,
  onNotSure,
}: ScaleStepProps) {
  const isBn = locale === "bn";
  const [value, setValue] = React.useState<number>(initialValue);

  const min = node.min ?? 1;
  const max = node.max ?? 10;
  const questionText = pickLang(node.text, locale);
  const helpText = pickLang(node.help, locale);

  const getFeedback = (val: number) => {
    if (val <= 3) {
      return {
        face: "😊",
        label: isBn ? "মৃদু / সহনশীল" : "Mild / Tolerable",
        bgClass: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300",
        pillActive: "bg-emerald-600 text-white border-emerald-700",
        accentColor: "#1E9E5A",
      };
    }
    if (val <= 6) {
      return {
        face: "😐",
        label: isBn ? "মাঝারি কষ্টকর" : "Moderate Discomfort",
        bgClass: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300",
        pillActive: "bg-amber-600 text-white border-amber-700",
        accentColor: "#E8A200",
      };
    }
    return {
      face: "😣",
      label: isBn ? "চরম তীব্র / অসহনীয়" : "Severe / Unbearable",
      bgClass: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300",
      pillActive: "bg-rose-600 text-white border-rose-700",
      accentColor: "#D93636",
    };
  };

  const feedback = getFeedback(value);
  const scaleNumbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-left">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
          {questionText}
        </h2>
        {helpText && (
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <HelpCircle className="size-4 shrink-0 text-primary" />
            <span>{helpText}</span>
          </p>
        )}
      </div>

      {/* Visual Feedback Display Card */}
      <div
        className={cn(
          "rounded-3xl border-2 p-6 text-center transition-all duration-200 shadow-sm",
          feedback.bgClass
        )}
      >
        <div className="flex flex-col items-center justify-center gap-2">
          <span className="text-5xl select-none" role="img" aria-label="pain rating face">
            {feedback.face}
          </span>
          <div className="text-4xl font-black tracking-tight pt-1">
            {localizeNumber(value, locale)}
            <span className="text-xl font-normal text-muted-foreground">/{localizeNumber(max, locale)}</span>
          </div>
          <div className="text-sm font-bold uppercase tracking-wider">
            {feedback.label}
          </div>
        </div>
      </div>

      {/* Large Slider */}
      <div className="space-y-4 px-2">
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="w-full h-3 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
          aria-label={questionText}
        />

        {/* 1-10 Pill grid for quick 1-tap selection on mobile */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-2">
          {scaleNumbers.map((num) => {
            const isSelected = value === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setValue(num)}
                className={cn(
                  "flex h-12 items-center justify-center rounded-xl border-2 text-sm font-bold transition-all cursor-pointer",
                  isSelected
                    ? feedback.pillActive
                    : "border-border bg-card hover:bg-muted text-foreground"
                )}
              >
                {localizeNumber(num, locale)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-3 pt-2">
        <Button
          onClick={() => onConfirm(value)}
          size="lg"
          className="w-full min-h-[56px] text-base font-bold gap-2 rounded-2xl shadow-sm cursor-pointer"
        >
          <span>{isBn ? "নিশ্চিত করে এগিয়ে যান" : "Confirm and Next"}</span>
          <ArrowRight className="size-5" />
        </Button>

        <BigChoiceButton
          notSure={true}
          onClick={onNotSure}
          label={isBn ? "তীব্রতা স্পষ্ট বুঝতে পারছি না" : "Not sure of severity"}
          className="border-dashed"
        />
      </div>
    </div>
  );
}
