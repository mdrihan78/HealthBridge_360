import type { UserRole } from "@/lib/session";
import type { Locale } from "@/i18n/request";

export interface UserSettingsProfile {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  avatarUrl: string | null;
  preferredLanguage: Locale;
  isGoogleUser?: boolean;
}

export interface PatientAreaInfo {
  districtCode: string | null;
  upazilaCode: string | null;
}

export interface AlertSubscriptionData {
  userId: string;
  areaCode: string;
  email: boolean;
  inApp: boolean;
  enabled: boolean;
  optOutDiseases: string[];
}

export interface AreaItem {
  code: string;
  level: "division" | "district" | "upazila";
  name_en: string;
  name_bn: string;
  parent_code: string | null;
  [key: string]: unknown;
}

export type TextScale = "sm" | "md" | "lg";
