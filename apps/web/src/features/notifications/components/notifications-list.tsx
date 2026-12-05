"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Bell, CheckCheck, Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { useNotifications } from "../hooks/use-notifications";
import { NotificationItemComponent } from "./notification-item";
import type { DayGroup } from "../types";

export interface NotificationsListProps {
  userId?: string;
}

export function NotificationsList({ userId }: NotificationsListProps) {
  const t = useTranslations("notifications");
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  const {
    groupedNotifications,
    unreadCount,
    totalCount,
    isLoading,
    isMarkingAll,
    markAsRead,
    markAllRead,
    loadMore,
    hasMore,
    refresh,
  } = useNotifications(userId);

  const dayLabels: Record<DayGroup, string> = {
    today: t("today"),
    yesterday: t("yesterday"),
    earlier: t("earlier"),
  };

  // Filter grouped notifications if "unread" filter is selected
  const filteredGroups = React.useMemo(() => {
    if (filter === "all") return groupedNotifications;
    return groupedNotifications
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => !item.readAt),
      }))
      .filter((g) => g.items.length > 0);
  }, [groupedNotifications, filter]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 bg-muted/40 rounded-2xl border border-border/60">
        {/* Filters */}
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={filter === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter("all")}
            className="rounded-xl h-8 px-3 text-xs font-semibold gap-1.5"
          >
            <Filter className="size-3" />
            <span>{t("filterAll")}</span>
            <span className="text-[10px] opacity-80">({totalCount})</span>
          </Button>

          <Button
            type="button"
            variant={filter === "unread" ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter("unread")}
            className="rounded-xl h-8 px-3 text-xs font-semibold gap-1.5"
          >
            <span>{t("filterUnread")}</span>
            {unreadCount > 0 && (
              <Badge
                variant="teal"
                className="text-[10px] px-1.5 py-0 h-4 min-w-4 flex items-center justify-center font-bold"
              >
                {unreadCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Right action & Realtime status */}
        <div className="flex items-center gap-2 justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground px-2 py-1 bg-background/60 rounded-lg border border-border/50">
            <span className="relative flex size-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
            </span>
            <span className="font-medium">{t("realtimeConnected")}</span>
          </div>

          {unreadCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMarkingAll}
              onClick={markAllRead}
              className="rounded-xl h-8 px-3 text-xs font-semibold gap-1.5 shrink-0"
            >
              <CheckCheck className="size-3.5 text-primary" />
              <span>{isMarkingAll ? t("markingAllRead") : t("markAllRead")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-start gap-3.5 p-4 rounded-2xl border border-border/60 bg-card"
            >
              <Skeleton className="size-10 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredGroups.length === 0 && (
        <EmptyState
          icon={Bell}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          actionLabel={filter === "unread" ? t("filterAll") : undefined}
          onAction={filter === "unread" ? () => setFilter("all") : undefined}
        />
      )}

      {/* Grouped Notifications Feed */}
      {!isLoading && filteredGroups.length > 0 && (
        <PullToRefresh onRefresh={refresh} className="space-y-6">
          {filteredGroups.map((group) => (
            <div key={group.day} className="space-y-2.5">
              {/* Day Header */}
              <div className="flex items-center gap-2 px-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {dayLabels[group.day]}
                </span>
                <span className="h-px bg-border/60 flex-1" />
              </div>

              {/* Items in this Day */}
              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <NotificationItemComponent
                    key={item.id}
                    item={item}
                    onRead={markAsRead}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Load More Button */}
          {hasMore && (
            <div className="pt-2 flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={loadMore}
                className="rounded-xl h-10 px-5 text-xs font-semibold gap-1.5"
              >
                <Sparkles className="size-3.5 text-primary" />
                <span>{t("loadMore")}</span>
              </Button>
            </div>
          )}
        </PullToRefresh>
      )}
    </div>
  );
}
