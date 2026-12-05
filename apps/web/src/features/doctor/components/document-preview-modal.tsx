"use client";

import * as React from "react";
import { X, FileText, Calendar, HardDrive, CheckCircle2, ShieldCheck } from "lucide-react";
import type { DocumentRecord } from "../types";
import { logDoctorAccess } from "../api/doctor-api";

export interface DocumentPreviewModalProps {
  document: DocumentRecord | null;
  patientId: string;
  isOpen: boolean;
  onClose: () => void;
  locale?: "bn" | "en";
}

export function DocumentPreviewModal({
  document,
  patientId,
  isOpen,
  onClose,
  locale = "bn",
}: DocumentPreviewModalProps) {
  const isBn = locale === "bn";

  React.useEffect(() => {
    if (isOpen && document) {
      logDoctorAccess(patientId, "view_document", "document", document.id);
    }
  }, [isOpen, document, patientId]);

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-card border border-teal-600/30 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-ink-100 dark:border-ink-800 bg-teal-50/50 dark:bg-teal-950/30">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white">
              <FileText className="size-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-ink-900 dark:text-ink-50">
                {document.title}
              </h3>
              <div className="flex items-center gap-2 text-xs text-ink-500 dark:text-ink-400">
                <span className="flex items-center gap-1">
                  <Calendar className="size-3" />
                  {document.doc_date}
                </span>
                <span>•</span>
                <span className="capitalize">{document.kind.replace("_", " ")}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-ink-400 hover:text-ink-900 dark:hover:text-ink-100 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* AI Extraction Banner */}
          {document.ai_summary && (
            <div className="rounded-xl border border-teal-600/20 bg-teal-50/60 dark:bg-teal-950/20 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                <CheckCircle2 className="size-4 text-teal-600 shrink-0" />
                <span>{isBn ? "কৃত্রিম বুদ্ধিমত্তা (AI) বিশ্লেষিত সারসংক্ষেপ:" : "Gemini AI Extracted Summary:"}</span>
              </div>
              <p className="text-sm text-ink-800 dark:text-ink-200 leading-relaxed">
                {document.ai_summary}
              </p>
            </div>
          )}

          {/* Extracted Structured Key-Values */}
          {document.extracted && Object.keys(document.extracted).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500">
                {isBn ? "শনাক্তকৃত ক্লিনিক্যাল মান (Values):" : "Identified Clinical Parameters:"}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(document.extracted).map(([key, val]) => (
                  <div
                    key={key}
                    className="p-2.5 rounded-lg border border-ink-100 dark:border-ink-800 bg-ink-50/50 dark:bg-ink-900/40"
                  >
                    <span className="block text-2xs uppercase text-ink-400 font-semibold truncate">
                      {key.replace(/_/g, " ")}
                    </span>
                    <span className="text-sm font-bold text-ink-900 dark:text-ink-100">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document Viewer Frame Placeholder */}
          <div className="border border-dashed border-teal-600/30 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-teal-50/20 dark:bg-teal-950/10 space-y-2">
            <HardDrive className="size-8 text-teal-600 dark:text-teal-400" />
            <div>
              <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                {document.title}
              </p>
              <p className="text-xs text-ink-500 font-mono">
                {document.storage_path} ({Math.round(document.size_bytes / 1024)} KB)
              </p>
            </div>
            <p className="text-xs text-teal-700 dark:text-teal-300 flex items-center gap-1 font-medium">
              <ShieldCheck className="size-3.5" />
              {isBn
                ? "সুরক্ষিত হেলথব্রিজ মেডিকেল ভল্ট দ্বারা সংরক্ষিত"
                : "Protected under encrypted HealthBridge Medical Vault"}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-ink-100 dark:border-ink-800 flex justify-end gap-2 bg-background">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-ink-100 hover:bg-ink-200 text-ink-800 dark:bg-ink-800 dark:hover:bg-ink-700 dark:text-ink-200 transition-colors"
          >
            {isBn ? "বন্ধ করুন" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
