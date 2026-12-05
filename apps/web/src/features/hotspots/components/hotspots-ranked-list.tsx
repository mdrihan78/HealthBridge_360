"use client";

import * as React from "react";
import { DistrictHotspotSummary } from "../types";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface HotspotsRankedListProps {
  summaries: DistrictHotspotSummary[];
  onSelectDistrict: (district: DistrictHotspotSummary) => void;
  isBn: boolean;
}

export function HotspotsRankedList({
  summaries,
  onSelectDistrict,
  isBn,
}: HotspotsRankedListProps) {
  const [search, setSearch] = React.useState("");

  // Sort by total cases descending, then district name
  const sortedAndFiltered = React.useMemo(() => {
    return summaries
      .filter((d) => {
        const query = search.toLowerCase().trim();
        if (!query) return true;
        return (
          d.name_en.toLowerCase().includes(query) ||
          d.name_bn.includes(query) ||
          d.district_code.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.total_cases - a.total_cases);
  }, [summaries, search]);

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
    elevated: isBn ? "উদ্বেগজনক" : "Elevated",
    high: isBn ? "উচ্চ সতর্কতা" : "High Alert",
  };

  return (
    <div className="w-full space-y-4">
      {/* Search Input */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isBn ? "জেলার নাম দিয়ে অনুসন্ধান করুন..." : "Search district by name..."}
          className="pl-10 h-10 rounded-xl bg-white dark:bg-[#0F252D] border-border"
          aria-label={isBn ? "জেলা অনুসন্ধান" : "Search districts"}
        />
      </div>

      {/* Responsive Table / Cards */}
      <div className="rounded-2xl border border-border bg-white dark:bg-[#0F252D] overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-ink-50/50 dark:bg-ink-800/30 text-ink-500 text-xs font-semibold uppercase tracking-wider">
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4">{isBn ? "জেলা" : "District"}</th>
              <th className="py-3 px-4 text-right">{isBn ? "নিশ্চিত ঘটনা" : "Confirmed Cases"}</th>
              <th className="py-3 px-4 text-right">{isBn ? "ঝুঁকির স্তর" : "Surveillance Level"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedAndFiltered.map((district, idx) => {
              const hasData = district.total_cases >= 3;
              return (
                <tr
                  key={district.district_code}
                  onClick={() => onSelectDistrict(district)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectDistrict(district);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${isBn ? district.name_bn : district.name_en}, ${
                    hasData ? district.total_cases : "not enough data"
                  } cases`}
                  className="cursor-pointer hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition-colors duration-100 focus:outline-none focus:bg-teal-50/60"
                >
                  <td className="py-3.5 px-4 text-center font-mono text-xs text-ink-400">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-ink-900 dark:text-ink-100">
                    <div>
                      {isBn ? district.name_bn : district.name_en}
                      <span className="text-xs text-ink-400 font-normal ml-1.5">
                        ({isBn ? district.name_en : district.name_bn})
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold">
                    {hasData ? (
                      <span className="text-ink-900 dark:text-white">
                        {district.total_cases}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-400 italic">
                        {isBn ? "< ৩ (গোপনীয়তা)" : "< 3 (k-anonymity)"}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Badge
                      className={`${levelColorMap[district.anomaly_level]} text-xs font-medium px-2.5 py-0.5 rounded-full`}
                    >
                      {levelLabelMap[district.anomaly_level]}
                    </Badge>
                  </td>
                </tr>
              );
            })}
            {sortedAndFiltered.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-ink-500 text-sm">
                  {isBn ? "কোনো জেলা খুঁজে পাওয়া যায়নি।" : "No districts matched your search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
