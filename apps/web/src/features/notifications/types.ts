export type NotificationType =
  | "new_case"
  | "doctor_approved"
  | "doctor_rejected"
  | "follow_up_due"
  | "follow_up_answered"
  | "area_alert"
  | "visit_summary_ready"
  | "prescription_ready"
  | "document_processed"
  | string;

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: Record<string, unknown> | string;
  body: Record<string, unknown> | string;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export type DayGroup = "today" | "yesterday" | "earlier";

export interface NotificationGroup {
  day: DayGroup;
  items: NotificationItem[];
}
