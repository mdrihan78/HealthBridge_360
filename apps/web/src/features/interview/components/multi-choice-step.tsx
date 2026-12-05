"use client";

import * as React from "react";
import { ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BigChoiceButton } from "@/components/ui/big-choice-button";
import { pickLang } from "@/lib/i18n";
import type { QuestionNode, QuestionOption } from "../types";

interface MultiChoiceStepProps {
  nodeId: string;
  node: QuestionNode;
  locale: "bn" | "en";
  initialSelectedOptionIds?: string[];
  onSubmit: (selectedOptionIds: string[]) => void;
  onNotSure: () => void;
}

export function MultiChoiceStep({
  node,
  locale,
  initialSelectedOptionIds = [],
  onSubmit,
  onNotSure,
}: MultiChoiceStepProps) {
  const isBn = locale === "bn";
  const questionText = pickLang(node.text, locale);
  const helpText = pickLang(node.help, locale);
  const options = node.options || [];

  const [selectedIds, setSelectedIds] = React.useState<string[]>(
    initialSelectedOptionIds
  );
  const [isNoneSelected, setIsNoneSelected] = React.useState(false);

  const toggleOption = (optId: string) => {
    setIsNoneSelected(false);
    setSelectedIds((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
    );
  };

  const handleNoneSelected = () => {
    setIsNoneSelected(true);
    setSelectedIds([]);
  };

  const canContinue = selectedIds.length > 0 || isNoneSelected;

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
          const isSelected = selectedIds.includes(opt.id);
          const label = pickLang(opt.label, locale);

          return (
            <BigChoiceButton
              key={opt.id}
              selected={isSelected}
              onClick={() => toggleOption(opt.id)}
              label={label}
              className="transition-transform active:scale-[0.98]"
            />
          );
        })}

        {/* None option */}
        {(node.none_option || true) && (
          <BigChoiceButton
            selected={isNoneSelected}
            onClick={handleNoneSelected}
            label={isBn ? "উপরের কোনোটিই নয়" : "None of the above"}
            description={
              isBn
                ? "আমার এই লক্ষণগুলোর একটিও নেই"
                : "I am not experiencing any of these symptoms"
            }
            className="border-dashed"
          />
        )}

        {/* Visible Not sure option */}
        <BigChoiceButton
          notSure={true}
          onClick={onNotSure}
          label={isBn ? "নিশ্চিত নই / জানি না" : "Not sure / Unclear"}
          className="border-dashed"
        />
      </div>

      <div className="pt-4">
        <Button
          onClick={() => onSubmit(selectedIds)}
          disabled={!canContinue}
          size="lg"
          className="w-full min-h-[56px] text-base font-bold gap-2 rounded-2xl shadow-sm cursor-pointer"
        >
          <span>{isBn ? "চালিয়ে যান" : "Continue"}</span>
          <ArrowRight className="size-5" />
        </Button>
      </div>
    </div>
  );
}
