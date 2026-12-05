import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { AiStatsClient } from "@/features/admin/components/ai-stats-client";

export default async function AdminAiStatsPage() {
  await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "এআই ক্যালিব্রেশন ও ডায়াগনস্টিক পরিসংখ্যান" : "AI Calibration & Diagnostic Statistics"}
        description={
          isBn
            ? "রোগীর লক্ষণের বিপরীতে এআই-এর সম্ভাব্যতা এবং চিকিৎসকের চূড়ান্ত রোগ নির্ণয়ের তুলনামূলক পর্যবেক্ষণ ও অডিট ড্যাশবোর্ড।"
            : "Dataset likelihood calibration metrics vs physician confirmed diagnoses. Confidential administrative quality console."
        }
      />

      <AiStatsClient locale={isBn ? "bn" : "en"} />
    </div>
  );
}
