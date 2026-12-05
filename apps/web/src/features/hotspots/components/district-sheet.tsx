"use client";

import * as React from "react";
import { DistrictHotspotSummary } from "../types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ShieldAlert, TrendingUp, Info } from "lucide-react";

interface DistrictSheetProps {
  district: DistrictHotspotSummary | null;
  isOpen: boolean;
  onClose: () => void;
  selectedDisease: string;
  isBn: boolean;
}

export function DistrictSheet({
  district,
  isOpen,
  onClose,
  selectedDisease,
  isBn,
}: DistrictSheetProps) {
  if (!district) return null;

  const hasData = district.total_cases >= 3;

  const levelColorMap = {
    none: "bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300",
    low: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
    moderate: "bg-teal-300/40 text-teal-900 dark:bg-teal-800/60 dark:text-teal-200",
    elevated: "bg-teal-500 text-white dark:bg-teal-600 dark:text-white",
    high: "bg-teal-700 text-white dark:bg-teal-700 dark:text-white",
  };

  const levelLabelMap = {
    none: isBn ? "পর্যাপ্ত তথ্য নেই (<৩)" : "Not enough data (<3)",
    low: isBn ? "কম ঝুঁকি" : "Low Risk",
    moderate: isBn ? "মাঝারি ঝুঁকি" : "Moderate Risk",
    elevated: isBn ? "উদ্বেগজনক বিস্তার" : "Elevated Spread",
    high: isBn ? "উচ্চ সতর্কতা (হটস্পট)" : "High Outbreak Alert",
  };

  // Vetted natural prevention advice per disease
  const preventionTips: Record<string, { bn: string; en: string }> = {
    dengue: {
      bn: "প্রতি ৩ দিন পর পর ফুলের টব, ডাবের খোসা ও টায়ারের জমে থাকা পানি ফেলে দিন। দিনে ও রাতে ঘুমানোর সময় মশারি ব্যবহার করুন। তীব্র জ্বরের সাথে চোখে বা শরীরে অসহনীয় ব্যথা হলে অবিলম্বে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।",
      en: "Eliminate stagnant water from flower vases and discarded containers every 3 days. Sleep under mosquito nets day and night. Consult a doctor promptly if experiencing high fever with severe eye or body aches.",
    },
    diarrhoea: {
      bn: "খাবার পানি কমপক্ষে ২০ মিনিট ফুটিয়ে ঠাণ্ডা করে পান করুন। খাবার তৈরি ও খাওয়ার আগে এবং শৌচাগার ব্যবহারের পরে সাবান দিয়ে ভালোভাবে হাত ধুয়ে নিন। পাতলা পায়খানা দেখা দিলে শুরুতেই খাবার স্যালাইন (ORS) গ্রহণ করুন।",
      en: "Boil all drinking water for at least 20 minutes before consumption. Wash hands thoroughly with soap prior to handling food. Begin Oral Rehydration Salts (ORS) at the earliest sign of loose stools.",
    },
    typhoid: {
      bn: "খাদ্য ও পানীয়ের বিশুদ্ধতা বজায় রাখুন। বাইরের খোলা শরবত বা বাসি খাবার পরিহার করুন। কয়েকদিন ধরে একটানা তীব্র জ্বর থাকলে চিকিৎসকের তত্ত্বাবধানে প্রয়োজনীয় রক্ত পরীক্ষা করান।",
      en: "Maintain strict dietary hygiene. Avoid unsealed drinks or raw street foods. For fevers lasting multiple consecutive days, seek formal clinical evaluation.",
    },
    chikungunya: {
      bn: "মশার কামড় থেকে সুরক্ষিত থাকতে লম্বা পোশাক ও মশারি ব্যবহার করুন। ঘরের চারপাশের ঝোপঝাড় ও ড্রেনের পানি পরিষ্কার রাখুন।",
      en: "Wear protective long clothing and use mosquito bed nets. Ensure domestic drainage lines are cleared of standing water.",
    },
    malaria: {
      bn: "কীটনাশকযুক্ত মশারি ব্যবহার নিশ্চিত করুন। কাঁপুনি দিয়ে জ্বর বা অতিরিক্ত ঘাম হলে দ্রুত নিকটস্থ স্বাস্থ্য কমপ্লেক্সে যোগাযোগ করুন।",
      en: "Sleep inside insecticide-treated mosquito nets. Seek immediate diagnostic evaluation if presenting with cyclical chills and high fever.",
    },
    all: {
      bn: "ব্যক্তিগত পরিচ্ছন্নতা ও বিশুদ্ধ খাবার নিশ্চিত করুন। এলাকার মৌসুমী রোগ থেকে সুরক্ষায় সচেতন থাকুন এবং অসুস্থতা অনুভব করলে নিকটস্থ হাসপাতালে যান।",
      en: "Practice diligent hygiene and consume safe drinking water. Stay alert to seasonal illnesses and consult medical practitioners promptly if symptoms arise.",
    },
  };

  const advice = preventionTips[selectedDisease] || preventionTips["all"];

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="mx-auto max-w-2xl rounded-t-3xl p-6 bg-white dark:bg-[#0F252D] border-t border-border shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <SheetHeader className="text-left space-y-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <SheetTitle className="text-2xl font-bold text-ink-900 dark:text-white">
                {isBn ? district.name_bn : district.name_en}
                <span className="text-base font-normal text-ink-500 ml-2">
                  ({isBn ? district.name_en : district.name_bn})
                </span>
              </SheetTitle>
              <SheetDescription className="text-sm text-ink-500">
                {isBn
                  ? "চিকিৎসক-যাচাইকৃত কেসের ভৌগোলিক নজরদারি প্রতিবেদন"
                  : "Doctor-confirmed geographical surveillance report"}
              </SheetDescription>
            </div>
            <Badge className={`${levelColorMap[district.anomaly_level]} text-xs font-semibold px-3 py-1 rounded-full`}>
              {levelLabelMap[district.anomaly_level]}
            </Badge>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/40">
              <div className="text-xs font-medium text-teal-700 dark:text-teal-300">
                {isBn ? "মোট নিশ্চিত ঘটনা" : "Total Confirmed"}
              </div>
              <div className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">
                {hasData ? district.total_cases : isBn ? "পর্যাপ্ত তথ্য নেই" : "No Data (<3)"}
              </div>
              <div className="mt-1 text-[11px] text-teal-600 dark:text-teal-400">
                {isBn ? "নির্বাচিত সময়কালে" : "In selected period"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ink-50 dark:bg-ink-800/40 border border-border">
              <div className="text-xs font-medium text-ink-600 dark:text-ink-400">
                {isBn ? "সর্বশেষ সপ্তাহে" : "Latest Week"}
              </div>
              <div className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">
                {hasData ? district.latest_week_cases : "—"}
              </div>
              <div className="mt-1 text-[11px] text-ink-500">
                {isBn ? "সাপ্তাহিক নতুন নিশ্চিত রোগী" : "Weekly confirmed cases"}
              </div>
            </div>
          </div>

          {/* Trend Chart (Recharts) */}
          {hasData && district.trend.length > 0 && (
            <div className="p-4 rounded-2xl border border-border bg-white dark:bg-[#0B1F2A]/60 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
                <TrendingUp className="h-4 w-4 text-teal-600" />
                <span>{isBn ? "সাপ্তাহিক কেস পরিবর্তনের গতিচিত্র" : "Confirmed Weekly Case Trajectory"}</span>
              </div>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={district.trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="label" stroke="#5B7A8C" fontSize={11} tickLine={false} />
                    <YAxis stroke="#5B7A8C" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B1F2A",
                        borderRadius: "12px",
                        border: "none",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                      formatter={(val) => [`${val} ${isBn ? "কেস" : "cases"}`, isBn ? "নিশ্চিত" : "Confirmed"]}
                    />
                    <Bar dataKey="count" fill="#158E8C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Local Prevention Guidelines */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              <span>{isBn ? "এলাকাভিত্তিক স্বাস্থ্য ও প্রতিরোধ নির্দেশিকা" : "Community Prevention Guidelines"}</span>
            </div>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
              {isBn ? advice.bn : advice.en}
            </p>
          </div>

          {/* Medical Safety Disclaimer Banner */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ink-50 dark:bg-ink-800/40 text-[11px] text-ink-500 border border-border">
            <Info className="h-4 w-4 text-ink-400 shrink-0 mt-0.5" />
            <div>
              <strong>{isBn ? "চিকিৎসা সংক্রান্ত সতর্কতা:" : "Clinical Notice:"}</strong>{" "}
              {isBn
                ? "এটি সিদ্ধান্ত সহায়ক ও জনস্বাস্থ্য নজরদারি তথ্য মাত্র। এটি কোনো ব্যক্তিগত চিকিৎসা পরামর্শ বা রোগ নির্ণয় নয়।"
                : "Decision support and community surveillance only. Not a diagnosis. Consult a registered physician for individual medical care."}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
