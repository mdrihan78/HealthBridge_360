"use client";

import * as React from "react";
import { AreaItem } from "../types";
import areasRaw from "../data/areas.json";
import { Label } from "@/components/ui/label";
import { Search, MapPin } from "lucide-react";
import { useLocale } from "next-intl";

const allAreas: AreaItem[] = areasRaw as AreaItem[];

export interface AreaPickerValue {
  divisionCode: string | null;
  districtCode: string | null;
  upazilaCode: string | null;
}

export interface AreaPickerProps {
  value?: string | null; // selected upazila code
  onChange?: (val: { upazilaCode: string; districtCode: string; divisionCode: string }) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function AreaPicker({
  value,
  onChange,
  disabled = false,
  required = false,
  className = "",
}: AreaPickerProps) {
  const currentLocale = useLocale();
  const isBn = currentLocale === "bn";

  const divisions = React.useMemo(() => {
    return allAreas
      .filter((a) => a.level === "division")
      .sort((a, b) => (isBn ? a.name_bn.localeCompare(b.name_bn, "bn") : a.name_en.localeCompare(b.name_en)));
  }, [isBn]);

  const [selectedDivision, setSelectedDivision] = React.useState<string>(() => {
    if (!value) return "";
    const upazila = allAreas.find((a) => a.code === value && a.level === "upazila");
    if (upazila && upazila.parent_code) {
      const district = allAreas.find((a) => a.code === upazila.parent_code);
      return district?.parent_code || "";
    }
    return "";
  });

  const [selectedDistrict, setSelectedDistrict] = React.useState<string>(() => {
    if (!value) return "";
    const upazila = allAreas.find((a) => a.code === value && a.level === "upazila");
    return upazila?.parent_code || "";
  });

  const [selectedUpazila, setSelectedUpazila] = React.useState<string>(() => value || "");
  const [upazilaSearch, setUpazilaSearch] = React.useState<string>("");

  const districts = React.useMemo(() => {
    if (!selectedDivision) return [];
    return allAreas
      .filter((a) => a.level === "district" && a.parent_code === selectedDivision)
      .sort((a, b) => (isBn ? a.name_bn.localeCompare(b.name_bn, "bn") : a.name_en.localeCompare(b.name_en)));
  }, [selectedDivision, isBn]);

  const upazilas = React.useMemo(() => {
    if (!selectedDistrict) return [];
    let list = allAreas.filter((a) => a.level === "upazila" && a.parent_code === selectedDistrict);
    if (upazilaSearch.trim()) {
      const query = upazilaSearch.toLowerCase().trim();
      list = list.filter(
        (u) =>
          u.name_en.toLowerCase().includes(query) ||
          u.name_bn.includes(query)
      );
    }
    return list.sort((a, b) =>
      isBn ? a.name_bn.localeCompare(b.name_bn, "bn") : a.name_en.localeCompare(b.name_en)
    );
  }, [selectedDistrict, upazilaSearch, isBn]);

  const handleDivisionChange = (divCode: string) => {
    setSelectedDivision(divCode);
    setSelectedDistrict("");
    setSelectedUpazila("");
    setUpazilaSearch("");
  };

  const handleDistrictChange = (distCode: string) => {
    setSelectedDistrict(distCode);
    setSelectedUpazila("");
    setUpazilaSearch("");
  };

  const handleUpazilaChange = (upazilaCode: string) => {
    setSelectedUpazila(upazilaCode);
    if (onChange && selectedDivision && selectedDistrict && upazilaCode) {
      onChange({
        divisionCode: selectedDivision,
        districtCode: selectedDistrict,
        upazilaCode,
      });
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Division Selector */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {isBn ? "বিভাগ" : "Division"} {required && <span className="text-red-500">*</span>}
        </Label>
        <select
          value={selectedDivision}
          disabled={disabled}
          onChange={(e) => handleDivisionChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 transition-shadow disabled:opacity-50"
        >
          <option value="">
            {isBn ? "বিভাগ নির্বাচন করুন" : "Select Division"}
          </option>
          {divisions.map((div) => (
            <option key={div.code} value={div.code}>
              {isBn ? div.name_bn : div.name_en}
            </option>
          ))}
        </select>
      </div>

      {/* District Selector */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {isBn ? "জেলা" : "District"} {required && <span className="text-red-500">*</span>}
        </Label>
        <select
          value={selectedDistrict}
          disabled={disabled || !selectedDivision}
          onChange={(e) => handleDistrictChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 transition-shadow disabled:opacity-50"
        >
          <option value="">
            {!selectedDivision
              ? isBn
                ? "প্রথমে বিভাগ নির্বাচন করুন"
                : "Select division first"
              : isBn
              ? "জেলা নির্বাচন করুন"
              : "Select District"}
          </option>
          {districts.map((dist) => (
            <option key={dist.code} value={dist.code}>
              {isBn ? dist.name_bn : dist.name_en}
            </option>
          ))}
        </select>
      </div>

      {/* Upazila Selector */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? "উপজেলা / থানা" : "Upazila / Thana"}{" "}
            {required && <span className="text-red-500">*</span>}
          </Label>
          {districts.length > 0 && selectedDistrict && (
            <span className="text-xs text-slate-500">
              {upazilas.length} {isBn ? "টি উপজেলা" : "available"}
            </span>
          )}
        </div>

        {selectedDistrict && upazilas.length > 8 && (
          <div className="relative mb-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={isBn ? "উপজেলা খুঁজুন..." : "Filter upazila..."}
              value={upazilaSearch}
              onChange={(e) => setUpazilaSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
        )}

        <select
          value={selectedUpazila}
          disabled={disabled || !selectedDistrict}
          onChange={(e) => handleUpazilaChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 transition-shadow disabled:opacity-50"
        >
          <option value="">
            {!selectedDistrict
              ? isBn
                ? "প্রথমে জেলা নির্বাচন করুন"
                : "Select district first"
              : isBn
              ? "উপজেলা নির্বাচন করুন"
              : "Select Upazila"}
          </option>
          {upazilas.map((upz) => (
            <option key={upz.code} value={upz.code}>
              {isBn ? upz.name_bn : upz.name_en}
            </option>
          ))}
        </select>
      </div>

      {selectedUpazila && (
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 text-xs border border-teal-100 dark:border-teal-900">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
          <span>
            {getAreaLabel(selectedDivision, isBn)} &rarr;{" "}
            {getAreaLabel(selectedDistrict, isBn)} &rarr;{" "}
            <strong>{getAreaLabel(selectedUpazila, isBn)}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

export function getAreaLabel(code: string | null, isBn = false): string {
  if (!code) return "";
  const found = allAreas.find((a) => a.code === code);
  if (!found) return code;
  return isBn ? found.name_bn : found.name_en;
}
