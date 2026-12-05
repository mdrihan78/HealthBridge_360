"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Sliders, User, BellRing, ShieldCheck, Info } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LanguageThemeCard } from "./language-theme-card";
import { AccountCard } from "./account-card";
import { AlertsCard } from "./alerts-card";
import { PrivacyCard } from "./privacy-card";
import { AboutCard } from "./about-card";
import type { UserSettingsProfile, AlertSubscriptionData, AreaItem } from "../types";

export interface SettingsContainerProps {
  profile: UserSettingsProfile;
  alertSubscription: AlertSubscriptionData;
  areas: AreaItem[];
  defaultTab?: string;
}

export function SettingsContainer({
  profile,
  alertSubscription,
  areas,
  defaultTab = "preferences",
}: SettingsContainerProps) {
  const t = useTranslations("settings.navigation");
  const isPatient = profile.role === "patient";

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <Tabs defaultValue={defaultTab} className="w-full space-y-6">
        {/* Mobile-first segmented scrollable tabs */}
        <div className="overflow-x-auto pb-1 scrollbar-none">
          <TabsList className="bg-muted/70 p-1 rounded-2xl h-11 inline-flex sm:w-full sm:grid sm:grid-flow-col">
            <TabsTrigger
              value="preferences"
              className="rounded-xl px-3 sm:px-4 py-1.5 text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
            >
              <Sliders className="size-3.5" />
              <span>{t("preferences")}</span>
            </TabsTrigger>

            <TabsTrigger
              value="account"
              className="rounded-xl px-3 sm:px-4 py-1.5 text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
            >
              <User className="size-3.5" />
              <span>{t("account")}</span>
            </TabsTrigger>

            {isPatient && (
              <TabsTrigger
                value="alerts"
                className="rounded-xl px-3 sm:px-4 py-1.5 text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
              >
                <BellRing className="size-3.5" />
                <span>{t("alerts")}</span>
              </TabsTrigger>
            )}

            {isPatient && (
              <TabsTrigger
                value="privacy"
                className="rounded-xl px-3 sm:px-4 py-1.5 text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
              >
                <ShieldCheck className="size-3.5" />
                <span>{t("privacy")}</span>
              </TabsTrigger>
            )}

            <TabsTrigger
              value="about"
              className="rounded-xl px-3 sm:px-4 py-1.5 text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
            >
              <Info className="size-3.5" />
              <span>{t("about")}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Contents */}
        <TabsContent value="preferences" className="space-y-6 focus-visible:outline-none">
          <LanguageThemeCard />
        </TabsContent>

        <TabsContent value="account" className="space-y-6 focus-visible:outline-none">
          <AccountCard initialProfile={profile} />
        </TabsContent>

        {isPatient && (
          <TabsContent value="alerts" className="space-y-6 focus-visible:outline-none">
            <AlertsCard
              userId={profile.id}
              initialSubscription={alertSubscription}
              areas={areas}
            />
          </TabsContent>
        )}

        {isPatient && (
          <TabsContent value="privacy" className="space-y-6 focus-visible:outline-none">
            <PrivacyCard userId={profile.id} />
          </TabsContent>
        )}

        <TabsContent value="about" className="space-y-6 focus-visible:outline-none">
          <AboutCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
