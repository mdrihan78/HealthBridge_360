import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { getSessionUser } from "@/lib/session";
import {
  getUserSettingsProfile,
  getUserAlertSubscriptions,
  getAreaCatalog,
  SettingsContainer,
} from "@/features/settings";

interface SettingsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const locale = await getLocale();
  const isBn = locale === "bn";
  const user = await getSessionUser();
  const resolvedSearchParams = await searchParams;

  const defaultTab = typeof resolvedSearchParams?.unsubscribe !== "undefined"
    ? "alerts"
    : typeof resolvedSearchParams?.tab === "string"
    ? resolvedSearchParams.tab
    : "preferences";

  const [profile, areas] = await Promise.all([
    getUserSettingsProfile(),
    getAreaCatalog(),
  ]);

  const alertSubscription = await getUserAlertSubscriptions(profile.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "অ্যাকাউন্ট ও প্রেফারেন্স সেটিংস" : "Account & App Settings"}
        description={
          isBn
            ? "ভাষা নির্বাচন, থিম, নোটিফিকেশন অগ্রাধিকার ও এলাকার রোগ সতর্কতা সেটিংস।"
            : "Language preference, theme selection, security settings, and alert subscriptions."
        }
      />

      <SettingsContainer
        profile={{
          ...profile,
          role: user?.role || profile.role,
        }}
        alertSubscription={alertSubscription}
        areas={areas}
        defaultTab={defaultTab}
      />
    </div>
  );
}
