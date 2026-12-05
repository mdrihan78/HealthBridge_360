"use client";

import * as React from "react";
import rawAreas from "../data/areas.json";

interface AreaItem {
  code: string;
  level: "division" | "district" | "upazila";
  name_en: string;
  name_bn: string;
  parent_code: string | null;
}

const areas = rawAreas as AreaItem[];

export interface AreaPickerProps {
  value?: string | null;
  onChange: (areaCode: string) => void;
  locale?: "bn" | "en";
  disabled?: boolean;
}

export function AreaPicker({
  value,
  onChange,
  locale = "bn",
  disabled = false,
}: AreaPickerProps) {
  const isBn = locale === "bn";

  // Divisions list
  const divisions = React.useMemo(
    () => areas.filter((a) => a.level === "division"),
    []
  );

  // Map for fast parent lookups
  const areaByCode = React.useMemo(() => {
    const map = new Map<string, AreaItem>();
    areas.forEach((a) => map.set(a.code, a));
    return map;
  }, []);

  // Compute hierarchy from active value
  const hierarchy = React.useMemo(() => {
    if (!value) return { divisionCode: "", districtCode: "", upazilaCode: "" };
    const current = areaByCode.get(value);
    if (!current) return { divisionCode: "", districtCode: "", upazilaCode: "" };

    if (current.level === "upazila") {
      const district = current.parent_code ? areaByCode.get(current.parent_code) : null;
      const division = district?.parent_code ? areaByCode.get(district.parent_code) : null;
      return {
        divisionCode: division?.code || "",
        districtCode: district?.code || "",
        upazilaCode: current.code,
      };
    } else if (current.level === "district") {
      const division = current.parent_code ? areaByCode.get(current.parent_code) : null;
      return {
        divisionCode: division?.code || "",
        districtCode: current.code,
        upazilaCode: "",
      };
    } else {
      return {
        divisionCode: current.code,
        districtCode: "",
        upazilaCode: "",
      };
    }
  }, [value, areaByCode]);

  const [localDivision, setLocalDivision] = React.useState<string>("");
  const [localDistrict, setLocalDistrict] = React.useState<string>("");

  const activeDivision = localDivision || hierarchy.divisionCode;
  const activeDistrict = localDistrict || hierarchy.districtCode;
  const activeUpazila = value || hierarchy.upazilaCode;

  // Districts in selected division
  const districts = React.useMemo(() => {
    if (!activeDivision) return [];
    return areas.filter((a) => a.level === "district" && a.parent_code === activeDivision);
  }, [activeDivision]);

  // Upazilas in selected district
  const upazilas = React.useMemo(() => {
    if (!activeDistrict) return [];
    return areas.filter((a) => a.level === "upazila" && a.parent_code === activeDistrict);
  }, [activeDistrict]);

  const handleDivisionChange = (divCode: string) => {
    setLocalDivision(divCode);
    setLocalDistrict("");
    onChange("");
  };

  const handleDistrictChange = (distCode: string) => {
    setLocalDistrict(distCode);
    onChange("");
  };

  const handleUpazilaChange = (upCode: string) => {
    onChange(upCode);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {/* 1. Division */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-ink-600 dark:text-ink-300">
          {isBn ? "বিভাগ" : "Division"}
        </label>
        <select
          value={activeDivision}
          disabled={disabled}
          onChange={(e) => handleDivisionChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-card text-ink-900 dark:text-ink-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50"
        >
          <option value="">{isBn ? "-- বিভাগ নির্বাচন করুন --" : "-- Select Division --"}</option>
          {divisions.map((d) => (
            <option key={d.code} value={d.code}>
              {isBn ? d.name_bn : d.name_en}
            </option>
          ))}
        </select>
      </div>

      {/* 2. District */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-ink-600 dark:text-ink-300">
          {isBn ? "জেলা" : "District"}
        </label>
        <select
          value={activeDistrict}
          disabled={disabled || !activeDivision}
          onChange={(e) => handleDistrictChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-card text-ink-900 dark:text-ink-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50"
        >
          <option value="">{isBn ? "-- জেলা নির্বাচন করুন --" : "-- Select District --"}</option>
          {districts.map((d) => (
            <option key={d.code} value={d.code}>
              {isBn ? d.name_bn : d.name_en}
            </option>
          ))}
        </select>
      </div>

      {/* 3. Upazila / Area */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-ink-600 dark:text-ink-300">
          {isBn ? "উপজেলা / এলাকা" : "Upazila / Area"}
        </label>
        <select
          value={activeUpazila}
          disabled={disabled || !activeDistrict}
          onChange={(e) => handleUpazilaChange(e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-card text-ink-900 dark:text-ink-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50"
        >
          <option value="">{isBn ? "-- এলাকা নির্বাচন করুন --" : "-- Select Upazila --"}</option>
          {upazilas.map((u) => (
            <option key={u.code} value={u.code}>
              {isBn ? u.name_bn : u.name_en}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function getAreaDisplayName(areaCode: string | null | undefined, locale: "bn" | "en" = "bn"): string {
  if (!areaCode) return "";
  const found = (areas as AreaItem[]).find((a) => a.code === areaCode);
  if (!found) return areaCode;
  return locale === "bn" ? found.name_bn : found.name_en;
}
