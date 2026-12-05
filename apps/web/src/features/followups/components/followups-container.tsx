"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CalendarCheck, History, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { FollowUpCard } from "./followup-card";
import { FollowUpHistory } from "./followup-history";
import type { FollowUpItem, FollowUpOutcome } from "../types";

export interface FollowUpsContainerProps {
  initialItems: FollowUpItem[];
}

export function FollowUpsContainer({ initialItems }: FollowUpsContainerProps) {
  const t = useTranslations("followups");
  const [items, setItems] = React.useState<FollowUpItem[]>(initialItems);

  const pendingItems = React.useMemo(
    () => items.filter((item) => item.status === "pending"),
    [items]
  );

  const historyItems = React.useMemo(
    () => items.filter((item) => item.status !== "pending"),
    [items]
  );

  const handleFollowUpAnswered = (id: string, outcome: FollowUpOutcome, note?: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "answered",
              outcome,
              note: note || null,
              dueAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      {/* 1. Pending Check-ins (Active) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarCheck className="size-4.5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            {t("activeSectionTitle")}
          </h3>
          {pendingItems.length > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-xs">
              {pendingItems.length}
            </span>
          )}
        </div>

        {pendingItems.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title={t("emptyActiveTitle")}
            description={t("emptyActiveDescription")}
          />
        ) : (
          <div className="space-y-4">
            {pendingItems.map((item) => (
              <FollowUpCard
                key={item.id}
                item={item}
                onAnswered={handleFollowUpAnswered}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Follow-up History */}
      <section className="space-y-4 pt-4 border-t border-border/60">
        <div className="flex items-center gap-2">
          <History className="size-4.5 text-muted-foreground" />
          <h3 className="text-base font-bold text-foreground">
            {t("historySectionTitle")}
          </h3>
        </div>

        <FollowUpHistory items={historyItems} />
      </section>
    </div>
  );
}
