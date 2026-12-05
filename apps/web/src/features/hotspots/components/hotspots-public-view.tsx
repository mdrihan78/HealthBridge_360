"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { DistrictHotspotSummary } from "../types";
import { fetchDistrictHotspots } from "../api/hotspots-api";
import { MOCK_DISEASE_OPTIONS } from "../mocks/mock-hotspots";
import { HotspotsMap } from "./hotspots-map";
import { HotspotsRankedList } from "./hotspots-ranked-list";
import { Button } from "@/components/ui/button";
import { Map, List, Calendar, RefreshCw } from "lucide-react";

const DistrictSheet = dynamic(
  () => import("./district-sheet").then((mod) => mod.DistrictSheet),
  { ssr: false }
);

interface HotspotsPublicViewProps {
  initialSummaries: DistrictHotspotSummary[];
  isBn: boolean;
}

export function HotspotsPublicView({
  initialSummaries,
  isBn,
}: HotspotsPublicViewProps) {
  const [summaries, setSummaries] = React.useState<DistrictHotspotSummary[]>(initialSummaries);
  const [selectedDisease, setSelectedDisease] = React.useState<string>("all");
  const [weeks, setWeeks] = React.useState<number>(4);
  const [viewMode, setViewMode] = React.useState<"map" | "list">("map");
  const [selectedDistrict, setSelectedDistrict] = React.useState<DistrictHotspotSummary | null>(null);
  const [isSheetOpen, setIsSheetOpen] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  // Re-fetch when disease or weeks change
  const handleFilterChange = React.useCallback(
    async (newDisease: string, newWeeks: number) => {
      setSelectedDisease(newDisease);
      setWeeks(newWeeks);
      setIsLoading(true);
      try {
        const fresh = await fetchDistrictHotspots(newWeeks, newDisease);
        setSummaries(fresh);
      } catch (err) {
        console.error("Failed to load hotspots:", err);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleSelectDistrict = (district: DistrictHotspotSummary) => {
    setSelectedDistrict(district);
    setIsSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar: Disease Chips & Week Range Slider & View Toggle */}
      <div className="flex flex-col gap-4 p-5 rounded-2xl bg-white dark:bg-[#0F252D] border border-border shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Disease Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by disease">
            {MOCK_DISEASE_OPTIONS.map((opt) => {
              const active = selectedDisease === opt.slug;
              return (
                <button
                  key={opt.slug}
                  type="button"
                  onClick={() => handleFilterChange(opt.slug, weeks)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active
                      ? "bg-teal-600 text-white shadow-sm"
                      : "bg-ink-50 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-700"
                  }`}
                  aria-pressed={active}
                >
                  {isBn ? opt.label_bn : opt.label_en}
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle (Map vs List) */}
          <div className="flex items-center gap-1 bg-ink-100 dark:bg-ink-800 p-1 rounded-xl">
            <Button
              variant={viewMode === "map" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("map")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                viewMode === "map" ? "bg-teal-600 text-white" : "text-ink-600 dark:text-ink-300"
              }`}
            >
              <Map className="h-3.5 w-3.5 mr-1.5" />
              <span>{isBn ? "মানচিত্র" : "Map"}</span>
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                viewMode === "list" ? "bg-teal-600 text-white" : "text-ink-600 dark:text-ink-300"
              }`}
            >
              <List className="h-3.5 w-3.5 mr-1.5" />
              <span>{isBn ? "তালিকা" : "Ranked List"}</span>
            </Button>
          </div>
        </div>

        {/* Week Range Slider */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-700 dark:text-ink-300">
            <Calendar className="h-4 w-4 text-teal-600" />
            <span>
              {isBn ? "সময়সীমা:" : "Time Range:"} <strong>{weeks} {isBn ? "সপ্তাহ" : "weeks"}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-64">
            <span className="text-[11px] text-ink-400">4w</span>
            <input
              type="range"
              min="4"
              max="12"
              step="1"
              value={weeks}
              onChange={(e) => handleFilterChange(selectedDisease, Number(e.target.value))}
              className="w-full h-1.5 bg-ink-200 dark:bg-ink-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
              aria-label={isBn ? "সপ্তাহের সীমা নির্ধারণ" : "Select week range"}
            />
            <span className="text-[11px] text-ink-400">12w</span>
          </div>
        </div>
      </div>

      {/* Main View Area */}
      {isLoading ? (
        <div className="w-full h-[540px] flex items-center justify-center rounded-2xl bg-white dark:bg-[#0F252D] border border-border">
          <div className="flex flex-col items-center gap-2 text-ink-500 text-sm">
            <RefreshCw className="h-6 w-6 animate-spin text-teal-600" />
            <span>{isBn ? "তথ্য লোড হচ্ছে..." : "Loading hotspot data..."}</span>
          </div>
        </div>
      ) : viewMode === "map" ? (
        <div className="space-y-4">
          <HotspotsMap
            summaries={summaries}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={handleSelectDistrict}
            isBn={isBn}
          />

          {/* Choropleth Legend (Brand Teal Ramp, NO purple) */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0F252D] border border-border shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-semibold text-ink-700 dark:text-ink-200">
              {isBn ? "নিশ্চিত আক্রান্তের ঘনত্ব স্তর:" : "Surveillance Intensity Ramp:"}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-4 rounded bg-[#E8EFF2] border border-[#D3DFE5]" />
                <span className="text-ink-500">{isBn ? "পর্যাপ্ত তথ্য নেই (<৩)" : "No data (<3)"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-4 rounded bg-[#C6EBE8] border border-[#9ADAD5]" />
                <span className="text-ink-600 dark:text-ink-300">{isBn ? "কম (৩-৯)" : "Low (3-9)"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-4 rounded bg-[#5CC2BC] border border-[#2FA8A3]" />
                <span className="text-ink-600 dark:text-ink-300">{isBn ? "মাঝারি (১০-২৪)" : "Moderate (10-24)"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-4 rounded bg-[#158E8C] border border-[#0E7378]" />
                <span className="text-ink-600 dark:text-ink-300">{isBn ? "উদ্বেগজনক (২৫-৪৯)" : "Elevated (25-49)"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-4 rounded bg-[#0C5C62] border border-[#08171D]" />
                <span className="text-ink-600 dark:text-ink-300">{isBn ? "উচ্চ সতর্কতা (৫০+)" : "High Alert (50+)"}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <HotspotsRankedList
          summaries={summaries}
          onSelectDistrict={handleSelectDistrict}
          isBn={isBn}
        />
      )}

      {/* Footnote per Contract */}
      <div className="text-center text-xs text-ink-500 py-2">
        {isBn
          ? "সকল তথ্য কেবল চিকিৎসকের দ্বারা নিশ্চিতকৃত কেস থেকে এলাকা ও সপ্তাহভিত্তিতে সংকলিত।"
          : "Counts come only from doctor-confirmed cases, grouped by area and week."}
      </div>

      {/* Bottom Sheet for Selected District */}
      <DistrictSheet
        district={selectedDistrict}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        selectedDisease={selectedDisease}
        isBn={isBn}
      />
    </div>
  );
}
