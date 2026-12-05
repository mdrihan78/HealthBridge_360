"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";
import { BigChoiceButton } from "@/components/ui/big-choice-button";
import { pickLang } from "@/lib/i18n";
import type { QuestionNode, QuestionOption } from "../types";

interface SingleChoiceStepProps {
  nodeId: string;
  node: QuestionNode;
  locale: "bn" | "en";
  currentSelectedOptionId?: string;
  onSelectOption: (option: QuestionOption) => void;
  onNotSure: () => void;
}

export function SingleChoiceStep({
  node,
  locale,
  currentSelectedOptionId,
  onSelectOption,
  onNotSure,
}: SingleChoiceStepProps) {
  const isBn = locale === "bn";
  const questionText = pickLang(node.text, locale);
  const helpText = pickLang(node.help, locale);
  const options = node.options || [];

  // Separate regular options and not_sure option if modeled in node
  const standardOptions = options.filter((opt: QuestionOption) => !opt.not_sure);
  const explicitNotSureOption = options.find((opt: QuestionOption) => opt.not_sure);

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

      <div className="space-y-3" role="radiogroup" aria-label={questionText}>
        {standardOptions.map((opt: QuestionOption) => {
          const isSelected = currentSelectedOptionId === opt.id;
          const label = pickLang(opt.label, locale);

          return (
            <BigChoiceButton
              key={opt.id}
              selected={isSelected}
              onClick={() => onSelectOption(opt)}
              label={label}
              className="transition-transform active:scale-[0.98]"
            />
          );
        })}

        {/* Visible Not Sure option (CONTRACT §6 & §3: every question has a visible Not Sure) */}
        <div className="pt-2">
          <BigChoiceButton
            notSure={true}
            selected={explicitNotSureOption && currentSelectedOptionId === explicitNotSureOption.id}
            onClick={() => {
              if (explicitNotSureOption) {
                onSelectOption(explicitNotSureOption);
              } else {
                onNotSure();
              }
            }}
            label={
              explicitNotSureOption
                ? pickLang(explicitNotSureOption.label, locale)
                : isBn
                ? "নিশ্চিত নই / জানি না"
                : "Not sure / Unclear"
            }
            description={
              isBn
                ? "স্পষ্ট মনে না থাকলে বা বুঝতে অসুবিধা হলে বেছে নিন"
                : "Select if you are uncertain or don't know"
            }
            className="border-dashed"
          />
        </div>
      </div>
    </div>
  );
}
