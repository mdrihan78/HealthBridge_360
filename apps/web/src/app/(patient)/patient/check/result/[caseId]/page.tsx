import * as React from "react";
import { getLocale } from "next-intl/server";
import { fetchPatientCaseView } from "@/features/interview/api/interview-client";
import { ResultView } from "@/features/interview/components/result-view";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";

export default async function PatientCheckResultPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  const locale = await getLocale();
  const normalizedLocale = locale === "bn" ? "bn" : "en";

  const caseRecord = await fetchPatientCaseView(caseId);

  if (!caseRecord) {
    return (
      <div className="mx-auto max-w-xl py-12 px-4">
        <EmptyState
          title={
            normalizedLocale === "bn"
              ? "কেস রেকর্ড পাওয়া যায়নি"
              : "Case Record Not Found"
          }
          description={
            normalizedLocale === "bn"
              ? "অনুরোধকৃত লক্ষণ মূল্যায়নের কেসটি খুঁজে পাওয়া যায়নি।"
              : "We could not find the requested case assessment."
          }
          icon={ShieldAlert}
          actionLabel={
            normalizedLocale === "bn"
              ? "নতুন মূল্যায়ন শুরু করুন"
              : "Start New Check"
          }
          actionHref="/patient/check"
        />
      </div>
    );
  }

  return <ResultView caseRecord={caseRecord} locale={normalizedLocale} />;
}
