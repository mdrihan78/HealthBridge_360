import * as React from "react";
import { CheckCircle2, AlertTriangle, AlertOctagon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TriageLevel = "green" | "yellow" | "red";

export interface TriageBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  level: TriageLevel;
  locale?: "bn" | "en";
  showIcon?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
}

const DEFAULT_LABELS = {
  green: {
    en: "Routine / Mild",
    bn: "সাধারণ / নিয়মিত",
  },
  yellow: {
    en: "Attention Needed",
    bn: "মনোযোগ প্রয়োজন",
  },
  red: {
    en: "Emergency Alert",
    bn: "জরুরি সতর্কতা",
  },
};

export function TriageBadge({
  level,
  locale = "bn",
  showIcon = true,
  label,
  size = "md",
  className,
  ...props
}: TriageBadgeProps) {
  const displayLabel = label || DEFAULT_LABELS[level][locale];

  const config = {
    green: {
      icon: CheckCircle2,
      style:
        "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    yellow: {
      icon: AlertTriangle,
      style:
        "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800",
      iconColor: "text-amber-600 dark:text-amber-400",
    },
    red: {
      icon: AlertOctagon,
      style:
        "bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800",
      iconColor: "text-rose-600 dark:text-rose-400",
    },
  }[level];

  const IconComponent = config.icon;

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-xs gap-1.5",
    md: "px-3 py-1 text-sm gap-2",
    lg: "px-4 py-1.5 text-base gap-2.5 font-semibold",
  }[size];

  const iconSizes = {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-5",
  }[size];

  return (
    <div
      role="status"
      aria-label={`Triage level: ${displayLabel}`}
      className={cn(
        "inline-flex items-center rounded-full border font-medium select-none shadow-2xs",
        config.style,
        sizeClasses,
        className
      )}
      {...props}
    >
      {showIcon && <IconComponent className={cn(iconSizes, config.iconColor, "shrink-0")} />}
      <span>{displayLabel}</span>
    </div>
  );
}
