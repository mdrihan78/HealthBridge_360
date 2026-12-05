"use client";

import * as React from "react";
import { Clock, HelpCircle } from "lucide-react";
import { BigChoiceButton } from "@/components/ui/big-choice-button";
import { pickLang } from "@/lib/i18n";
import type { QuestionNode, QuestionOption } from "../types";

interface DurationStepProps {
  nodeId: string;
  node: QuestionNode;
  locale: "bn" | "en";
  currentSelectedOptionId?: string;
  onSelectOption: (option: QuestionOption) => void;
  onNotSure: () => void;
}

export function DurationStep({
  node,
  locale,
  currentSelectedOptionId,
  onSelectOption,
  onNotSure,
}: DurationStepProps) {
  const isBn = locale === "bn";
  const questionText = pickLang(node.text, locale);
  const helpText = pickLang(node.help, locale);
  const options = node.options || [];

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

      <div className="space-y-3">
        {options.map((opt: QuestionOption) => {
          const isSelected = currentSelectedOptionId === opt.id;
          const label = pickLang(opt.label, locale);

          return (
            <BigChoiceButton
              key={opt.id}
              selected={isSelected}
              onClick={() => onSelectOption(opt)}
              label={label}
              icon={<Clock className="size-5" />}
              className="transition-transform active:scale-[0.98]"
            />
          );
        })}

        {/* Visible Not sure option */}
        <div className="pt-2">
          <BigChoiceButton
            notSure={true}
            onClick={onNotSure}
            label={isBn ? "সময়কাল নিশ্চিত মনে নেই" : "Not sure how long"}
            description={
              isBn
                ? "ঠিক কতক্ষণ বা কতদিন ধরে হচ্ছে স্পষ্ট মনে না থাকলে বেছে নিন"
                : "Select if you are unsure about the duration"
            }
            className="border-dashed"
          />
        </div>
      </div>
    </div>
  );
}
