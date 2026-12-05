"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/i18n/actions";
import { cn } from "@/lib/utils";

export interface LanguageToggleProps {
  className?: string;
  currentLocale?: "bn" | "en";
}

export function LanguageToggle({ className, currentLocale }: LanguageToggleProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  // Read initial locale from document cookie if not passed as prop
  const [locale, setLocalLocale] = React.useState<"bn" | "en">(() => {
    if (currentLocale) return currentLocale;
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/NEXT_LOCALE=(bn|en)/);
      if (match) return match[1] as "bn" | "en";
    }
    return "bn";
  });

  const handleToggle = (targetLocale: "bn" | "en") => {
    if (targetLocale === locale || isPending) return;
    setLocalLocale(targetLocale);

    startTransition(async () => {
      await setLocale(targetLocale);
      router.refresh();
    });
  };

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={cn(
        "inline-flex h-9 items-center rounded-full border border-border bg-muted/60 p-0.5 text-xs font-semibold shadow-2xs select-none backdrop-blur-xs",
        isPending && "opacity-70",
        className
      )}
    >
      <button
        type="button"
        onClick={() => handleToggle("bn")}
        disabled={isPending}
        aria-pressed={locale === "bn"}
        className={cn(
          "h-7.5 rounded-full px-2 sm:px-2.5 transition-all duration-200 cursor-pointer flex items-center justify-center min-w-[34px] sm:min-w-[42px]",
          locale === "bn"
            ? "bg-card text-primary font-bold shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        বাংলা
      </button>

      <button
        type="button"
        onClick={() => handleToggle("en")}
        disabled={isPending}
        aria-pressed={locale === "en"}
        className={cn(
          "h-7.5 rounded-full px-2 sm:px-2.5 transition-all duration-200 cursor-pointer flex items-center justify-center min-w-[32px] sm:min-w-[36px]",
          locale === "en"
            ? "bg-card text-primary font-bold shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        EN
      </button>
    </div>
  );
}
