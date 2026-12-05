import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { fetchPatientFollowUps, FollowUpsContainer } from "@/features/followups";

export default async function PatientFollowUpsPage() {
  const locale = await getLocale();
  const isBn = locale === "bn";

  const items = await fetchPatientFollowUps();

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "পরামর্শ পরবর্তী ফলো-আপ" : "Post-Visit Follow-ups"}
        description={
          isBn
            ? "ডাক্তারের পরামর্শের পর আপনার শারীরিক অগ্রগতির তথ্য জানিয়ে সুস্থতা নিশ্চিত করুন।"
            : "Report your recovery progress back to your doctor to close the care loop."
        }
      />

      <FollowUpsContainer initialItems={items} />
    </div>
  );
}
