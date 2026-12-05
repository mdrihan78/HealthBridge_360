"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { toast } from "sonner";
import {
  Smile,
  Minus,
  Frown,
  AlertTriangle,
  Send,
  Calendar,
  Stethoscope,
  Activity,
  ArrowRight,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatBanglaDigits } from "@/lib/i18n";
import type { FollowUpItem, FollowUpOutcome } from "../types";
import { submitFollowUpResponse } from "../api/followups-client";

export interface FollowUpCardProps {
  item: FollowUpItem;
  onAnswered: (id: string, outcome: FollowUpOutcome, note?: string) => void;
}

export function FollowUpCard({ item, onAnswered }: FollowUpCardProps) {
  const t = useTranslations("followups");
  const locale = useLocale();
  const isBn = locale === "bn";

  const [selectedOutcome, setSelectedOutcome] = React.useState<FollowUpOutcome | null>(null);
  const [note, setNote] = React.useState<string>("");
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

  const formatDate = (isoString?: string) => {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      const str = d.toLocaleDateString(locale === "bn" ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      return isBn ? formatBanglaDigits(str) : str;
    } catch {
      return isoString;
    }
  };

  const handleSubmit = async () => {
    if (!selectedOutcome) {
      toast.error("Please select how you are feeling.");
      return;
    }

    setIsSubmitting(true);
    const res = await submitFollowUpResponse(item.id, {
      outcome: selectedOutcome,
      note: note.trim() || undefined,
    });
    setIsSubmitting(false);

    if (res.success) {
      toast.success(t("success"));
      onAnswered(item.id, selectedOutcome, note.trim());
    } else {
      toast.error(res.error || "Failed to submit recovery report.");
    }
  };

  return (
    <Card className="border border-primary/30 shadow-sm bg-card overflow-hidden">
      {/* Top Banner */}
      <div className="bg-primary/10 border-b border-primary/20 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Activity className="size-4" />
          <span>{t("status.pending")}</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {item.caseCreatedAt && (
            <span className="flex items-center gap-1">
              <Calendar className="size-3" />
              <span>
                {t("visitDate")}: {formatDate(item.caseCreatedAt)}
              </span>
            </span>
          )}
          <Badge variant="outline" className="text-[10px] py-0 px-2 h-4 font-semibold">
            {t("dueDate")}: {formatDate(item.dueAt)}
          </Badge>
        </div>
      </div>

      <CardHeader className="pb-3 pt-4">
        {item.doctorName && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1">
            <Stethoscope className="size-3.5 text-primary" />
            <span>
              {t("doctor")}: <strong className="text-foreground">{item.doctorName}</strong>
            </span>
          </div>
        )}
        <CardTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
          {t("checkInHeading")}
        </CardTitle>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t("checkInSubheading")}
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Big Choice Buttons: Better / Same / Worse */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Improved / Better */}
          <button
            type="button"
            onClick={() => setSelectedOutcome("improved")}
            className={cn(
              "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer min-h-[110px] text-center",
              selectedOutcome === "improved"
                ? "bg-teal-500/15 border-primary shadow-xs ring-2 ring-primary/20"
                : "bg-card border-border hover:border-primary/50 hover:bg-muted/40"
            )}
          >
            <div
              className={cn(
                "size-10 rounded-full flex items-center justify-center mb-2",
                selectedOutcome === "improved"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Smile className="size-5" />
            </div>
            <span className="text-sm font-bold text-foreground">
              {t("options.improved")}
            </span>
            <span className="text-[11px] text-muted-foreground mt-0.5">
              {t("options.improvedHint")}
            </span>
          </button>

          {/* Same / Unchanged */}
          <button
            type="button"
            onClick={() => setSelectedOutcome("same")}
            className={cn(
              "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer min-h-[110px] text-center",
              selectedOutcome === "same"
                ? "bg-muted border-foreground/40 shadow-xs ring-2 ring-foreground/10"
                : "bg-card border-border hover:border-foreground/30 hover:bg-muted/40"
            )}
          >
            <div
              className={cn(
                "size-10 rounded-full flex items-center justify-center mb-2",
                selectedOutcome === "same"
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Minus className="size-5" />
            </div>
            <span className="text-sm font-bold text-foreground">
              {t("options.same")}
            </span>
            <span className="text-[11px] text-muted-foreground mt-0.5">
              {t("options.sameHint")}
            </span>
          </button>

          {/* Worse / Declining */}
          <button
            type="button"
            onClick={() => setSelectedOutcome("worse")}
            className={cn(
              "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer min-h-[110px] text-center",
              selectedOutcome === "worse"
                ? "bg-amber-500/15 border-amber-600 dark:border-amber-500 shadow-xs ring-2 ring-amber-500/20"
                : "bg-card border-border hover:border-amber-500/50 hover:bg-muted/40"
            )}
          >
            <div
              className={cn(
                "size-10 rounded-full flex items-center justify-center mb-2",
                selectedOutcome === "worse"
                  ? "bg-amber-600 dark:bg-amber-500 text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Frown className="size-5" />
            </div>
            <span className="text-sm font-bold text-foreground">
              {t("options.worse")}
            </span>
            <span className="text-[11px] text-muted-foreground mt-0.5">
              {t("options.worseHint")}
            </span>
          </button>
        </div>

        {/* Safety Warning when Worse is selected */}
        {selectedOutcome === "worse" && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-start gap-3">
              <AlertTriangle className="size-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h5 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  {t("safetyAlert.title")}
                </h5>
                <p className="text-xs text-foreground/90 font-medium leading-relaxed">
                  {t("safetyAlert.message")}
                </p>
              </div>
            </div>

            {/* One-tap Start new symptom check */}
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="w-full sm:w-auto rounded-xl h-10 border-amber-500/50 bg-background hover:bg-amber-500/10 font-bold text-xs gap-2"
              >
                <Link href="/patient/check">
                  <Activity className="size-4 text-amber-600 dark:text-amber-500" />
                  <span>{t("safetyAlert.symptomCheckCta")}</span>
                  <ArrowRight className="size-3.5 ml-auto sm:ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Optional Note */}
        <div className="space-y-1.5">
          <Label htmlFor={`note-${item.id}`} className="text-xs font-semibold">
            {t("noteLabel")}
          </Label>
          <Textarea
            id={`note-${item.id}`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("notePlaceholder")}
            rows={3}
            className="rounded-xl text-xs resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-1">
          <Button
            type="button"
            disabled={!selectedOutcome || isSubmitting}
            onClick={handleSubmit}
            className="rounded-xl h-11 px-6 font-bold text-xs gap-2 shadow-xs"
          >
            <Send className="size-4" />
            <span>{isSubmitting ? t("submitting") : t("submitButton")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
