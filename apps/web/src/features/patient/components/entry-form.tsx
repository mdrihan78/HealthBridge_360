"use client";

import * as React from "react";
import { RecordEntry, RecordEntryType } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useLocale } from "next-intl";

export interface EntryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry?: RecordEntry | null;
  defaultType?: RecordEntryType;
  patientId: string;
  onSaved: (entry: RecordEntry) => void;
}

export function EntryForm({
  open,
  onOpenChange,
  entry,
  defaultType = "condition",
  patientId,
  onSaved,
}: EntryFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full max-h-[90vh] overflow-y-auto rounded-2xl p-6">
        {open && (
          <EntryFormInner
            key={entry ? entry.id : `new-${defaultType}`}
            entry={entry}
            defaultType={defaultType}
            patientId={patientId}
            onSaved={onSaved}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function EntryFormInner({
  entry,
  defaultType,
  patientId,
  onSaved,
  onClose,
}: {
  entry?: RecordEntry | null;
  defaultType: RecordEntryType;
  patientId: string;
  onSaved: (entry: RecordEntry) => void;
  onClose: () => void;
}) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const isEditing = Boolean(entry);

  const entryDetails = (entry?.details as Record<string, string>) || {};

  const [type, setType] = React.useState<RecordEntryType>(entry?.type || defaultType);
  const [title, setTitle] = React.useState<string>(entry?.title || "");
  const [occurredOn, setOccurredOn] = React.useState<string>(
    entry?.occurred_on || new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = React.useState<string>(entryDetails.notes || "");

  // Lab specific
  const [labValue, setLabValue] = React.useState<string>(entryDetails.value || "");
  const [labUnit, setLabUnit] = React.useState<string>(entryDetails.unit || "");
  const [labRef, setLabRef] = React.useState<string>(entryDetails.referenceRange || "");

  // Medication specific
  const [medDose, setMedDose] = React.useState<string>(entryDetails.dose || "");
  const [medFreq, setMedFreq] = React.useState<string>(entryDetails.frequency || "");
  const [medDuration, setMedDuration] = React.useState<string>(entryDetails.duration || "");

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      const { createRecordEntry, updateRecordEntry } = await import("../api/patient-client");

      const detailsPayload: Record<string, unknown> = { notes: notes.trim() };
      if (type === "lab_value") {
        detailsPayload.value = labValue.trim();
        detailsPayload.unit = labUnit.trim();
        detailsPayload.referenceRange = labRef.trim();
      } else if (type === "medication") {
        detailsPayload.dose = medDose.trim();
        detailsPayload.frequency = medFreq.trim();
        detailsPayload.duration = medDuration.trim();
      }

      let saved: RecordEntry;
      if (entry) {
        saved = await updateRecordEntry(entry.id, {
          title: title.trim(),
          type,
          occurred_on: occurredOn || null,
          details: detailsPayload,
        });
      } else {
        saved = await createRecordEntry({
          patient_id: patientId,
          type,
          title: title.trim(),
          occurred_on: occurredOn || null,
          details: detailsPayload,
          source: "patient",
          created_by: patientId,
        });
      }

      onSaved(saved);
      onClose();
    } catch (err) {
      console.error("Failed to save entry:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeOptions: Array<{ value: RecordEntryType; labelEn: string; labelBn: string }> = [
    { value: "condition", labelEn: "Condition / Diagnosis", labelBn: "শারীরিক অবস্থা / রোগ" },
    { value: "allergy", labelEn: "Allergy", labelBn: "অ্যালার্জি" },
    { value: "medication", labelEn: "Medication", labelBn: "ওষুধ" },
    { value: "lab_value", labelEn: "Lab Test / Vital", labelBn: "ল্যাব টেস্ট বা ভাইটাল" },
    { value: "surgery", labelEn: "Surgery / Procedure", labelBn: "অপারেশন / সার্জারি" },
    { value: "vaccination", labelEn: "Vaccination", labelBn: "টিকা / ভ্যাকসিন" },
    { value: "family_history", labelEn: "Family History", labelBn: "পারিবারিক রোগ ইতিহাস" },
    { value: "note", labelEn: "Clinical Note", labelBn: "ব্যক্তিগত স্বাস্থ্য নোট" },
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {isEditing
            ? isBn
              ? "রেকর্ড সম্পাদনা করুন"
              : "Edit Health Entry"
            : isBn
            ? "স্বাস্থ্য রেকর্ডে তথ্য যোগ করুন"
            : "Add Health Entry"}
        </DialogTitle>
        <DialogDescription className="text-xs text-slate-500">
          {isBn
            ? "আপনার আজীবনের স্বাস্থ্য রেকর্ডে নতুন তথ্য সংযোজন করুন"
            : "Add records to your personal lifelong medical record"}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {/* Type Selector */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "তথ্যের ধরণ" : "Entry Category"}
          </Label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as RecordEntryType)}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {typeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isBn ? opt.labelBn : opt.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "শিরোনাম / নাম" : "Title / Name"} <span className="text-red-500">*</span>
          </Label>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === "medication"
                ? isBn
                  ? "যেমন: মন্টিলুকাস্ট ১০ মি.গ্রা."
                  : "e.g. Montelukast 10mg"
                : type === "allergy"
                ? isBn
                  ? "যেমন: পেনিসিলিন অ্যালার্জি"
                  : "e.g. Penicillin allergy"
                : type === "lab_value"
                ? isBn
                  ? "যেমন: HbA1c টেস্ট বা রক্তচাপ"
                  : "e.g. Fasting Blood Sugar or HbA1c"
                : isBn
                ? "শিরোনাম লিখুন"
                : "Enter title"
            }
            className="rounded-xl h-11"
          />
        </div>

        {/* Occurred Date */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "তারিখ" : "Date"}
          </Label>
          <Input
            type="date"
            value={occurredOn}
            onChange={(e) => setOccurredOn(e.target.value)}
            className="rounded-xl h-11"
          />
        </div>

        {/* Lab Value Specific Fields */}
        {type === "lab_value" && (
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "ফলাফল মান" : "Result Value"}
              </Label>
              <Input
                value={labValue}
                onChange={(e) => setLabValue(e.target.value)}
                placeholder="e.g. 5.9"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "পরিমাপক একক" : "Unit"}
              </Label>
              <Input
                value={labUnit}
                onChange={(e) => setLabUnit(e.target.value)}
                placeholder="e.g. %, mg/dL, mmHg"
                className="h-9 text-xs"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "স্বাভাবিক মাত্রা (ঐচ্ছিক)" : "Normal / Ref Range (optional)"}
              </Label>
              <Input
                value={labRef}
                onChange={(e) => setLabRef(e.target.value)}
                placeholder="e.g. 70 - 110 mg/dL"
                className="h-9 text-xs"
              />
            </div>
          </div>
        )}

        {/* Medication Specific Fields */}
        {type === "medication" && (
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "মাত্রা (Dose)" : "Dose"}
              </Label>
              <Input
                value={medDose}
                onChange={(e) => setMedDose(e.target.value)}
                placeholder="e.g. 10mg, 1 tab"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "কতবার (Frequency)" : "Frequency"}
              </Label>
              <Input
                value={medFreq}
                onChange={(e) => setMedFreq(e.target.value)}
                placeholder="e.g. 1-0-1 or Night"
                className="h-9 text-xs"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {isBn ? "সময়কাল (Duration)" : "Duration"}
              </Label>
              <Input
                value={medDuration}
                onChange={(e) => setMedDuration(e.target.value)}
                placeholder="e.g. 30 days, Ongoing"
                className="h-9 text-xs"
              />
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "অতিরিক্ত বিবরণ / নোট" : "Notes / Clinical details"}
          </Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isBn
                ? "কোনো সতর্কতা বা সংশ্লিষ্ট ডাক্তারের পরামর্শ লিখুন"
                : "Add any relevant instructions, doctor guidance, or observations"
            }
            className="rounded-xl min-h-[75px] text-xs resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl h-10 px-4 text-xs"
          >
            {isBn ? "বাতিল" : "Cancel"}
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !title.trim()}
            className="rounded-xl h-10 px-5 text-xs bg-teal-600 hover:bg-teal-700 text-white"
          >
            {isSubmitting
              ? isBn
                ? "সংরক্ষণ হচ্ছে..."
                : "Saving..."
              : isEditing
              ? isBn
                ? "আপডেট করুন"
                : "Update Entry"
              : isBn
              ? "সংরক্ষণ করুন"
              : "Save Entry"}
          </Button>
        </div>
      </form>
    </>
  );
}
