import * as React from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { DisclaimerBanner } from "@/components/ui/disclaimer-banner";
import { fetchOutbreakSignals } from "@/features/hotspots/api/hotspots-api";
import { AdminSignalsView } from "@/features/hotspots/components/admin-signals-view";

export const metadata = {
  title: "Outbreak Signals & Broadcast Alerts | Admin HealthBridge 360",
  description: "Review algorithmic anomaly signals, approve advisories, and broadcast community alerts.",
};

export default async function AdminOutbreaksPage() {
  const locale = await getLocale();
  const isBn = locale === "bn";

  const initialSignals = await fetchOutbreakSignals();

  return (
    <div className="space-y-6">
      <DisclaimerBanner locale={isBn ? "bn" : "en"} />

      <PageHeader
        title={isBn ? "সংক্রামক রোগ সিগন্যাল ও কমিউনিটি সতর্কতা" : "Outbreak Signals & Community Alerts"}
        description={
          isBn
            ? "ডেঙ্গুসহ বিভিন্ন রোগের অ্যালগোরিদমিক ক্লাস্টার সিগন্যাল পর্যালোচনা, অনুমোদন এবং নিবন্ধিত গ্রাহকদের সতর্কতা প্রদান।"
            : "Review algorithmic cluster signals, prepare vetted prevention advisories, and broadcast community alerts."
        }
        actions={
          <Link
            href="/hotspots"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <MapPin className="h-4 w-4" />
            <span>{isBn ? "লাইভ হটস্পট ম্যাপ দেখুন" : "View Live Hotspot Map"}</span>
          </Link>
        }
      />

      <AdminSignalsView initialSignals={initialSignals} isBn={isBn} />
    </div>
  );
}
