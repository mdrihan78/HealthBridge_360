"use client";

import * as React from "react";
import {
  FileText,
  Pill,
  TestTube2,
  Stethoscope,
  ChevronRight,
} from "lucide-react";
import type { WholeLifeRecord, DocumentRecord } from "../types";
import { formatBanglaDigits } from "@/lib/i18n";

export interface PatientTimelineProps {
  record: WholeLifeRecord;
  onOpenDocument?: (doc: DocumentRecord) => void;
  locale?: "bn" | "en";
}

interface TimelineItem {
  id: string;
  type: "prescription" | "test" | "document" | "record_entry";
  title: string;
  subtitle?: string;
  date: string;
  badge?: string;
  data: unknown;
}

export function PatientTimeline({
  record,
  onOpenDocument,
  locale = "bn",
}: PatientTimelineProps) {
  const isBn = locale === "bn";

  // Aggregate and sort all past medical events chronologically
  const timelineItems: TimelineItem[] = React.useMemo(() => {
    const list: TimelineItem[] = [];

    // Prescriptions
    record.prescriptions?.forEach((rx) => {
      const drugSummary = rx.items.map((i) => i.drug).slice(0, 2).join(", ");
      list.push({
        id: rx.id,
        type: "prescription",
        title: rx.doctor_name
          ? isBn
            ? `${rx.doctor_name}-এর প্রেসক্রিপশন`
            : `Prescription by ${rx.doctor_name}`
          : isBn
          ? "মেডিকেল প্রেসক্রিপশন"
          : "Prescription",
        subtitle: drugSummary ? `${drugSummary}...` : rx.notes || undefined,
        date: rx.created_at,
        badge: isBn
          ? `${formatBanglaDigits(rx.items.length)}টি ওষুধ`
          : `${rx.items.length} items`,
        data: rx,
      });
    });

    // Test Orders
    record.test_orders?.forEach((test) => {
      list.push({
        id: test.id,
        type: "test",
        title: test.test_name,
        subtitle: test.instructions || undefined,
        date: test.created_at,
        badge: test.status === "resulted" ? (isBn ? "রিপোর্ট প্রাপ্ত" : "Resulted") : (isBn ? "অর্ডারকৃত" : "Ordered"),
        data: test,
      });
    });

    // Documents
    record.documents?.forEach((doc) => {
      list.push({
        id: doc.id,
        type: "document",
        title: doc.title,
        subtitle: doc.ai_summary || undefined,
        date: doc.doc_date || doc.created_at,
        badge: doc.kind.replace("_", " "),
        data: doc,
      });
    });

    // Record entries
    record.record_entries?.forEach((entry) => {
      list.push({
        id: entry.id,
        type: "record_entry",
        title: entry.title,
        subtitle: entry.source === "doctor" ? (isBn ? "চিকিৎসক দ্বারা লিপিবদ্ধ" : "Recorded by doctor") : undefined,
        date: entry.occurred_on || entry.created_at,
        badge: entry.type,
        data: entry,
      });
    });

    // Sort newest first
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [record, isBn]);

  if (timelineItems.length === 0) {
    return (
      <div className="text-center py-8 text-ink-400 text-xs italic">
        {isBn
          ? "পূর্বে কোনো মেডিকেল ইতিহাস বা প্রেসক্রিপশন সংরক্ষিত নেই।"
          : "No previous clinical events or prescriptions on record."}
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-teal-600/20">
      {timelineItems.map((item) => {
        const isDoc = item.type === "document";

        return (
          <div key={item.id} className="relative group">
            {/* Timeline bullet icon */}
            <div className="absolute -left-6 top-1 size-5 rounded-full bg-card border-2 border-teal-600 flex items-center justify-center text-teal-600">
              {item.type === "prescription" && <Pill className="size-2.5" />}
              {item.type === "test" && <TestTube2 className="size-2.5" />}
              {item.type === "document" && <FileText className="size-2.5" />}
              {item.type === "record_entry" && <Stethoscope className="size-2.5" />}
            </div>

            <div
              onClick={() => {
                if (isDoc) {
                  onOpenDocument?.(item.data as DocumentRecord);
                }
              }}
              className={`p-3 rounded-xl border transition-all ${
                isDoc
                  ? "border-teal-600/25 hover:border-teal-600 bg-teal-50/20 hover:bg-teal-50/50 dark:hover:bg-teal-950/20 cursor-pointer shadow-2xs"
                  : "border-ink-100 dark:border-ink-800 bg-background"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-900 dark:text-ink-100 flex items-center gap-1.5">
                  <span>{item.title}</span>
                  {isDoc && <ChevronRight className="size-3 text-teal-600 shrink-0" />}
                </span>

                <span className="text-2xs font-mono text-ink-400 shrink-0">
                  {new Date(item.date).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              {item.subtitle && (
                <p className="mt-1 text-xs text-ink-600 dark:text-ink-300 line-clamp-2">
                  {item.subtitle}
                </p>
              )}

              {item.badge && (
                <div className="mt-2">
                  <span className="inline-block px-2 py-0.5 rounded text-2xs font-semibold bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300 capitalize">
                    {item.badge}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
