"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  Search,
  Info,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "./status-badge";
import type { RedFlagRule, RedFlagRuleCondition } from "../types";

interface RulesClientProps {
  initialRules: RedFlagRule[];
  locale: string;
}

export function RulesClient({ initialRules, locale }: RulesClientProps) {
  const t = useTranslations("admin.rules");
  const isBn = locale === "bn";

  const [rules] = React.useState<RedFlagRule[]>(initialRules);
  const [selectedLevel, setSelectedLevel] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredRules = React.useMemo(() => {
    return rules.filter((r) => {
      if (selectedLevel !== "all" && r.level !== selectedLevel) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchId = r.id.toLowerCase().includes(q);
      const matchMsgEn = r.message.en.toLowerCase().includes(q);
      const matchMsgBn = r.message.bn.toLowerCase().includes(q);
      const matchReasonEn = r.reason.en.toLowerCase().includes(q);
      const matchReasonBn = r.reason.bn.toLowerCase().includes(q);

      // Check symptom conditions
      const allConditions: RedFlagRuleCondition[] = [
        ...(r.when.all || []),
        ...(r.when.any || []),
        ...(r.when.at_least?.of || []),
      ];
      const matchSymptom = allConditions.some((c) =>
        c.symptom?.toLowerCase().includes(q)
      );

      return (
        matchId ||
        matchMsgEn ||
        matchMsgBn ||
        matchReasonEn ||
        matchReasonBn ||
        matchSymptom
      );
    });
  }, [rules, selectedLevel, searchQuery]);

  const formatSymptom = (tag?: string) => {
    if (!tag) return "";
    return tag
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const renderConditionPill = (c: RedFlagRuleCondition, idx: number) => {
    return (
      <div
        key={idx}
        className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs"
      >
        <span className="font-semibold text-primary">
          {formatSymptom(c.symptom)}
        </span>
        {c.severity_gte !== undefined && (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {isBn ? `তীব্রতা ≥ ${c.severity_gte}/১০` : `Severity ≥ ${c.severity_gte}/10`}
          </span>
        )}
        {c.duration_hours_lte !== undefined && (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {isBn ? `স্থায়িত্ব ≤ ${c.duration_hours_lte} ঘণ্টা` : `≤ ${c.duration_hours_lte}h`}
          </span>
        )}
        {c.duration_hours_gte !== undefined && (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {isBn ? `স্থায়িত্ব ≥ ${c.duration_hours_gte} ঘণ্টা` : `≥ ${c.duration_hours_gte}h`}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 text-xs sm:text-sm text-foreground dark:border-teal-900/60 dark:bg-teal-950/20 shadow-xs">
        <Info className="size-5 shrink-0 text-primary mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            {isBn ? "ক্লিনিক্যাল নীতি নির্দেশিকা" : "Clinical Rule Editing Policy"}
          </p>
          <p className="text-xs text-muted-foreground">{t("notice")}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <Tabs
          value={selectedLevel}
          onValueChange={setSelectedLevel}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid grid-cols-3 w-full sm:w-auto h-11">
            <TabsTrigger value="all" className="text-xs">
              {t("filters.all")}
            </TabsTrigger>
            <TabsTrigger value="red" className="text-xs">
              {t("filters.red")}
            </TabsTrigger>
            <TabsTrigger value="yellow" className="text-xs">
              {t("filters.yellow")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("search")}
            className="pl-9 min-h-[44px] text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Rules Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredRules.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <p className="text-xs text-muted-foreground">{t("common.empty")}</p>
          </Card>
        ) : (
          filteredRules.map((rule) => {
            const isRed = rule.level === "red";

            return (
              <Card
                key={rule.id}
                className="overflow-hidden shadow-xs border-border transition-all hover:border-primary/40"
              >
                <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={rule.level}
                        label={
                          isRed
                            ? isBn
                              ? "জরুরি (রেড)"
                              : "Red Emergency"
                            : isBn
                            ? "গুরুত্বপূর্ণ (হলুদ)"
                            : "Yellow Urgent"
                        }
                      />
                      <code className="font-mono text-xs font-bold text-foreground">
                        {rule.id}
                      </code>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                      <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t("card.clinicianReviewed")}</span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4 text-xs sm:text-sm">
                  {/* Trigger Conditions */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("card.conditions")}
                    </span>

                    {rule.when.all && (
                      <div className="space-y-1.5 rounded-xl bg-muted/30 p-3 border border-border/60">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {t("card.whenAll")}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {rule.when.all.map((c, i) => renderConditionPill(c, i))}
                        </div>
                      </div>
                    )}

                    {rule.when.any && (
                      <div className="space-y-1.5 rounded-xl bg-muted/30 p-3 border border-border/60">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {t("card.whenAny")}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {rule.when.any.map((c, i) => renderConditionPill(c, i))}
                        </div>
                      </div>
                    )}

                    {rule.when.at_least && (
                      <div className="space-y-1.5 rounded-xl bg-muted/30 p-3 border border-border/60">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {t("card.whenAtLeast", { n: rule.when.at_least.n })}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {rule.when.at_least.of.map((c, i) =>
                            renderConditionPill(c, i)
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bilingual Message & Clinical Rationale */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {/* Patient Escalation Message */}
                    <div className="space-y-1 rounded-xl border border-border/80 bg-card p-3">
                      <span className="text-[11px] font-bold text-foreground block">
                        {t("card.message")}
                      </span>
                      <p className="text-xs text-foreground/90 font-medium">
                        {isBn ? rule.message.bn : rule.message.en}
                      </p>
                      <p className="text-[11px] text-muted-foreground italic border-t border-border/40 pt-1 mt-1">
                        {isBn ? rule.message.en : rule.message.bn}
                      </p>
                    </div>

                    {/* Clinical Rationale */}
                    <div className="space-y-1 rounded-xl border border-teal-200/60 bg-teal-50/30 p-3 dark:border-teal-900/40 dark:bg-teal-950/20">
                      <span className="text-[11px] font-bold text-teal-800 dark:text-teal-300 block">
                        {t("card.reason")}
                      </span>
                      <p className="text-xs text-foreground/90">
                        {isBn ? rule.reason.bn : rule.reason.en}
                      </p>
                      <p className="text-[11px] text-muted-foreground italic border-t border-teal-200/40 pt-1 mt-1 dark:border-teal-900/40">
                        {isBn ? rule.reason.en : rule.reason.bn}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
