"use client";

import * as React from "react";
import { Plus, Activity, FileUp, HeartPulse, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { EntryForm } from "./entry-form";
import { DocumentUploadZone } from "./document-upload-zone";
import { RecordEntry, RecordEntryType, PatientDocument } from "../types";
import { useLocale } from "next-intl";

export interface QuickAddSheetProps {
  patientId: string;
  onEntryAdded?: (entry: RecordEntry) => void;
  onDocumentAdded?: (doc: PatientDocument) => void;
  className?: string;
}

export function QuickAddSheet({
  patientId,
  onEntryAdded,
  onDocumentAdded,
  className = "",
}: QuickAddSheetProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [entryModalOpen, setEntryModalOpen] = React.useState(false);
  const [docModalOpen, setDocModalOpen] = React.useState(false);
  const [selectedEntryType, setSelectedEntryType] = React.useState<RecordEntryType>("condition");

  const handleOpenEntry = (type: RecordEntryType) => {
    setSelectedEntryType(type);
    setSheetOpen(false);
    setEntryModalOpen(true);
  };

  const handleOpenDoc = () => {
    setSheetOpen(false);
    setDocModalOpen(true);
  };

  return (
    <>
      {/* Floating Action Button */}
      <div
        className={`fixed bottom-20 md:bottom-8 right-5 md:right-8 z-40 ${className}`}
      >
        <Button
          onClick={() => setSheetOpen(true)}
          className="h-13 px-4 rounded-full bg-teal-600 hover:bg-teal-700 text-white shadow-lg hover:shadow-teal-600/25 flex items-center gap-2 border border-teal-500/30 transition-transform active:scale-95"
          aria-label={isBn ? "রেকর্ডে যোগ করুন" : "Add to record"}
        >
          <Plus className="h-5 w-5" />
          <span className="font-semibold text-xs pr-1">
            {isBn ? "রেকর্ডে যোগ করুন" : "Add to Record"}
          </span>
        </Button>
      </div>

      {/* Choice Sheet Modal */}
      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent className="max-w-md w-full p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "স্বাস্থ্য রেকর্ডে কী যোগ করতে চান?" : "What would you like to add?"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {isBn
                ? "আপনার স্বাস্থ্য ইতিহাস সব সময় আপডেট রাখুন"
                : "Keep your lifelong health history comprehensive and updated"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-2.5 pt-3">
            {/* Health Entry Option */}
            <button
              onClick={() => handleOpenEntry("condition")}
              className="flex items-start gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/20 text-left transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? "শারীরিক অবস্থা বা রোগ তথ্য" : "Health Condition or Diagnosis"}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isBn
                    ? "ডায়াবেটিস, উচ্চ রক্তচাপ, হাঁপানি বা পরিচিত রোগ বিবরণী"
                    : "Add diagnosed chronic conditions or past illnesses"}
                </p>
              </div>
            </button>

            {/* Document Upload Option */}
            <button
              onClick={handleOpenDoc}
              className="flex items-start gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/20 text-left transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <FileUp className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? "প্রেসক্রিপশন বা টেস্ট রিপোর্ট আপলোড" : "Upload Medical Document"}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isBn
                    ? "প্রেসক্রিপশন, রক্ত পরীক্ষার রিপোর্ট, এক্স-রে বা ছবি (PDF/JPG)"
                    : "Upload prescription, lab test, X-ray, or hospital discharge"}
                </p>
              </div>
            </button>

            {/* Lab Test / Vital Sign Option */}
            <button
              onClick={() => handleOpenEntry("lab_value")}
              className="flex items-start gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/20 text-left transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? "ল্যাব টেস্ট বা ভাইটাল সাইন লগ" : "Log Lab Test or Vital Sign"}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isBn
                    ? "HbA1c, রক্তচাপ, ক্রিয়েটিনিন বা সুগারের মাত্রা লিপিবদ্ধ করুন"
                    : "Log blood glucose, HbA1c, creatinine, or blood pressure"}
                </p>
              </div>
            </button>

            {/* Medication Option */}
            <button
              onClick={() => handleOpenEntry("medication")}
              className="flex items-start gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/20 text-left transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? "বর্তমান ওষুধ বিবরণ" : "Current Medication"}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isBn
                    ? "নিয়মিত সেবনকৃত ওষুধের নাম, মাত্রা এবং খাওয়ার নিয়ম"
                    : "Record regular medicines, dose, and frequency"}
                </p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Entry Form Modal */}
      <EntryForm
        open={entryModalOpen}
        onOpenChange={setEntryModalOpen}
        defaultType={selectedEntryType}
        patientId={patientId}
        onSaved={(newEntry) => {
          onEntryAdded?.(newEntry);
        }}
      />

      {/* Document Upload Modal */}
      <Dialog open={docModalOpen} onOpenChange={setDocModalOpen}>
        <DialogContent className="max-w-lg w-full p-6 rounded-2xl">
          <DocumentUploadZone
            patientId={patientId}
            onUploaded={(newDoc) => {
              setDocModalOpen(false);
              onDocumentAdded?.(newDoc);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
