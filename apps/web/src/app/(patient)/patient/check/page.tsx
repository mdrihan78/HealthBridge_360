import * as React from "react";
import { getLocale } from "next-intl/server";
import { InterviewFlow } from "@/features/interview/components/interview-flow";

export default async function PatientCheckInterviewPage() {
  const locale = await getLocale();
  const normalizedLocale = locale === "bn" ? "bn" : "en";

  return <InterviewFlow locale={normalizedLocale} />;
}
