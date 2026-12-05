"use client";

import * as React from "react";
import {
  FolderHeart,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  HeartPulse,
  Droplet,
  Clock,
  ShieldCheck,
} from "lucide-react";
import type { WholeLifeRecord, DocumentRecord } from "../types";
import { PatientTimeline } from "./patient-timeline";
import { DocumentPreviewModal } from "./document-preview-modal";
import { generatePatientStory, logDoctorAccess } from "../api/doctor-api";
import { formatBanglaDigits } from "@/lib/i18n";

export interface LifeRecordDrawerProps {
  patientId: string;
  record: WholeLifeRecord | null;
  defaultExpanded?: boolean;
  locale?: "bn" | "en";
}

export function LifeRecordDrawer({
  patientId,
  record,
  defaultExpanded = false,
  locale = "bn",
}: LifeRecordDrawerProps) {
  const isBn = locale === "bn";
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);
  const [activeTab, setActiveTab] = React.useState<"timeline" | "profile" | "conditions">("timeline");
  const [story, setStory] = React.useState<string | null>(record?.story || null);
  const [isGeneratingStory, setIsGeneratingStory] = React.useState(false);
  const [previewDoc, setPreviewDoc] = React.useState<DocumentRecord | null>(null);

  // When doctor opens whole life record, log audit access via RPC
  React.useEffect(() => {
    if (isExpanded && patientId) {
      logDoctorAccess(patientId, "view_whole_life_record", "record", patientId);
    }
  }, [isExpanded, patientId]);

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true);
    try {
      const generated = await generatePatientStory(patientId);
      setStory(generated);
    } catch (err) {
      console.error("Failed to generate patient story:", err);
    } finally {
      setIsGeneratingStory(false);
    }
  };

  if (!record) {
    return null;
  }

  const { patient, allergies, chronic_conditions } = record;

  return (
    <div className="rounded-2xl border border-teal-600/20 bg-card overflow-hidden shadow-2xs transition-all">
      {/* Drawer Header (Clickable Accordion) */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between p-4 md:p-5 bg-teal-50/40 hover:bg-teal-50/70 dark:bg-teal-950/20 dark:hover:bg-teal-950/40 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-2xs">
            <FolderHeart className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-ink-900 dark:text-ink-50">
              {isBn ? "রোগীর পূর্ণ স্বাস্থ্য রেকর্ড" : "Whole Life Health Record"}
            </h3>
            <p className="text-xs text-ink-500">
              {isBn
                ? "পূর্ববর্তী প্রেসক্রিপশন, টেস্ট রিপোর্ট ও অ্যালার্জির তথ্য।"
                : "Visits, chronic conditions, prescriptions & documents."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-600/10 text-teal-800 dark:text-teal-300">
            {isExpanded ? (isBn ? "সংক্ষেপ করুন" : "Collapse") : (isBn ? "রেকর্ড দেখুন" : "View Record")}
          </span>
          {isExpanded ? (
            <ChevronUp className="size-5 text-teal-600" />
          ) : (
            <ChevronDown className="size-5 text-teal-600" />
          )}
        </div>
      </button>

      {/* Expanded Record Content */}
      {isExpanded && (
        <div className="p-5 border-t border-teal-600/15 space-y-5 animate-in slide-in-from-top-2 duration-200">
          {/* Patient Story Narrative */}
          <div className="rounded-xl border border-teal-600/25 bg-teal-50/30 dark:bg-teal-950/20 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                <Sparkles className="size-4 text-teal-600 shrink-0" />
                <span>{isBn ? "রোগীর সারসংক্ষেপ:" : "Patient Story Summary:"}</span>
              </div>
              <button
                type="button"
                onClick={handleGenerateStory}
                disabled={isGeneratingStory}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`size-3 ${isGeneratingStory ? "animate-spin" : ""}`} />
                <span>{isBn ? "সারসংক্ষেপ রিফ্রেশ" : "Refresh Story"}</span>
              </button>
            </div>

            {story ? (
              <p className="text-xs md:text-sm text-ink-800 dark:text-ink-200 leading-relaxed font-normal">
                {story}
              </p>
            ) : (
              <p className="text-xs text-ink-500 italic">
                {isBn
                  ? "'নতুন গল্প তৈরি করুন' বাটনে ক্লিক করে রোগীর সামগ্রিক মেডিকেল ইতিহাস এক নজরে শুনুন।"
                  : "Click 'Generate Story' to compile an AI narrative summary of this patient's medical journey."}
              </p>
            )}
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 border-b border-ink-100 dark:border-ink-800 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab("timeline")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "timeline"
                  ? "bg-teal-600 text-white shadow-2xs"
                  : "text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
              }`}
            >
              <Clock className="size-3.5" />
              <span>{isBn ? "টাইমলাইন ও ভিজিট" : "Timeline & Visits"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "profile"
                  ? "bg-teal-600 text-white shadow-2xs"
                  : "text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
              }`}
            >
              <Droplet className="size-3.5" />
              <span>{isBn ? "প্রোফাইল ও রক্ত" : "Profile & Vitals"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("conditions")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "conditions"
                  ? "bg-teal-600 text-white shadow-2xs"
                  : "text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
              }`}
            >
              <HeartPulse className="size-3.5" />
              <span>{isBn ? "ক্রনিক রোগ ও অ্যালার্জি" : "Chronic Conditions & Allergies"}</span>
            </button>
          </div>

          {/* Tab 1: Timeline */}
          {activeTab === "timeline" && (
            <div className="space-y-3">
              <PatientTimeline
                record={record}
                onOpenDocument={(doc) => setPreviewDoc(doc)}
                locale={locale}
              />
            </div>
          )}

          {/* Tab 2: Profile & Demographics */}
          {activeTab === "profile" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-teal-600/15 bg-background space-y-1">
                <span className="text-2xs font-semibold text-ink-400 uppercase">
                  {isBn ? "রক্তের গ্রুপ" : "Blood Group"}
                </span>
                <p className="text-base font-bold text-teal-700 dark:text-teal-300">
                  {patient.blood_group || (isBn ? "অনির্ধারিত" : "Not specified")}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-teal-600/15 bg-background space-y-1">
                <span className="text-2xs font-semibold text-ink-400 uppercase">
                  {isBn ? "বয়স ও লিঙ্গ" : "Age & Sex"}
                </span>
                <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                  {patient.age ? (isBn ? `${formatBanglaDigits(patient.age)} বছর` : `${patient.age} yrs`) : "--"},{" "}
                  {patient.sex === "male"
                    ? isBn
                      ? "পুরুষ"
                      : "Male"
                    : patient.sex === "female"
                    ? isBn
                      ? "মহিলা"
                      : "Female"
                    : patient.sex || "--"}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-teal-600/15 bg-background space-y-1">
                <span className="text-2xs font-semibold text-ink-400 uppercase">
                  {isBn ? "জরুরি যোগাযোগ" : "Emergency Contact"}
                </span>
                <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                  {patient.emergency_contact?.name || "--"}
                </p>
                <p className="text-xs text-ink-500 font-mono">
                  {patient.emergency_contact?.phone || ""}
                </p>
              </div>
            </div>
          )}

          {/* Tab 3: Chronic Conditions & Allergies */}
          {activeTab === "conditions" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Chronic Conditions */}
              <div className="space-y-2 p-3.5 rounded-xl border border-teal-600/15 bg-background">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
                  <HeartPulse className="size-4 text-teal-600" />
                  <span>{isBn ? "দীর্ঘমেয়াদী বা ক্রনিক রোগসমূহ:" : "Chronic Conditions:"}</span>
                </h4>
                {chronic_conditions && chronic_conditions.length > 0 ? (
                  <ul className="space-y-1 text-xs text-ink-800 dark:text-ink-200">
                    {chronic_conditions.map((cond, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 font-medium">
                        <span className="size-1.5 rounded-full bg-teal-600" />
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-ink-400 italic">
                    {isBn ? "কোনো ক্রনিক রোগ লিপিবদ্ধ নেই" : "No chronic conditions recorded"}
                  </p>
                )}
              </div>

              {/* Allergies */}
              <div className="space-y-2 p-3.5 rounded-xl border border-red-500/20 bg-red-50/20 dark:bg-red-950/20">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300 flex items-center gap-1.5">
                  <AlertTriangle className="size-4 text-red-600" />
                  <span>{isBn ? "রেকর্ডকৃত অ্যালার্জিসমূহ:" : "Recorded Allergies:"}</span>
                </h4>
                {allergies && allergies.length > 0 ? (
                  <ul className="space-y-1 text-xs text-red-900 dark:text-red-200">
                    {allergies.map((alg, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 font-semibold">
                        <span className="size-1.5 rounded-full bg-red-600" />
                        <span>{alg}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-ink-400 italic">
                    {isBn ? "কোনো পরিচিত ড্রাগ বা ফুড অ্যালার্জি নেই" : "No known allergies recorded"}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Medical Privacy & Audit Notice */}
          <div className="flex items-center gap-1.5 text-2xs text-ink-400 border-t border-ink-100 dark:border-ink-800/60 pt-2">
            <ShieldCheck className="size-3.5 text-teal-600 shrink-0" />
            <span>
              {isBn
                ? "এই রেকর্ড দেখার প্রতিটি কার্যক্রম আরপিসি (log_access) অডিট ট্রেইলে সংরক্ষিত থাকে।"
                : "All access events to this medical record are securely logged in the immutable access audit log."}
            </span>
          </div>
        </div>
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
