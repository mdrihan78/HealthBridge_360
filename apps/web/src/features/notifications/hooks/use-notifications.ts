"use client";

import * as React from "react";
import type { NotificationItem, NotificationGroup, DayGroup } from "../types";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  subscribeToNotifications,
} from "../api/notifications-client";

export function useNotifications(userId?: string) {
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [totalCount, setTotalCount] = React.useState<number>(0);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isMarkingAll, setIsMarkingAll] = React.useState<boolean>(false);
  const [page, setPage] = React.useState<number>(1);
  const pageSize = 15;

  const loadData = React.useCallback(
    async (pageNum: number = 1, append: boolean = false) => {
      setIsLoading(true);
      const res = await fetchNotifications(pageSize, (pageNum - 1) * pageSize);
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      setTotalCount(res.totalCount);
      setIsLoading(false);
    },
    [pageSize]
  );

  React.useEffect(() => {
    let active = true;
    fetchNotifications(pageSize, 0).then((res) => {
      if (active) {
        setItems(res.items);
        setTotalCount(res.totalCount);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [pageSize]);

  // Subscribe to realtime updates
  React.useEffect(() => {
    if (!userId) return;
    const unsubscribe = subscribeToNotifications(userId, () => {
      loadData(1, false);
    });
    return () => {
      unsubscribe();
    };
  }, [userId, loadData]);

  const unreadCount = React.useMemo(() => {
    return items.filter((item) => !item.readAt).length;
  }, [items]);

  const markAsRead = React.useCallback(async (id: string) => {
    // Optimistic update
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, readAt: new Date().toISOString() } : item
      )
    );
    await markNotificationRead(id);
  }, []);

  const markAllRead = React.useCallback(async () => {
    setIsMarkingAll(true);
    const nowISO = new Date().toISOString();
    // Optimistic update
    setItems((prev) => prev.map((item) => ({ ...item, readAt: item.readAt || nowISO })));
    await markAllNotificationsRead(userId);
    setIsMarkingAll(false);
  }, [userId]);

  const loadMore = React.useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadData(nextPage, true);
  }, [page, loadData]);

  const hasMore = items.length < totalCount;

  // Group notifications by day: today, yesterday, earlier
  const groupedNotifications = React.useMemo<NotificationGroup[]>(() => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayMidnight = todayMidnight - 24 * 60 * 60 * 1000;

    const groups: Record<DayGroup, NotificationItem[]> = {
      today: [],
      yesterday: [],
      earlier: [],
    };

    items.forEach((item) => {
      const itemTime = new Date(item.createdAt).getTime();
      if (itemTime >= todayMidnight) {
        groups.today.push(item);
      } else if (itemTime >= yesterdayMidnight) {
        groups.yesterday.push(item);
      } else {
        groups.earlier.push(item);
      }
    });

    const result: NotificationGroup[] = [];
    if (groups.today.length > 0) {
      result.push({ day: "today", items: groups.today });
    }
    if (groups.yesterday.length > 0) {
      result.push({ day: "yesterday", items: groups.yesterday });
    }
    if (groups.earlier.length > 0) {
      result.push({ day: "earlier", items: groups.earlier });
    }

    return result;
  }, [items]);

  return {
    items,
    groupedNotifications,
    unreadCount,
    totalCount,
    isLoading,
    isMarkingAll,
    markAsRead,
    markAllRead,
    loadMore,
    hasMore,
    refresh: () => loadData(1, false),
  };
}
