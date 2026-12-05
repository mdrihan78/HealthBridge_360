import * as React from "react";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DisclaimerBannerProps extends React.HTMLAttributes<HTMLDivElement> {
  locale?: "bn" | "en";
  variant?: "subtle" | "banner" | "compact";
}

export function DisclaimerBanner({
  locale = "bn",
  variant = "subtle",
  className,
  ...props
}: DisclaimerBannerProps) {
  const text =
    locale === "bn"
      ? "শুধুমাত্র সিদ্ধান্ত সহায়তার জন্য। এটি কোনো রোগ নির্ণয় বা চিকিৎসকের বিকল্প নয়।"
      : "Decision support only. Not a diagnosis or replacement for a physician.";

  if (variant === "compact") {
    return (
      <div
        role="note"
        aria-label="Medical disclaimer"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-800 dark:text-teal-300 border border-teal-500/20",
          className
        )}
        {...props}
      >
        <ShieldAlert className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
        <span>{text}</span>
      </div>
    );
  }

  return (
    <div
      role="note"
      aria-label="Medical disclaimer"
      className={cn(
        "flex items-center gap-2.5 rounded-xl border border-teal-600/20 bg-teal-50/70 p-3 text-xs md:text-sm font-medium text-teal-950 dark:bg-teal-950/40 dark:border-teal-800/40 dark:text-teal-200 shadow-2xs",
        className
      )}
      {...props}
    >
      <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-teal-600/15 text-teal-700 dark:text-teal-300">
        <ShieldAlert className="size-4" />
      </div>
      <p className="leading-snug">{text}</p>
    </div>
  );
}
