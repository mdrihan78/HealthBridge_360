import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { getAdminOverview } from "@/features/admin/server/admin-server";
import { OverviewClient } from "@/features/admin/components/overview-client";

export default async function AdminOverviewPage() {
  await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  const { stats, weeklyTrends, pendingItems } = await getAdminOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "প্রশাসনিক ওভারভিউ" : "Administrative Overview"}
        description={
          isBn
            ? "স্বাস্থ্যসেবা প্ল্যাটফর্মের সামগ্রিক পরিসংখ্যান, ব্যবহারকারী এবং সক্রিয় কেস।"
            : "Platform health indicators, active cases, doctor verifications, and outbreak telemetry."
        }
      />

      <OverviewClient
        stats={stats}
        weeklyTrends={weeklyTrends}
        pendingItems={pendingItems}
        locale={locale}
      />
    </div>
  );
}
