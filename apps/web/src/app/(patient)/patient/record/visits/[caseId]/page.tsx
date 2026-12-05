"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { VisitDetailView, QuickAddSheet } from "@/features/patient";
import { getVisitDetail } from "@/features/patient/api/patient-client";
import { VisitDetail } from "@/features/patient/types";
import { useLocale } from "next-intl";
import { AlertCircle } from "lucide-react";

export default function PatientVisitDetailPage() {
  const params = useParams();
  const caseId = (params?.caseId as string) || "case-mock-001";
  const locale = useLocale();
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState<boolean>(true);
  const [visit, setVisit] = React.useState<VisitDetail | null>(null);

  React.useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getVisitDetail(caseId);
        setVisit(data);
      } catch (err) {
        console.error("Failed to load visit details:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [caseId]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 pb-16">
      {/* Golden Product Rule Disclaimer Banner */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/60 dark:border-teal-900/60 text-xs text-teal-800 dark:text-teal-300 font-medium">
        <AlertCircle className="h-4 w-4 shrink-0 text-teal-600" />
        <span>
          {isBn
            ? "চিকিৎসকের পরামর্শ চূড়ান্ত। কোনো কম্পিউটার অ্যালগরিদম সরাসরি রোগ নির্ণয় করে না।"
            : "Doctor is the final validator. Computer-aided tools do not provide an automated diagnosis."}
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : visit ? (
        <VisitDetailView visit={visit} />
      ) : (
        <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">
            {isBn ? "ভিজিটের তথ্য পাওয়া যায়নি।" : "Visit not found."}
          </p>
        </div>
      )}

      {/* Floating Action Button */}
      <QuickAddSheet patientId={visit?.patient_id || ""} />
    </div>
  );
}
