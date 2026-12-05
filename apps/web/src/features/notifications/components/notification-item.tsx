"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
  FileText,
  CheckCircle2,
  XCircle,
  CalendarClock,
  AlertTriangle,
  Stethoscope,
  Bell,
  CheckCheck,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { pickLang, formatBanglaDigits } from "@/lib/i18n";
import type { NotificationItem } from "../types";

export interface NotificationItemProps {
  item: NotificationItem;
  onRead: (id: string) => void;
}

export function NotificationItemComponent({ item, onRead }: NotificationItemProps) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const isUnread = !item.readAt;

  // Determine deep link target based on type and payload data
  const getDeepLink = (): string => {
    switch (item.type) {
      case "follow_up_due":
        return "/patient/follow-ups";
      case "visit_summary_ready":
        if (item.data && typeof item.data.case_id === "string") {
          return `/patient/record/visits/${item.data.case_id}`;
        }
        return "/patient/record";
      case "area_alert":
        return "/hotspots";
      case "doctor_approved":
      case "doctor_rejected":
        return "/patient/doctors";
      case "new_case":
        return "/patient/record";
      default:
        return "/notifications";
    }
  };

  const getIconAndStyle = () => {
    switch (item.type) {
      case "doctor_approved":
        return {
          icon: CheckCircle2,
          bg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        };
      case "doctor_rejected":
        return {
          icon: XCircle,
          bg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
        };
      case "follow_up_due":
        return {
          icon: CalendarClock,
          bg: "bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/20",
        };
      case "follow_up_answered":
        return {
          icon: CheckCheck,
          bg: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
        };
      case "area_alert":
        return {
          icon: AlertTriangle,
          bg: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
        };
      case "visit_summary_ready":
        return {
          icon: Stethoscope,
          bg: "bg-primary/10 text-primary border-primary/20",
        };
      case "new_case":
        return {
          icon: FileText,
          bg: "bg-muted text-foreground border-border",
        };
      default:
        return {
          icon: Bell,
          bg: "bg-muted text-foreground border-border",
        };
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const hours = d.getHours();
      const minutes = d.getMinutes().toString().padStart(2, "0");
      const timeStr = `${hours}:${minutes}`;
      return isBn ? formatBanglaDigits(timeStr) : timeStr;
    } catch {
      return "";
    }
  };

  const { icon: Icon, bg } = getIconAndStyle();
  const title = pickLang(item.title as Record<string, unknown>, locale);
  const body = pickLang(item.body as Record<string, unknown>, locale);
  const href = getDeepLink();

  const handleClick = () => {
    if (isUnread) {
      onRead(item.id);
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={cn(
        "group relative flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl border transition-all active:scale-[0.99]",
        isUnread
          ? "bg-card border-primary/30 shadow-xs ring-1 ring-primary/15"
          : "bg-card/60 border-border/60 hover:bg-muted/40"
      )}
    >
      {/* Unread indicator dot */}
      {isUnread && (
        <span className="absolute top-4 right-4 size-2 rounded-full bg-primary ring-4 ring-primary/15" />
      )}

      {/* Type Icon Badge */}
      <div
        className={cn(
          "size-10 rounded-xl flex items-center justify-center shrink-0 border mt-0.5",
          bg
        )}
      >
        <Icon className="size-5" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-4 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h4
            className={cn(
              "text-sm tracking-tight truncate",
              isUnread ? "font-bold text-foreground" : "font-medium text-foreground/90"
            )}
          >
            {title}
          </h4>
          <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
            {formatTime(item.createdAt)}
          </span>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {body}
        </p>
      </div>

      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0 self-center hidden sm:block" />
    </Link>
  );
}
