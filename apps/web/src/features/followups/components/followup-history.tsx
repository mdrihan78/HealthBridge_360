"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { CheckCircle2, MinusCircle, AlertCircle, Calendar, Stethoscope, MessageSquare } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBanglaDigits } from "@/lib/i18n";
import type { FollowUpItem, FollowUpOutcome } from "../types";

export interface FollowUpHistoryProps {
  items: FollowUpItem[];
}

export function FollowUpHistory({ items }: FollowUpHistoryProps) {
  const t = useTranslations("followups");
  const locale = useLocale();
  const isBn = locale === "bn";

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

  const getOutcomeBadge = (outcome: FollowUpOutcome | null) => {
    switch (outcome) {
      case "improved":
        return (
          <Badge variant="teal" className="gap-1 font-semibold text-xs py-1">
            <CheckCircle2 className="size-3.5" />
            <span>{t("outcome.improved")}</span>
          </Badge>
        );
      case "same":
        return (
          <Badge variant="outline" className="gap-1 font-semibold text-xs py-1">
            <MinusCircle className="size-3.5 text-muted-foreground" />
            <span>{t("outcome.same")}</span>
          </Badge>
        );
      case "worse":
        return (
          <Badge variant="amber" className="gap-1 font-semibold text-xs py-1">
            <AlertCircle className="size-3.5" />
            <span>{t("outcome.worse")}</span>
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {t("status.answered")}
          </Badge>
        );
    }
  };

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title={t("emptyHistoryTitle")}
        description={t("emptyHistoryDescription")}
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id} className="border border-border/70 bg-card shadow-xs">
          <CardHeader className="pb-2 pt-4 px-4 sm:px-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                {getOutcomeBadge(item.outcome)}
                <span className="text-xs font-semibold text-foreground">
                  {t("status.answered")}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3" />
                <span>
                  {t("answeredOn")}: {formatDate(item.dueAt)}
                </span>
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-4 sm:px-5 pb-4 space-y-3">
            {item.doctorName && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Stethoscope className="size-3.5 text-primary" />
                <span>
                  {t("doctor")}: <strong className="text-foreground">{item.doctorName}</strong>
                </span>
              </div>
            )}

            {item.note && (
              <div className="p-3 rounded-xl bg-muted/40 border border-border/50 text-xs text-foreground/90 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <MessageSquare className="size-3" />
                  <span>{t("patientNote")}</span>
                </span>
                <p className="italic leading-relaxed">{item.note}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
