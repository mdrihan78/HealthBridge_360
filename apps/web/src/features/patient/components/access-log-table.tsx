"use client";

import * as React from "react";
import { AccessLog } from "../types";
import { ShieldCheck, Calendar, Eye, FileText, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useLocale } from "next-intl";

export interface AccessLogTableProps {
  logs: AccessLog[];
  filterDate: string;
  onFilterDateChange: (date: string) => void;
  className?: string;
}

export function AccessLogTable({
  logs,
  filterDate,
  onFilterDateChange,
  className = "",
}: AccessLogTableProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const getActionLabel = (action: string) => {
    switch (action) {
      case "VIEWED_HEALTH_RECORD":
        return isBn ? "স্বাস্থ্য রেকর্ড দেখেছেন" : "Viewed Health Record";
      case "VIEWED_DOCUMENT":
        return isBn ? "মেডিকেল রিপোর্ট দেখেছেন" : "Viewed Medical Document";
      case "VIEWED_PROFILE_SUMMARY":
        return isBn ? "প্রোফাইল সারসংক্ষেপ দেখেছেন" : "Viewed Profile Summary";
      case "ADDED_RECORD_ENTRY":
        return isBn ? "নতুন স্বাস্থ্য তথ্য যোগ করেছেন" : "Added Health Entry";
      case "ALLOCATED_AS_PRIMARY_DOCTOR":
        return isBn ? "মূল চিকিৎসক হিসেবে নিযুক্ত" : "Allocated as Primary Doctor";
      case "REVOKED_PRIMARY_DOCTOR_ACCESS":
        return isBn ? "অনুমতি প্রত্যাহার করা হয়েছে" : "Access Revoked";
      default:
        return action.replace(/_/g, " ");
    }
  };

  const getResourceIcon = (resourceType: string) => {
    switch (resourceType) {
      case "documents":
        return <FileText className="h-4 w-4" />;
      case "record_entries":
        return <Activity className="h-4 w-4" />;
      default:
        return <Eye className="h-4 w-4" />;
    }
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Privacy Guarantee Banner */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/60 text-xs">
        <div className="h-8 w-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="space-y-0.5">
          <h4 className="font-bold text-teal-900 dark:text-teal-200">
            {isBn ? "১০০% স্বচ্ছতা ও ডেটা প্রাইভেসি নিশ্চয়তা" : "100% Transparency & Access Auditing"}
          </h4>
          <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
            {isBn
              ? "আপনার সম্মতি ছাড়া কোনো চিকিৎসক আপনার স্বাস্থ্য তথ্য দেখতে পারেন না। কোন ডাক্তার কখন আপনার ফাইল দেখেছেন, তা এই লগে সংরক্ষিত থাকে।"
              : "No doctor can access your health data without active consent. Every view or clinical update is recorded here in real-time."}
          </p>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "তারিখ অনুযায়ী ফিল্টার:" : "Filter by Date:"}
          </span>
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => onFilterDateChange(e.target.value)}
            className="h-9 text-xs rounded-xl w-36"
          />
          {filterDate && (
            <button
              onClick={() => onFilterDateChange("")}
              className="text-xs text-teal-600 hover:underline font-medium"
            >
              {isBn ? "মুছুন" : "Clear"}
            </button>
          )}
        </div>

        <span className="text-xs text-slate-500">
          {logs.length} {isBn ? "টি রেকর্ড পাওয়া গেছে" : "audit events"}
        </span>
      </div>

      {/* Table / List */}
      {logs.length === 0 ? (
        <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <Eye className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            {isBn ? "এই তারিখে কোনো অ্যাক্সেস লগ পাওয়া যায়নি" : "No access logs recorded for this period"}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.map((log) => {
              const formattedDateTime = new Date(log.created_at).toLocaleString(
                isBn ? "bn-BD" : "en-US",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              return (
                <div
                  key={log.id}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                      {getResourceIcon(log.resource_type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {log.doctor_name || "Registered Doctor"}
                        </span>
                        {log.doctor_specialty && (
                          <span className="text-[11px] text-teal-700 dark:text-teal-400">
                            &bull; {log.doctor_specialty}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {getActionLabel(log.action)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                      {formattedDateTime}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
