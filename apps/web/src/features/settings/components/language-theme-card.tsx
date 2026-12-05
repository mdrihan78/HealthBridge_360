"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Globe, Moon, Sun, Monitor, Type, Eye } from "lucide-react";
import { setLocale } from "@/i18n/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { TextScale } from "../types";

function applyTextSize(scale: TextScale) {
  if (typeof document === "undefined") return;
  if (scale === "sm") {
    document.documentElement.style.fontSize = "14px";
    document.documentElement.style.setProperty("--font-scale", "0.9");
  } else if (scale === "lg") {
    document.documentElement.style.fontSize = "18px";
    document.documentElement.style.setProperty("--font-scale", "1.125");
  } else {
    document.documentElement.style.fontSize = "16px";
    document.documentElement.style.setProperty("--font-scale", "1.0");
  }
}

export function LanguageThemeCard() {
  const t = useTranslations("settings.preferences");
  const currentLocale = useLocale();
  const { theme, setTheme } = useTheme();

  const [textScale, setTextScale] = React.useState<TextScale>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("healthbridge_text_size") as TextScale) || "md";
    }
    return "md";
  });

  const [reduceMotion, setReduceMotion] = React.useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("healthbridge_reduce_motion") === "true";
    }
    return false;
  });

  const [isPending, startTransition] = React.useTransition();

  // Apply saved text size & reduce motion
  React.useEffect(() => {
    applyTextSize(textScale);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("reduce-motion", reduceMotion);
    }
  }, [textScale, reduceMotion]);

  const handleTextSizeChange = (scale: TextScale) => {
    setTextScale(scale);
    try {
      localStorage.setItem("healthbridge_text_size", scale);
    } catch {
      // Ignore
    }
  };

  const handleReduceMotionToggle = (enabled: boolean) => {
    setReduceMotion(enabled);
    try {
      localStorage.setItem("healthbridge_reduce_motion", String(enabled));
    } catch {
      // Ignore
    }
  };

  const handleLanguageChange = (newLocale: "bn" | "en") => {
    if (newLocale === currentLocale) return;
    startTransition(async () => {
      await setLocale(newLocale);
      window.location.reload();
    });
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
          <Globe className="size-4" />
          <span>{t("title")}</span>
        </div>
        <CardTitle className="text-xl">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Language Selection */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold">{t("language")}</Label>
            <span className="text-xs text-muted-foreground">{t("languageDescription")}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-muted/60 rounded-xl">
            <Button
              type="button"
              variant={currentLocale === "bn" ? "default" : "ghost"}
              size="sm"
              disabled={isPending}
              onClick={() => handleLanguageChange("bn")}
              className={cn(
                "rounded-lg font-bold text-sm h-10 transition-all",
                currentLocale === "bn" ? "shadow-xs" : "hover:bg-background/60"
              )}
            >
              বাংলা
            </Button>
            <Button
              type="button"
              variant={currentLocale === "en" ? "default" : "ghost"}
              size="sm"
              disabled={isPending}
              onClick={() => handleLanguageChange("en")}
              className={cn(
                "rounded-lg font-bold text-sm h-10 transition-all",
                currentLocale === "en" ? "shadow-xs" : "hover:bg-background/60"
              )}
            >
              English
            </Button>
          </div>

          {/* Live Translation Preview */}
          <div className="mt-3 p-3.5 rounded-xl bg-card border border-border/60 flex items-start gap-3">
            <Eye className="size-4.5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-[11px] font-semibold text-primary uppercase tracking-wider block">
                {t("livePreviewLabel")}
              </span>
              <p className="text-xs text-foreground font-medium italic">
                &ldquo;{t("livePreviewSample")}&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Color Theme */}
        <div className="space-y-2.5 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold">{t("theme")}</Label>
            <span className="text-xs text-muted-foreground">{t("themeDescription")}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant={theme === "light" ? "default" : "outline"}
              size="sm"
              onClick={() => setTheme("light")}
              className={cn(
                "h-11 rounded-xl flex items-center justify-center gap-2",
                theme === "light" && "border-primary"
              )}
            >
              <Sun className="size-4" />
              <span className="text-xs font-semibold">{t("themeLight")}</span>
            </Button>
            <Button
              type="button"
              variant={theme === "dark" ? "default" : "outline"}
              size="sm"
              onClick={() => setTheme("dark")}
              className={cn(
                "h-11 rounded-xl flex items-center justify-center gap-2",
                theme === "dark" && "border-primary"
              )}
            >
              <Moon className="size-4" />
              <span className="text-xs font-semibold">{t("themeDark")}</span>
            </Button>
            <Button
              type="button"
              variant={theme === "system" ? "default" : "outline"}
              size="sm"
              onClick={() => setTheme("system")}
              className={cn(
                "h-11 rounded-xl flex items-center justify-center gap-2",
                theme === "system" && "border-primary"
              )}
            >
              <Monitor className="size-4" />
              <span className="text-xs font-semibold">{t("themeSystem")}</span>
            </Button>
          </div>
        </div>

        {/* Text Scaling (A- / A / A+) */}
        <div className="space-y-2.5 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold flex items-center gap-2">
              <Type className="size-4 text-muted-foreground" />
              <span>{t("textSize")}</span>
            </Label>
            <span className="text-xs text-muted-foreground">{t("textSizeDescription")}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant={textScale === "sm" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTextSizeChange("sm")}
              className={cn(
                "h-10 rounded-xl text-xs font-semibold",
                textScale === "sm" && "border-primary"
              )}
            >
              {t("textSizeSmall")}
            </Button>
            <Button
              type="button"
              variant={textScale === "md" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTextSizeChange("md")}
              className={cn(
                "h-10 rounded-xl text-xs font-semibold",
                textScale === "md" && "border-primary"
              )}
            >
              {t("textSizeDefault")}
            </Button>
            <Button
              type="button"
              variant={textScale === "lg" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTextSizeChange("lg")}
              className={cn(
                "h-10 rounded-xl text-xs font-semibold",
                textScale === "lg" && "border-primary"
              )}
            >
              {t("textSizeLarge")}
            </Button>
          </div>
        </div>

        {/* Reduce Motion */}
        <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="reduce-motion" className="text-sm font-semibold cursor-pointer">
              {t("reduceMotion")}
            </Label>
            <p className="text-xs text-muted-foreground">
              {t("reduceMotionDescription")}
            </p>
          </div>
          <Switch
            id="reduce-motion"
            checked={reduceMotion}
            onCheckedChange={handleReduceMotionToggle}
          />
        </div>
      </CardContent>
    </Card>
  );
}
