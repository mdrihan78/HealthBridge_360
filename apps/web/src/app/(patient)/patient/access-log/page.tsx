"use client";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AccessLogTable,
  QuickAddSheet,
} from "@/features/patient";
import { getAccessLogs } from "@/features/patient/api/patient-client";
import { AccessLog } from "@/features/patient/types";
import { useTranslations } from "next-intl";

export default function PatientAccessLogPage() {
  const t = useTranslations("patient.accessLog");

  const [loading, setLoading] = React.useState<boolean>(true);
  const [logs, setLogs] = React.useState<AccessLog[]>([]);
  const [filterDate, setFilterDate] = React.useState<string>("");

  React.useEffect(() => {
    let ignore = false;
    async function fetchLogs() {
      try {
        setLoading(true);
        const data = await getAccessLogs("mock-user-001", filterDate || undefined);
        if (!ignore) {
          setLogs(data);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load access logs:", err);
          setLoading(false);
        }
      }
    }
    void fetchLogs();
    return () => {
      ignore = true;
    };
  }, [filterDate]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 pb-16">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("title")}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {t("subtitle")}
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
      ) : (
        <AccessLogTable
          logs={logs}
          filterDate={filterDate}
          onFilterDateChange={setFilterDate}
        />
      )}

      {/* Shared FAB */}
      <QuickAddSheet patientId="mock-user-001" />
    </div>
  );
}
