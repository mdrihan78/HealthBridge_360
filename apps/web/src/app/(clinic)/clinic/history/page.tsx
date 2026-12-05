"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowLeft, CheckCircle2, ClipboardList, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { fetchClinicSentReports } from "@/features/clinic/api/clinic-api";
import type { ClinicTestResult } from "@/features/shared/medical-bridge";

export default function ClinicHistoryPage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [reports, setReports] = React.useState<ClinicTestResult[]>([]);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    fetchClinicSentReports().then(setReports);
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.patient_name.toLowerCase().includes(q) ||
        r.patient_health_id.toLowerCase().includes(q) ||
        r.test_name.toLowerCase().includes(q)
    );
  }, [reports, query]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/clinic"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-teal-600 mb-1.5 font-medium"
          >
            <ArrowLeft className="size-4" />
            <span>{isBn ? "রিপোর্ট পাঠানোর পেজে ফিরুন" : "Back to Send Report"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ClipboardList className="size-6 text-teal-600" />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {isBn ? "প্রেরিত ল্যাব রিপোর্টসমূহ" : "Sent Diagnostic Reports"}
            </h1>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isBn ? "রোগী বা টেস্ট খুঁজুন..." : "Search patient or test..."}
            className="pl-9 rounded-xl h-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed text-center text-sm text-slate-500">
          {isBn ? "কোনো প্রেরিত রিপোর্ট পাওয়া যায়নি।" : "No sent reports found."}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400">
                    {r.patient_health_id}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {r.patient_name} &mdash; {r.test_name}
                  </h3>
                  <Badge
                    variant="outline"
                    className={
                      r.result_status === "urgent"
                        ? "bg-red-50 text-red-700 border-red-300 text-[10px]"
                        : r.result_status === "abnormal"
                        ? "bg-amber-50 text-amber-700 border-amber-300 text-[10px]"
                        : "bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]"
                    }
                  >
                    {r.result_status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {r.result_value}
                </p>
                <p className="text-[11px] text-slate-500">
                  {r.clinic_name} &bull; {new Date(r.delivered_at).toLocaleString(isBn ? "bn-BD" : "en-US")}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="size-4" />
                <span>{isBn ? "রোগীর কাছে পৌঁছেছে" : "Delivered to Patient"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
