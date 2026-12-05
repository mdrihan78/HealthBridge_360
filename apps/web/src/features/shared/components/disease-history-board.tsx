"use client";

import * as React from "react";
import {
  Pill,
  FlaskConical,
  Stethoscope,
  Building2,
  AlertTriangle,
  Droplet,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TriageBadge } from "@/components/ui/triage-badge";
import type { DiseaseEpisode } from "../medical-bridge";

export interface DiseaseHistoryBoardProps {
  episodes: DiseaseEpisode[];
  bloodGroup?: string | null;
  allergies?: string[];
  chronicConditions?: string[];
  locale?: "bn" | "en";
  compact?: boolean;
}

/**
 * Unified, super-readable medical history book organized by Disease / Visit Episode.
 * Shared across Patient ("My Health Book") and Doctor ("Clinical Review") so both
 * immediately understand every disease, prescription, and clinic test report in 1 glance.
 */
export function DiseaseHistoryBoard({
  episodes,
  bloodGroup,
  allergies = [],
  chronicConditions = [],
  locale = "bn",
  compact = false,
}: DiseaseHistoryBoardProps) {
  const isBn = locale === "bn";
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(() => {
    // Expand the latest 2 episodes automatically so zero extra clicks needed
    return new Set(episodes.slice(0, 2).map((e) => e.id));
  });

  const toggleEpisode = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Critical Patient Safety Strip */}
      {(bloodGroup || allergies.length > 0 || chronicConditions.length > 0) && (
        <div className="rounded-2xl border border-teal-600/20 bg-teal-50/40 dark:bg-teal-950/20 p-4 flex flex-wrap items-center gap-3">
          {bloodGroup && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-teal-500/30 text-xs font-bold text-teal-800 dark:text-teal-300 shadow-2xs">
              <Droplet className="size-3.5 text-red-500" />
              <span>
                {isBn ? "রক্ত:" : "Blood:"} {bloodGroup}
              </span>
            </div>
          )}

          {allergies.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
                <AlertTriangle className="size-3.5" />
                {isBn ? "অ্যালার্জি:" : "Allergies:"}
              </span>
              {allergies.map((alg, idx) => (
                <Badge
                  key={idx}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs px-2.5 py-0.5 rounded-full"
                >
                  {alg}
                </Badge>
              ))}
            </div>
          )}

          {chronicConditions.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300">
                <ShieldCheck className="size-3.5 text-teal-600" />
                {isBn ? "নিয়মিত রোগ:" : "Ongoing:"}
              </span>
              {chronicConditions.map((cond, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="bg-white dark:bg-slate-900 border-teal-500/30 text-teal-800 dark:text-teal-300 text-xs px-2.5 py-0.5 rounded-full"
                >
                  {cond}
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Episode-by-Episode Readable Cards */}
      {episodes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
          {isBn
            ? "এখনও কোনো রোগ বা পরামর্শের রেকর্ড সংরক্ষিত নেই।"
            : "No disease history or consultation records yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {episodes.map((ep) => {
            const isExpanded = expandedIds.has(ep.id);
            const formattedDate = new Date(ep.date).toLocaleDateString(
              isBn ? "bn-BD" : "en-US",
              { year: "numeric", month: "short", day: "numeric" }
            );

            return (
              <div
                key={ep.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card shadow-2xs overflow-hidden transition-all"
              >
                {/* Disease Header Button */}
                <button
                  type="button"
                  onClick={() => toggleEpisode(ep.id)}
                  className="w-full p-4 flex items-start justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors cursor-pointer"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                        {isBn ? ep.disease_name_bn || ep.disease_name_en : ep.disease_name_en}
                      </h3>
                      <TriageBadge level={ep.urgency} locale={locale} size="sm" />
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3.5 text-teal-600" />
                        {formattedDate}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                        <Stethoscope className="size-3.5 text-teal-600" />
                        {ep.doctor_name}
                      </span>
                      {ep.clinic_or_hospital && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="size-3.5 text-slate-400" />
                          {ep.clinic_or_hospital}
                        </span>
                      )}
                    </div>

                    {/* Quick Count Chips when collapsed */}
                    {!isExpanded && (
                      <div className="flex items-center gap-2 pt-1">
                        {ep.prescriptions.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                            <Pill className="size-3" />
                            {ep.prescriptions.length} {isBn ? "টি ওষুধ" : "Meds"}
                          </span>
                        )}
                        {ep.lab_reports.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            <FlaskConical className="size-3" />
                            {ep.lab_reports.length} {isBn ? "টি ল্যাব রিপোর্ট" : "Lab Reports"}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 mt-1 text-slate-400">
                    {isExpanded ? <ChevronUp className="size-5" /> : <ChevronDown className="size-5" />}
                  </div>
                </button>

                {/* Expanded Plain-Language Story, Prescriptions & Clinic Lab Reports */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                    {/* Plain-Language Summary */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {isBn ? ep.summary_bn || ep.summary_en : ep.summary_en || ep.summary_bn}
                    </div>

                    {/* Direct Doctor Prescriptions */}
                    {ep.prescriptions.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                          <Pill className="size-4 text-teal-600" />
                          <span>{isBn ? "ডাক্তারের প্রেসক্রিপশন (ওষুধের তালিকা)" : "Doctor's Prescription"}</span>
                        </div>
                        <div className={`grid grid-cols-1 ${compact ? "" : "sm:grid-cols-2"} gap-2`}>
                          {ep.prescriptions.map((med, idx) => (
                            <div
                              key={idx}
                              className="p-3 rounded-xl border border-teal-600/15 bg-teal-50/30 dark:bg-teal-950/20 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                                  {med.drug}
                                </span>
                                <Badge className="bg-teal-600 text-white text-[11px] font-mono px-2 py-0">
                                  {med.frequency}
                                </Badge>
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap gap-2">
                                <span>{med.dose}</span>
                                <span>&bull;</span>
                                <span className="font-semibold text-teal-700 dark:text-teal-400">
                                  {med.duration}
                                </span>
                              </div>
                              {med.instructions && (
                                <p className="text-[11px] text-slate-500 italic">{med.instructions}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Direct Clinic Lab Reports */}
                    {ep.lab_reports.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                          <FlaskConical className="size-4 text-amber-600" />
                          <span>
                            {isBn ? "ক্লিনিক থেকে সরাসরি প্রাপ্ত টেস্ট রিপোর্ট" : "Direct Clinic Lab & Diagnostic Reports"}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {ep.lab_reports.map((rep) => (
                            <div
                              key={rep.id}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                                    {rep.test_name}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      rep.result_status === "urgent"
                                        ? "bg-red-50 text-red-700 border-red-300 text-[10px]"
                                        : rep.result_status === "abnormal"
                                        ? "bg-amber-50 text-amber-700 border-amber-300 text-[10px]"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]"
                                    }
                                  >
                                    {rep.result_status === "urgent"
                                      ? isBn ? "জরুরি" : "Urgent"
                                      : rep.result_status === "abnormal"
                                      ? isBn ? "অস্বাভাবিক" : "Abnormal"
                                      : isBn ? "স্বাভাবিক" : "Normal"}
                                  </Badge>
                                </div>
                                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                                  {rep.result_value}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {rep.clinic_name} &bull; {rep.date}
                                  {rep.reference_range ? ` • Ref: ${rep.reference_range}` : ""}
                                </p>
                              </div>
                              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                <CheckCircle2 className="size-3.5" />
                                <span>{isBn ? "ক্লিনিক যাচাইকৃত" : "Clinic Verified"}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pending Doctor Ordered Tests */}
                    {ep.ordered_tests.filter((t) => t.status === "ordered").length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                          <Clock className="size-3.5" />
                          <span>{isBn ? "অপেক্ষমান ল্যাব পরীক্ষা (ক্লিনিকের জন্য)" : "Pending Lab Tests (Sent to Clinic)"}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {ep.ordered_tests
                            .filter((t) => t.status === "ordered")
                            .map((ot) => (
                              <span
                                key={ot.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 text-amber-900 dark:text-amber-200"
                              >
                                {ot.test_name}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
