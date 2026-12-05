"use client";

import * as React from "react";
import { fetchNotifications, subscribeToNotifications, markAllNotificationsRead } from "../api/notifications-client";

export function useUnreadCount(userId?: string) {
  const [unreadCount, setUnreadCount] = React.useState<number>(0);

  const checkCount = React.useCallback(async () => {
    const res = await fetchNotifications(50, 0);
    const unread = res.items.filter((item) => !item.readAt).length;
    setUnreadCount(unread);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchNotifications(50, 0).then((res) => {
      if (active) {
        const unread = res.items.filter((item) => !item.readAt).length;
        setUnreadCount(unread);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!userId) return;
    const unsub = subscribeToNotifications(userId, () => {
      checkCount();
    });
    return () => unsub();
  }, [userId, checkCount]);

  const markAllRead = React.useCallback(async () => {
    setUnreadCount(0);
    await markAllNotificationsRead(userId);
  }, [userId]);

  return {
    unreadCount,
    markAllRead,
    refresh: checkCount,
  };
}
