import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";
import type { NotificationItem } from "../types";
import { MOCK_NOTIFICATIONS } from "../mocks/mock-notifications";

function isMockMode(): boolean {
  if (env.NEXT_PUBLIC_USE_MOCKS) return true;
  if (typeof document !== "undefined" && document.cookie.includes("MOCK_USER_ROLE=")) {
    return true;
  }
  return false;
}

export async function fetchNotifications(
  limit: number = 20,
  offset: number = 0
): Promise<{ items: NotificationItem[]; totalCount: number }> {
  if (isMockMode()) {
    const sorted = [...MOCK_NOTIFICATIONS].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const sliced = sorted.slice(offset, offset + limit);
    return { items: sliced, totalCount: sorted.length };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { items: [], totalCount: 0 };
    }

    const { data, count, error } = await supabase
      .from("notifications")
      .select("id, user_id, type, title, body, data, read_at, created_at", {
        count: "exact",
      })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data) {
      console.warn("Notifications fetch error:", error);
      return { items: [], totalCount: 0 };
    }

    const mapped: NotificationItem[] = data.map((n) => ({
      id: n.id,
      userId: n.user_id,
      type: n.type,
      title: n.title as Record<string, unknown>,
      body: n.body as Record<string, unknown>,
      data: n.data as Record<string, unknown> | null,
      readAt: n.read_at,
      createdAt: n.created_at,
    }));

    return { items: mapped, totalCount: count || mapped.length };
  } catch (err) {
    console.warn("Exception fetching notifications:", err);
    return { items: [], totalCount: 0 };
  }
}

export async function markNotificationRead(id: string): Promise<boolean> {
  if (isMockMode()) {
    const target = MOCK_NOTIFICATIONS.find((n) => n.id === id);
    if (target) {
      target.readAt = new Date().toISOString();
    }
    return true;
  }

  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", id);

    return !error;
  } catch {
    return false;
  }
}

export async function markAllNotificationsRead(userId?: string): Promise<boolean> {
  if (isMockMode()) {
    const nowISO = new Date().toISOString();
    MOCK_NOTIFICATIONS.forEach((n) => {
      n.readAt = nowISO;
    });
    return true;
  }

  try {
    const supabase = createClient();
    let query = supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .is("read_at", null);

    if (userId) {
      query = query.eq("user_id", userId);
    }

    const { error } = await query;
    return !error;
  } catch {
    return false;
  }
}

export function subscribeToNotifications(
  userId: string,
  onUpdate: () => void
): () => void {
  if (isMockMode() || !userId) {
    return () => {};
  }

  try {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  } catch (err) {
    console.warn("Failed to subscribe to realtime notifications:", err);
    return () => {};
  }
}
