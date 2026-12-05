import {
  Home,
  Activity,
  FileText,
  Users,
  MoreHorizontal,
  Inbox,
  UserCheck,
  User,
  LayoutDashboard,
  GitFork,
  AlertTriangle,
  MapPin,
  BrainCircuit,
  FlaskConical,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/session";

export interface NavItem {
  id: string;
  href: string;
  labelKey: string;
  labels: {
    en: string;
    bn: string;
  };
  icon: LucideIcon;
  badge?: string | number;
}

export const PATIENT_NAV: NavItem[] = [
  {
    id: "patient-home",
    href: "/patient",
    labelKey: "patient.home",
    labels: { en: "Home", bn: "হোম" },
    icon: Home,
  },
  {
    id: "patient-check",
    href: "/patient/check",
    labelKey: "patient.check",
    labels: { en: "Checkup", bn: "লক্ষণ পরীক্ষা" },
    icon: Activity,
  },
  {
    id: "patient-record",
    href: "/patient/record",
    labelKey: "patient.record",
    labels: { en: "Health Book", bn: "স্বাস্থ্য বই" },
    icon: FileText,
  },
  {
    id: "patient-more",
    href: "/settings",
    labelKey: "patient.more",
    labels: { en: "More", bn: "আরও" },
    icon: MoreHorizontal,
  },
];

export const CLINIC_NAV: NavItem[] = [
  {
    id: "clinic-portal",
    href: "/clinic",
    labelKey: "clinic.portal",
    labels: { en: "Send Report", bn: "রিপোর্ট পাঠান" },
    icon: FlaskConical,
  },
  {
    id: "clinic-history",
    href: "/clinic/history",
    labelKey: "clinic.history",
    labels: { en: "Sent Reports", bn: "প্রেরিত রিপোর্ট" },
    icon: ClipboardList,
  },
  {
    id: "clinic-more",
    href: "/settings",
    labelKey: "clinic.more",
    labels: { en: "More", bn: "আরও" },
    icon: MoreHorizontal,
  },
];

export const DOCTOR_NAV: NavItem[] = [
  {
    id: "doctor-queue",
    href: "/doctor",
    labelKey: "doctor.queue",
    labels: { en: "Queue", bn: "রোগীর তালিকা" },
    icon: Inbox,
  },
  {
    id: "doctor-patients",
    href: "/doctor/patients",
    labelKey: "doctor.patients",
    labels: { en: "Patients", bn: "রোগীগণ" },
    icon: Users,
  },
  {
    id: "doctor-profile",
    href: "/doctor/profile",
    labelKey: "doctor.profile",
    labels: { en: "Profile", bn: "প্রোফাইল" },
    icon: User,
  },
  {
    id: "doctor-more",
    href: "/settings",
    labelKey: "doctor.more",
    labels: { en: "More", bn: "আরও" },
    icon: MoreHorizontal,
  },
];

export const ADMIN_NAV: NavItem[] = [
  {
    id: "admin-overview",
    href: "/admin",
    labelKey: "admin.overview",
    labels: { en: "Overview", bn: "সারসংক্ষেপ" },
    icon: LayoutDashboard,
  },
  {
    id: "admin-doctors",
    href: "/admin/doctors",
    labelKey: "admin.doctors",
    labels: { en: "Doctors", bn: "চিকিৎসকবৃন্দ" },
    icon: UserCheck,
  },
  {
    id: "admin-question-tree",
    href: "/admin/question-tree",
    labelKey: "admin.questionTree",
    labels: { en: "Question tree", bn: "প্রশ্নমালা" },
    icon: GitFork,
  },
  {
    id: "admin-outbreaks",
    href: "/admin/outbreaks",
    labelKey: "admin.outbreaks",
    labels: { en: "Outbreaks", bn: "প্রাদুর্ভাব" },
    icon: AlertTriangle,
  },
  {
    id: "admin-hotspots",
    href: "/hotspots",
    labelKey: "admin.hotspots",
    labels: { en: "Hotspot Map", bn: "হটস্পট ম্যাপ" },
    icon: MapPin,
  },
  {
    id: "admin-ai-stats",
    href: "/admin/ai-stats",
    labelKey: "admin.aiStats",
    labels: { en: "AI Statistics", bn: "এআই পরিসংখ্যান" },
    icon: BrainCircuit,
  },
  {
    id: "admin-more",
    href: "/settings",
    labelKey: "admin.more",
    labels: { en: "More", bn: "আরও" },
    icon: MoreHorizontal,
  },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  switch (role) {
    case "doctor":
      return DOCTOR_NAV;
    case "clinic":
      return CLINIC_NAV;
    case "admin":
      return ADMIN_NAV;
    case "patient":
    default:
      return PATIENT_NAV;
  }
}
