"use client";

import * as React from "react";
import {
  Send,
  Eye,
  EyeOff,
  Edit2,
  Stethoscope,
  ShieldCheck,
  AlertTriangle,
  RotateCw,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { localizeNumber } from "@/lib/i18n";
import { MOCK_SYMPTOMS_CATALOG } from "../mocks/mock-interview-api";
import type { AnswerItem, DerivedSymptomData } from "../types";

interface ReviewStepProps {
  locale: "bn" | "en";
  derived: DerivedSymptomData;
  answers: AnswerItem[];
  doctorName: string | null;
  doctorSpecialty: string | null;
  freeNote: string;
  isSubmitting: boolean;
  submissionError: string | null;
  onFreeNoteChange: (note: string) => void;
  onJumpToEdit: (nodeId: string) => void;
  onSubmit: () => void;
  onRetry: () => void;
}

export function ReviewStep({
  locale,
  derived,
  answers,
  doctorName,
  doctorSpecialty,
  freeNote,
  isSubmitting,
  submissionError,
  onFreeNoteChange,
  onJumpToEdit,
  onSubmit,
  onRetry,
}: ReviewStepProps) {
  const isBn = locale === "bn";
  const [unmaskedTags, setUnmaskedTags] = React.useState<Set<string>>(new Set());

  const toggleMask = (tag: string) => {
    setUnmaskedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  };

  const getSymptomLabel = (tag: string) => {
    const item = MOCK_SYMPTOMS_CATALOG[tag];
    if (!item) {
      // Fallback formatting for any uncataloged tag
      return tag.replace(/_/g, " ");
    }
    return isBn ? item.name_bn : item.name_en;
  };

  const isTagSensitive = (tag: string) => {
    return Boolean(MOCK_SYMPTOMS_CATALOG[tag]?.is_sensitive);
  };

  // Find node_id responsible for a given symptom to allow editing
  const findNodeForSymptom = (symptomTag: string): string | null => {
    for (const ans of answers) {
      if (ans.node_id === `followup:${symptomTag}`) {
        return ans.node_id;
      }
      // Return first answering node
      if (ans.node_id && !ans.node_id.startsWith("followup:") && ans.node_id !== "free_note") {
        return ans.node_id;
      }
    }
    return null;
  };

  return (
    <div className="space-y-6 text-left">
      <div className="space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {isBn ? "আপনার উত্তরগুলো পর্যালোচনা করুন" : "Review Your Answers"}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isBn
            ? "ডাক্তারকে পাঠানোর আগে চিহ্নিত লক্ষণসমূহ যাচাই করে নিন। আপনি যেকোনো তথ্য সংশোধন করতে পারেন।"
            : "Please review what you reported before submitting to your allocated physician."}
        </p>
      </div>

      {/* Reported Symptoms List */}
      <Card className="rounded-2xl border-border bg-card shadow-2xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              {isBn ? "উপস্থিত লক্ষণসমূহ" : "Reported Symptoms"}
            </h3>
            <span className="text-xs font-semibold text-primary">
              {localizeNumber(derived.symptoms.length, locale)} {isBn ? "টি লক্ষণ" : "symptoms"}
            </span>
          </div>

          {derived.symptoms.length === 0 ? (
            <div className="py-4 text-center text-sm text-muted-foreground">
              {isBn
                ? "কোনো সুনির্দিষ্ট লক্ষণ ইতিবাচক হিসেবে চিহ্নিত হয়নি।"
                : "No specific symptoms were flagged as present."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {derived.symptoms.map((tag: string) => {
                const sensitive = isTagSensitive(tag);
                const isMasked = sensitive && !unmaskedTags.has(tag);
                const context = derived.symptom_context[tag];
                const editingNodeId = findNodeForSymptom(tag);

                return (
                  <div
                    key={tag}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/30 p-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {isMasked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                            <EyeOff className="size-3" />
                            <span>
                              {isBn ? "সংবেদনশীল শারীরিক তথ্য (গোপন)" : "Sensitive clinical symptom (hidden)"}
                            </span>
                          </span>
                        ) : (
                          <span className="text-sm font-semibold text-foreground">
                            {getSymptomLabel(tag)}
                          </span>
                        )}

                        {sensitive && (
                          <button
                            type="button"
                            onClick={() => toggleMask(tag)}
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                          >
                            {isMasked ? (
                              <>
                                <Eye className="size-3" />
                                <span>{isBn ? "দেখুন" : "Show"}</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="size-3" />
                                <span>{isBn ? "লুকান" : "Hide"}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {context && !isMasked && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {typeof context.severity === "number" && (
                            <Badge variant="outline" className="text-xs">
                              {isBn
                                ? `তীব্রতা: ${localizeNumber(context.severity, locale)}/১০`
                                : `Severity: ${context.severity}/10`}
                            </Badge>
                          )}
                          {typeof context.duration_hours === "number" && (
                            <Badge variant="outline" className="text-xs">
                              {isBn
                                ? `সময়কাল: প্রায় ${localizeNumber(context.duration_hours, locale)} ঘণ্টা`
                                : `Duration: ~${context.duration_hours}h`}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    {editingNodeId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onJumpToEdit(editingNodeId)}
                        className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground self-start sm:self-auto cursor-pointer"
                      >
                        <Edit2 className="size-3" />
                        <span>{isBn ? "সংশোধন" : "Edit"}</span>
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Free Text Note */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <FileText className="size-4 text-primary" />
          <label htmlFor="interview-free-note">
            {isBn
              ? "ডাক্তারের জন্য বিশেষ কোনো তথ্য বা কথা (ঐচ্ছিক)"
              : "Additional note for your doctor (optional)"}
          </label>
        </div>
        <Textarea
          id="interview-free-note"
          value={freeNote}
          onChange={(e) => onFreeNoteChange(e.target.value)}
          placeholder={
            isBn
              ? "আজ কোনো ওষুধ খেয়েছেন কিনা বা ডাক্তারকে জানানোর মতো অন্য কোনো কথা থাকলে এখানে লিখুন..."
              : "Any recent medicines taken, prior conditions, or specific concerns for your physician..."
          }
          className="min-h-[88px] rounded-xl text-sm"
          maxLength={500}
        />
        <p className="text-right text-2xs text-muted-foreground">
          {localizeNumber(freeNote.length, locale)} / {localizeNumber(500, locale)}
        </p>
      </div>

      {/* Allocated Doctor Notice */}
      <Card className="rounded-2xl border-teal-200/80 bg-teal-50/50 dark:border-teal-900/60 dark:bg-teal-950/20 shadow-2xs">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Stethoscope className="size-4" />
          </div>
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="font-semibold text-foreground">
              {isBn
                ? `এই তথ্যগুলো সরাসরি ${doctorName || "দায়িত্বপ্রাপ্ত ডাক্তার"}-এর নিকট জমা হবে।`
                : `Answers will be securely forwarded to ${doctorName || "your allocated physician"}.`}
            </p>
            {doctorSpecialty && (
              <p className="text-xs text-muted-foreground">{doctorSpecialty}</p>
            )}
            <p className="text-xs text-muted-foreground pt-0.5">
              {isBn
                ? "ডাক্তার আপনার পূর্ববর্তী স্বাস্থ্য রেকর্ড ও বর্তমান উত্তর মিলিয়ে পরবর্তী নির্দেশনা দেবেন।"
                : "Your doctor will evaluate your lifelong history alongside these answers."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Clinical Safety Disclaimer Banner */}
      <div className="rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground flex items-center gap-2">
        <ShieldCheck className="size-4 text-primary shrink-0" />
        <span>
          {isBn
            ? "🛡️ সিদ্ধান্ত সহায়ক মাত্র • কোনো চূড়ান্ত রোগ নির্ণয় নয় • ডাক্তারই চিকিৎসার সিদ্ধান্ত নেবেন"
            : "🛡️ Clinical decision support only • Not a diagnosis • Doctor is final validator"}
        </span>
      </div>

      {/* Error state & retry banner */}
      {submissionError && (
        <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 space-y-2">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-1">
              <p className="font-bold">
                {isBn ? "জমা দিতে সমস্যা হয়েছে" : "Submission Failed"}
              </p>
              <p className="text-rose-900/90 dark:text-rose-300/90">
                {submissionError ||
                  (isBn
                    ? "নেটওয়ার্ক বিচ্ছিন্নতার কারণে তথ্য পাঠানো সম্ভব হয়নি। আপনার উত্তরগুলো নিরাপদে সংরক্ষিত আছে।"
                    : "Unable to reach the server. Your answers are safely preserved.")}
              </p>
            </div>
          </div>
          <div className="pt-1">
            <Button
              type="button"
              onClick={onRetry}
              disabled={isSubmitting}
              size="sm"
              variant="outline"
              className="gap-1.5 border-rose-300 hover:bg-rose-100 dark:border-rose-800 cursor-pointer"
            >
              <RotateCw className="size-3.5" />
              <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Retry Submission"}</span>
            </Button>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-2">
        <Button
          onClick={onSubmit}
          disabled={isSubmitting}
          size="lg"
          className="w-full min-h-[56px] text-base font-bold gap-2 rounded-2xl shadow-sm cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              <span>{isBn ? "তথ্য পাঠানো হচ্ছে..." : "Submitting to Doctor..."}</span>
            </>
          ) : (
            <>
              <Send className="size-5" />
              <span>{isBn ? "ডাক্তারকে পাঠান" : "Submit to Doctor"}</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
