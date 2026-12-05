import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { getSessionUser } from "@/lib/session";
import { NotificationsList } from "@/features/notifications";

export default async function NotificationsPage() {
  const locale = await getLocale();
  const isBn = locale === "bn";
  const user = await getSessionUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "বিজ্ঞপ্তি কেন্দ্র" : "Notifications & Alerts"}
        description={
          isBn
            ? "ডাক্তারের পরামর্শের আপডেট, ফলো-আপ রিমাইন্ডার এবং এলাকার সংক্রামক রোগ সতর্কতা।"
            : "Clinical updates, post-consultation follow-ups, and community outbreak advisories."
        }
      />

      <NotificationsList userId={user?.id} />
    </div>
  );
}
