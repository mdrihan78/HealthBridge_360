"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import Link from "next/link";
import {
  ChevronLeft,
  Plus,
  RefreshCw,
  HeartPulse,
  AlertTriangle,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { WholeLifeRecord, RecordEntry } from "@/features/doctor/types";
import {
  getPatientWholeLifeRecord,
  addDoctorRecordEntry,
  logDoctorAccess,
} from "@/features/doctor/api/doctor-api";
import { PatientTimeline } from "@/features/doctor/components/patient-timeline";
import { DocumentPreviewModal } from "@/features/doctor/components/document-preview-modal";
import { DisclaimerBanner } from "@/components/ui/disclaimer-banner";
import { DiseaseHistoryBoard } from "@/features/shared/components/disease-history-board";
import { getSharedDiseaseEpisodes } from "@/features/shared/medical-bridge";
import { formatBanglaDigits } from "@/lib/i18n";

export default function DoctorPatientRecordDetailPage() {
  const params = useParams();
  const patientId = (params?.id as string) || "pat-001";
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [record, setRecord] = React.useState<WholeLifeRecord | null>(null);
  const [activeTab, setActiveTab] = React.useState<"timeline" | "profile" | "add_entry">("timeline");
  const [previewDoc, setPreviewDoc] = React.useState<WholeLifeRecord["documents"][0] | null>(null);

  // New Record Entry Form State
  const [entryType, setEntryType] = React.useState<RecordEntry["type"]>("note");
  const [entryTitle, setEntryTitle] = React.useState("");
  const [entryDetails, setEntryDetails] = React.useState("");
  const [entryDate, setEntryDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [isSubmittingEntry, setIsSubmittingEntry] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;

    async function loadRecord() {
      setIsLoading(true);
      try {
        const r = await getPatientWholeLifeRecord(patientId);
        if (!isMounted) return;
        setRecord(r);

        // Audit logging
        await logDoctorAccess(patientId, "view_patient_directory_record", "patient", patientId);
      } catch (err) {
        console.error("Failed to load patient record:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadRecord();

    return () => {
      isMounted = false;
    };
  }, [patientId]);

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryTitle.trim()) return;

    setIsSubmittingEntry(true);
    try {
      await addDoctorRecordEntry(patientId, {
        type: entryType,
        title: entryTitle.trim(),
        details: { notes: entryDetails.trim() },
        occurred_on: entryDate,
      });

      toast.success(
        isBn
          ? "রেকর্ড এন্ট্রি সফলভাবে যুক্ত হয়েছে।"
          : "Record entry added successfully to patient's lifelong file."
      );

      // Re-fetch record
      const updated = await getPatientWholeLifeRecord(patientId);
      if (updated) setRecord(updated);

      setEntryTitle("");
      setEntryDetails("");
      setActiveTab("timeline");
    } catch (err) {
      console.error("Failed to add entry:", err);
      toast.error(isBn ? "এন্ট্রি যোগ করতে সমস্যা হয়েছে।" : "Failed to add record entry.");
    } finally {
      setIsSubmittingEntry(false);
    }
  };

  if (isLoading || !record) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="size-8 text-teal-600 animate-spin" />
        <p className="text-sm font-medium text-ink-500">
          {isBn ? "রোগীর সম্পূর্ণ রেকর্ড লোড হচ্ছে..." : "Loading patient lifelong record..."}
        </p>
      </div>
    );
  }

  const { patient, allergies, chronic_conditions } = record;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Top Disclaimer Banner */}
      <DisclaimerBanner locale={locale} />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 md:p-5 rounded-2xl border border-teal-600/15 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href="/doctor/patients"
            className="flex size-9 items-center justify-center rounded-xl bg-ink-100 hover:bg-teal-50 dark:bg-ink-800 dark:hover:bg-teal-950/40 text-ink-600 hover:text-teal-700 transition-colors"
          >
            <ChevronLeft className="size-5" />
          </Link>

          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-ink-900 dark:text-ink-50">
              {patient.full_name}
            </h1>
            <p className="text-xs text-ink-500">
              {patient.age ? (isBn ? `${formatBanglaDigits(patient.age)} বছর` : `${patient.age}y`) : "--"},{" "}
              {patient.sex === "male"
                ? isBn
                  ? "পুরুষ"
                  : "Male"
                : patient.sex === "female"
                ? isBn
                  ? "মহিলা"
                  : "Female"
                : patient.sex || "--"}
              {patient.blood_group && ` • Blood: ${patient.blood_group}`}
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setActiveTab("timeline")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "timeline"
                ? "bg-teal-600 text-white shadow-2xs"
                : "bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
            }`}
          >
            {isBn ? "টাইমলাইন" : "Timeline"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "profile"
                ? "bg-teal-600 text-white shadow-2xs"
                : "bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
            }`}
          >
            {isBn ? "প্রোফাইল ও রোগসমূহ" : "Profile & Vitals"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("add_entry")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "add_entry"
                ? "bg-teal-600 text-white shadow-2xs"
                : "bg-teal-50 text-teal-800 border border-teal-600/30 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-300"
            }`}
          >
            <Plus className="size-3.5" />
            <span>{isBn ? "ক্লিনিক্যাল এন্ট্রি যোগ করুন" : "Add Record Entry"}</span>
          </button>
        </div>
      </div>

      {/* Main Content Areas */}
      {activeTab === "timeline" && (
        <div className="space-y-6">
          <DiseaseHistoryBoard
            episodes={getSharedDiseaseEpisodes(patientId)}
            bloodGroup={patient.blood_group}
            allergies={allergies}
            chronicConditions={chronic_conditions}
            locale={locale}
          />
          <div className="rounded-2xl border border-teal-600/15 bg-card p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-ink-900 dark:text-ink-50">
              {isBn ? "বিস্তারিত ইভেন্ট টাইমলাইন" : "Detailed Clinical Event Log"}
            </h2>
            <PatientTimeline
              record={record}
              onOpenDocument={(doc) => setPreviewDoc(doc)}
              locale={locale}
            />
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="space-y-4">
          {/* Demographics Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-teal-600/15 bg-card space-y-1">
              <span className="text-2xs font-bold uppercase text-ink-400">
                {isBn ? "রক্তের গ্রুপ" : "Blood Group"}
              </span>
              <p className="text-lg font-extrabold text-teal-700 dark:text-teal-300">
                {patient.blood_group || "--"}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-teal-600/15 bg-card space-y-1">
              <span className="text-2xs font-bold uppercase text-ink-400">
                {isBn ? "জরুরি অভিভাবক" : "Emergency Contact"}
              </span>
              <p className="text-sm font-bold text-ink-900 dark:text-ink-50">
                {patient.emergency_contact?.name || "--"}
              </p>
              <p className="text-xs text-ink-500 font-mono">
                {patient.emergency_contact?.phone || ""}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-teal-600/15 bg-card space-y-1">
              <span className="text-2xs font-bold uppercase text-ink-400">
                {isBn ? "নিবন্ধন ও সম্মতি" : "Consent & Status"}
              </span>
              <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1">
                <ShieldCheck className="size-4" />
                <span>{isBn ? "সম্মতি প্রদত্ত (Active)" : "Consented (Active)"}</span>
              </p>
            </div>
          </div>

          {/* Chronic Conditions & Allergies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-teal-600/15 bg-card space-y-3">
              <h3 className="text-sm font-bold text-teal-900 dark:text-teal-200 flex items-center gap-1.5">
                <HeartPulse className="size-4 text-teal-600" />
                <span>{isBn ? "ক্রনিক রোগসমূহ:" : "Chronic Conditions:"}</span>
              </h3>
              {chronic_conditions && chronic_conditions.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-ink-800 dark:text-ink-200">
                  {chronic_conditions.map((c, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-teal-600" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-400 italic">
                  {isBn ? "কোনো ক্রনিক রোগ নেই" : "No chronic conditions"}
                </p>
              )}
            </div>

            <div className="p-5 rounded-2xl border border-red-500/20 bg-red-50/20 dark:bg-red-950/20 space-y-3">
              <h3 className="text-sm font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="size-4 text-red-600" />
                <span>{isBn ? "রেকর্ডকৃত অ্যালার্জিসমূহ:" : "Documented Allergies:"}</span>
              </h3>
              {allergies && allergies.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-red-900 dark:text-red-200">
                  {allergies.map((a, idx) => (
                    <li key={idx} className="flex items-center gap-2 font-semibold">
                      <span className="size-1.5 rounded-full bg-red-600" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-400 italic">
                  {isBn ? "কোনো অ্যালার্জি নেই" : "No known allergies"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Record Entry as Doctor Form */}
      {activeTab === "add_entry" && (
        <form
          onSubmit={handleAddEntry}
          className="rounded-2xl border border-teal-600/20 bg-card p-6 space-y-5 shadow-sm"
        >
          <div className="border-b border-ink-100 dark:border-ink-800 pb-3">
            <h3 className="text-base font-bold text-ink-900 dark:text-ink-50">
              {isBn
                ? "চিকিৎসক হিসেবে নতুন রেকর্ড এন্ট্রি যোগ করুন (Source='doctor')"
                : "Add Longitudinal Record Entry (Source='doctor')"}
            </h3>
            <p className="text-xs text-ink-500">
              {isBn
                ? "রোগীর প্রোফাইলে নতুন ক্লিনিক্যাল পর্যবেক্ষণ, শর্ত বা ল্যাব নোট সংরক্ষণ করুন।"
                : "Add verified clinical notes, diagnoses, or lab observations directly to the patient's record."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
                {isBn ? "এন্ট্রির ধরন *" : "Entry Type *"}
              </label>
              <select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as RecordEntry["type"])}
                className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
              >
                <option value="note">{isBn ? "ক্লিনিক্যাল নোট (Note)" : "Clinical Note"}</option>
                <option value="condition">{isBn ? "মেডিকেল কন্ডিশন (Condition)" : "Condition"}</option>
                <option value="allergy">{isBn ? "নতুন অ্যালার্জি (Allergy)" : "Allergy"}</option>
                <option value="medication">{isBn ? "ওষুধ নির্দেশিকা (Medication)" : "Medication"}</option>
                <option value="lab_value">{isBn ? "ল্যাব ভ্যালু (Lab Value)" : "Lab Value"}</option>
                <option value="vaccination">{isBn ? "টিকা (Vaccination)" : "Vaccination"}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
                {isBn ? "তারিখ *" : "Date *"}
              </label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "শিরোনাম (Title) *" : "Title / Subject *"}
            </label>
            <input
              type="text"
              value={entryTitle}
              onChange={(e) => setEntryTitle(e.target.value)}
              placeholder={isBn ? "যেমন: বার্ষিক স্বাস্থ্য পরীক্ষা পর্যবেক্ষণ" : "e.g. Annual Health Checkup Observation"}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বিস্তারিত বিবরণ / নোট" : "Details / Clinical Observations"}
            </label>
            <textarea
              rows={4}
              value={entryDetails}
              onChange={(e) => setEntryDetails(e.target.value)}
              placeholder={isBn ? "ক্লিনিক্যাল তথ্য বিস্তারিত লিখুন..." : "Enter detailed clinical notes..."}
              className="w-full p-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSubmittingEntry}
              className="px-6 h-11 flex items-center gap-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors"
            >
              <Save className="size-4" />
              <span>{isSubmittingEntry ? (isBn ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (isBn ? "রেকর্ড সংরক্ষণ করুন" : "Save Entry")}</span>
            </button>
          </div>
        </form>
      )}

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        document={previewDoc}
        patientId={patientId}
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        locale={locale}
      />
    </div>
  );
}
