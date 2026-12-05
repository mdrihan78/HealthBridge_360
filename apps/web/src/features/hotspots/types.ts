/**
 * Core type definitions for Outbreak Surveillance and Hotspot Mapping.
 */

export type OutbreakSignalStatus = "pending" | "approved" | "rejected" | "sent";

export interface HotspotRecord {
  area_code: string;
  disease_slug: string;
  week_start: string;
  case_count: number;
}

export type AnomalyLevel = "none" | "low" | "moderate" | "elevated" | "high";

export interface DistrictTrendPoint {
  week_start: string;
  count: number;
  label?: string;
}

export interface DistrictHotspotSummary {
  district_code: string;
  name_en: string;
  name_bn: string;
  total_cases: number;
  trend: DistrictTrendPoint[];
  anomaly_level: AnomalyLevel;
  latest_week_cases: number;
}

export interface OutbreakSignal {
  id: string;
  disease_slug: string;
  area_code: string;
  area_name_en?: string;
  area_name_bn?: string;
  area_level?: string;
  week_start: string;
  case_count: number;
  baseline_mean: number;
  baseline_std: number;
  status: OutbreakSignalStatus;
  reviewed_by?: string | null;
  created_at: string;
  updated_at?: string;
  areas?: {
    name_en: string;
    name_bn: string;
    level: string;
  };
}

export interface OutbreakAlert {
  id: string;
  signal_id?: string;
  area_code: string;
  title: {
    en: string;
    bn: string;
  };
  body: {
    en: string;
    bn: string;
  };
  sent_at?: string | null;
  recipient_count?: number;
  created_at?: string;
}

export interface DiseaseOption {
  slug: string;
  label_en: string;
  label_bn: string;
}
