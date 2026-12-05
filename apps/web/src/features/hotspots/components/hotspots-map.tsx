"use client";

import * as React from "react";
import { DistrictHotspotSummary } from "../types";
import { BANGLADESH_DISTRICTS_GEO, DistrictGeo } from "../data/districts-geo";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HotspotsMapProps {
  summaries: DistrictHotspotSummary[];
  selectedDistrict: DistrictHotspotSummary | null;
  onSelectDistrict: (district: DistrictHotspotSummary) => void;
  isBn: boolean;
}

// Brand Teal Ramp Tokens (NO purple/violet/pink hues)
const COLOR_RAMP = {
  none: {
    fill: "#E8EFF2",
    fillDark: "#1D3A45",
    stroke: "#D3DFE5",
    strokeDark: "#365A6E",
  },
  low: {
    fill: "#C6EBE8",
    fillDark: "#0B484E",
    stroke: "#9ADAD5",
    strokeDark: "#158E8C",
  },
  moderate: {
    fill: "#5CC2BC",
    fillDark: "#0E7378",
    stroke: "#2FA8A3",
    strokeDark: "#5CC2BC",
  },
  elevated: {
    fill: "#158E8C",
    fillDark: "#158E8C",
    stroke: "#0E7378",
    strokeDark: "#9ADAD5",
  },
  high: {
    fill: "#0C5C62",
    fillDark: "#0C5C62",
    stroke: "#08171D",
    strokeDark: "#C6EBE8",
  },
};

export function HotspotsMap({
  summaries,
  selectedDistrict,
  onSelectDistrict,
  isBn,
}: HotspotsMapProps) {
  const [hoveredDistrict, setHoveredDistrict] = React.useState<{
    geo: DistrictGeo;
    summary: DistrictHotspotSummary | null;
    x: number;
    y: number;
  } | null>(null);

  // Map zoom and pan state
  const [zoom, setZoom] = React.useState<number>(1);
  const [pan, setPan] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState<boolean>(false);
  const [dragStart, setDragStart] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const summaryMap = React.useMemo(() => {
    const map = new Map<string, DistrictHotspotSummary>();
    for (const s of summaries) {
      map.set(s.district_code, s);
    }
    return map;
  }, [summaries]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.3, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.3, 0.8));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="relative w-full h-[540px] sm:h-[620px] rounded-2xl bg-white dark:bg-[#0F252D] border border-border overflow-hidden shadow-sm flex flex-col items-center justify-center select-none">
      {/* Zoom / Navigation Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 bg-white/90 dark:bg-[#0F252D]/90 p-1.5 rounded-xl border border-border shadow-md backdrop-blur-sm">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 text-ink-700 dark:text-ink-200"
          onClick={handleZoomIn}
          title={isBn ? "জুম ইন" : "Zoom in"}
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 text-ink-700 dark:text-ink-200"
          onClick={handleZoomOut}
          title={isBn ? "জুম আউট" : "Zoom out"}
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 text-ink-700 dark:text-ink-200"
          onClick={handleResetZoom}
          title={isBn ? "পুনরায় সেট করুন" : "Reset view"}
          aria-label="Reset zoom"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Interactive SVG Canvas */}
      <svg
        viewBox="0 0 600 800"
        className="w-full h-full cursor-grab active:cursor-grabbing transition-transform duration-75 ease-out"
        role="region"
        aria-label={isBn ? "বাংলাদেশের সংক্রামক রোগ হটস্পট মানচিত্র" : "Bangladesh Outbreak Hotspot Map"}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          setHoveredDistrict(null);
        }}
      >
        <g
          transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
          transform-origin="300 400"
        >
          {BANGLADESH_DISTRICTS_GEO.map((geo) => {
            const summary = summaryMap.get(geo.code) || null;
            const level = summary ? summary.anomaly_level : "none";
            const colors = COLOR_RAMP[level];
            const isSelected = selectedDistrict?.district_code === geo.code;
            const isHovered = hoveredDistrict?.geo.code === geo.code;

            return (
              <path
                key={geo.code}
                d={geo.path}
                className="transition-colors duration-150 outline-none cursor-pointer"
                fill={colors.fill}
                stroke={isSelected ? "#E8A200" : isHovered ? "#0B1F2A" : colors.stroke}
                strokeWidth={isSelected ? 3.5 : isHovered ? 2.5 : 1}
                strokeLinejoin="round"
                tabIndex={0}
                role="button"
                aria-label={`${isBn ? geo.name_bn : geo.name_en}: ${
                  summary && summary.total_cases >= 3
                    ? `${summary.total_cases} ${isBn ? "ঘটনা" : "cases"}`
                    : isBn
                    ? "পর্যাপ্ত তথ্য নেই"
                    : "Not enough data"
                }`}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                  if (rect) {
                    setHoveredDistrict({
                      geo,
                      summary,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }
                }}
                onMouseLeave={() => setHoveredDistrict(null)}
                onClick={() => {
                  if (summary) {
                    onSelectDistrict(summary);
                  } else {
                    onSelectDistrict({
                      district_code: geo.code,
                      name_en: geo.name_en,
                      name_bn: geo.name_bn,
                      total_cases: 0,
                      latest_week_cases: 0,
                      trend: [],
                      anomaly_level: "none",
                    });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (summary) {
                      onSelectDistrict(summary);
                    }
                  }
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Tooltip on hover */}
      {hoveredDistrict && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full mb-3 px-3 py-2 rounded-xl bg-ink-900/95 text-white text-xs shadow-xl backdrop-blur-sm border border-ink-700 animate-in fade-in duration-150"
          style={{
            left: `${hoveredDistrict.x}px`,
            top: `${hoveredDistrict.y}px`,
          }}
        >
          <div className="font-semibold text-sm text-teal-200">
            {isBn ? hoveredDistrict.geo.name_bn : hoveredDistrict.geo.name_en}
            <span className="text-[11px] font-normal text-ink-300 ml-1.5">
              ({isBn ? hoveredDistrict.geo.name_en : hoveredDistrict.geo.name_bn})
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4">
            <span className="text-ink-300">{isBn ? "নিশ্চিত ঘটনা:" : "Confirmed:"}</span>
            <span className="font-bold text-white">
              {hoveredDistrict.summary && hoveredDistrict.summary.total_cases >= 3
                ? `${hoveredDistrict.summary.total_cases} ${isBn ? "টি" : "cases"}`
                : isBn
                ? "পর্যাপ্ত তথ্য নেই (<৩)"
                : "Not enough data (<3)"}
            </span>
          </div>
        </div>
      )}

      {/* Floating Footnote badge */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:block max-w-sm px-3 py-1.5 rounded-lg bg-white/80 dark:bg-[#0F252D]/80 border border-border/80 text-[11px] text-ink-500 backdrop-blur-sm">
        {isBn
          ? "সকল তথ্য চিকিৎসকের যাচাইকৃত কেস থেকে ৩-বেনামী নিয়ম (k-anonymity) মেনে প্রদর্শিত।"
          : "Doctor-confirmed cases aggregated with strict k-anonymity (≥ 3 cases)."}
      </div>
    </div>
  );
}
