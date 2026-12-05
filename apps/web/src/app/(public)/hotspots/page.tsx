import * as React from "react";
import dynamic from "next/dynamic";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { fetchDistrictHotspots } from "@/features/hotspots/api/hotspots-api";
import { ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const HotspotsPublicView = dynamic(
  () => import("@/features/hotspots/components/hotspots-public-view").then((mod) => mod.HotspotsPublicView),
  {
    loading: () => (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-[480px] w-full rounded-2xl" />
      </div>
    ),
  }
);

export const metadata = {
  title: "Community Disease Hotspots | HealthBridge 360",
  description: "Anonymous, district-level disease cluster surveillance across Bangladesh.",
};

export default async function HotspotsPublicPage() {
  const locale = await getLocale();
  const isBn = locale === "bn";

  const initialSummaries = await fetchDistrictHotspots(4, "all");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title={isBn ? "সংক্রামক রোগ হটস্পট মানচিত্র" : "Disease Outbreak Hotspots"}
          description={
            isBn
              ? "জেলা ও উপজেলাভিত্তিক ডেঙ্গুসহ বিভিন্ন রোগের লাইভ আপডেট।"
              : "Live district and upazila outbreak updates across Bangladesh."
          }
        />
        <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 text-teal-800 dark:text-teal-200 text-xs font-medium">
          <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
          <span>{isBn ? "তথ্য সম্পূর্ণ গোপনীয় ও সুরক্ষিত" : "Anonymous & Protected"}</span>
        </div>
      </div>

      <HotspotsPublicView initialSummaries={initialSummaries} isBn={isBn} />
    </div>
  );
}
