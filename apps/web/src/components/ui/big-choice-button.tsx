"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BigChoiceButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  notSure?: boolean;
}

export function BigChoiceButton({
  selected = false,
  label,
  description,
  icon,
  badge,
  notSure = false,
  className,
  disabled,
  ...props
}: BigChoiceButtonProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      className={cn(
        "group relative flex w-full min-h-[64px] items-center justify-between rounded-2xl border-2 p-4 text-left transition-all outline-none cursor-pointer select-none",
        "focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.99]",
        selected
          ? "border-primary bg-primary/10 text-foreground shadow-sm dark:bg-primary/15"
          : notSure
          ? "border-border/80 bg-muted/40 hover:border-muted-foreground/40 hover:bg-muted/70 text-muted-foreground"
          : "border-border bg-card hover:border-primary/50 hover:bg-accent/40 text-foreground shadow-2xs",
        disabled && "opacity-50 cursor-not-allowed hover:scale-100",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3.5 pr-2">
        {icon && (
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
            )}
          >
            {icon}
          </div>
        )}
        {badge && !icon && (
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors",
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary"
            )}
          >
            {badge}
          </span>
        )}
        <div className="space-y-0.5">
          <span className="block text-base font-semibold leading-tight tracking-tight">
            {label}
          </span>
          {description && (
            <span className="block text-xs text-muted-foreground">
              {description}
            </span>
          )}
        </div>
      </div>

      <div
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border transition-all",
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card/80 group-hover:border-primary/40"
        )}
      >
        {selected && <Check className="size-3.5 stroke-[3]" />}
      </div>
    </button>
  );
}
