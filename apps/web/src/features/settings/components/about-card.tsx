"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info, AlertCircle, PhoneCall, Mail, ExternalLink } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AboutCard() {
  const t = useTranslations("settings.about");

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
          <Info className="size-4" />
          <span>{t("title")}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xl">{t("title")}</CardTitle>
          <Badge variant="teal" className="text-xs px-2.5 py-0.5">
            v1.0.0
          </Badge>
        </div>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Version & Build info */}
        <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">
            {t("appVersion")}
          </span>
          <span className="text-[11px] font-mono text-muted-foreground">
            Release: 2026.11
          </span>
        </div>

        {/* Clinical Disclaimer Banner */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <AlertCircle className="size-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-foreground block">
              {t("disclaimerTitle")}
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("disclaimerText")}
            </p>
          </div>
        </div>

        {/* Emergency Hotlines */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
            <PhoneCall className="size-4 text-primary" />
            <span>{t("emergencyTitle")}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* 999 */}
            <a
              href="tel:999"
              className="p-3.5 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-foreground tracking-tight">
                  999
                </span>
                <PhoneCall className="size-3.5 text-primary" />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                National Emergency (Ambulance, Fire, Police)
              </p>
            </a>

            {/* 16263 */}
            <a
              href="tel:16263"
              className="p-3.5 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-foreground tracking-tight">
                  16263
                </span>
                <PhoneCall className="size-3.5 text-primary" />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                DGHS Shastho Batayon (24/7 Doctor On-Call)
              </p>
            </a>

            {/* 333 */}
            <a
              href="tel:333"
              className="p-3.5 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-foreground tracking-tight">
                  333
                </span>
                <PhoneCall className="size-3.5 text-primary" />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                Government Services & Relief Helpline
              </p>
            </a>
          </div>
        </div>

        {/* Contact Support */}
        <div className="pt-2 border-t border-border/60">
          <a
            href="mailto:support@healthbridge360.bd"
            className="flex items-center justify-between p-3.5 rounded-xl bg-card border border-border/60 hover:bg-muted/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Mail className="size-4 text-primary" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground block">
                  {t("contactSupport")}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {t("supportEmail")}
                </span>
              </div>
            </div>
            <ExternalLink className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
