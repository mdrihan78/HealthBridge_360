"use client";

import * as React from "react";
import {
  Stethoscope,
  Search,
  UserCheck,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  DoctorCard,
  QuickAddSheet,
} from "@/features/patient";
import {
  getDoctors,
  getActiveDoctor,
  chooseDoctor,
  revokeDoctor,
} from "@/features/patient/api/patient-client";
import { DoctorPublic } from "@/features/patient/types";
import { useTranslations, useLocale } from "next-intl";

export default function PatientDoctorsPage() {
  const t = useTranslations("patient.doctors");
  const locale = useLocale();
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState<boolean>(true);
  const [doctors, setDoctors] = React.useState<DoctorPublic[]>([]);
  const [activeDoctor, setActiveDoctor] = React.useState<DoctorPublic | null>(null);

  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedSpecialty, setSelectedSpecialty] = React.useState<string>("");
  const [femaleOnly, setFemaleOnly] = React.useState<boolean>(false);

  React.useEffect(() => {
    let ignore = false;
    async function fetchDoctors() {
      try {
        setLoading(true);
        const [allDocs, currentDoc] = await Promise.all([
          getDoctors({
            search: searchQuery,
            specialty: selectedSpecialty,
            femaleOnly,
          }),
          getActiveDoctor("mock-user-001"),
        ]);
        if (!ignore) {
          setDoctors(allDocs);
          setActiveDoctor(currentDoc);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load doctors:", err);
          setLoading(false);
        }
      }
    }
    void fetchDoctors();
    return () => {
      ignore = true;
    };
  }, [searchQuery, selectedSpecialty, femaleOnly]);

  const handleChooseDoctor = async (doctorId: string) => {
    try {
      await chooseDoctor("mock-user-001", doctorId);
      const chosen = doctors.find((d) => d.id === doctorId) || null;
      setActiveDoctor(chosen);
      toast.success(
        isBn
          ? "চিকিৎসক সফলভাবে নির্ধারিত হয়েছে!"
          : "Doctor selected as your primary physician!"
      );
    } catch (err) {
      console.error("Failed to choose doctor:", err);
      toast.error(isBn ? "ডাক্তার নির্বাচন ব্যর্থ হয়েছে" : "Failed to allocate doctor");
    }
  };

  const handleRevokeDoctor = async (doctorId: string) => {
    try {
      await revokeDoctor("mock-user-001", doctorId);
      setActiveDoctor(null);
      toast(isBn ? "চিকিৎসকের অনুমতি বাতিল করা হয়েছে" : "Doctor access revoked");
    } catch (err) {
      console.error("Failed to revoke doctor:", err);
      toast.error(isBn ? "অনুমতি বাতিল ব্যর্থ হয়েছে" : "Failed to revoke access");
    }
  };

  const specialties = [
    { value: "", labelEn: "All Specialties", labelBn: "সকল বিভাগ" },
    { value: "Medicine", labelEn: "Internal Medicine", labelBn: "মেডিসিন" },
    { value: "Gynecology", labelEn: "Gynecology & Obs", labelBn: "গাইনি ও প্রসূতি" },
    { value: "Pediatrics", labelEn: "Pediatrics", labelBn: "শিশু রোগ" },
    { value: "Cardiology", labelEn: "Cardiology", labelBn: "কার্ডিওলজি" },
    { value: "Pulmonology", labelEn: "Pulmonology & Chest", labelBn: "বক্ষব্যাধি" },
    { value: "General", labelEn: "General Physician", labelBn: "সাধারণ চিকিৎসক" },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 pb-16">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("title")}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {t("subtitle")}
        </p>
      </div>

      {/* Current Active Doctor Banner */}
      {activeDoctor && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
            <UserCheck className="h-4 w-4 text-teal-600" />
            <span>{t("currentDoctor")}</span>
          </h3>
          <DoctorCard
            doctor={activeDoctor}
            isActive={true}
            onRevoke={handleRevokeDoctor}
          />
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search bar */}
          <div className="sm:col-span-2 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="pl-9 h-11 rounded-xl text-xs"
            />
          </div>

          {/* Specialty Dropdown */}
          <div>
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {specialties.map((s) => (
                <option key={s.value} value={s.value}>
                  {isBn ? s.labelBn : s.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Female Doctor Filter Button */}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => setFemaleOnly((prev) => !prev)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
              femaleOnly
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                femaleOnly ? "bg-white" : "bg-teal-600"
              }`}
            />
            <span>{t("femaleOnly")}</span>
          </button>

          <span className="text-xs text-slate-500">
            {doctors.length} {isBn ? "জন চিকিৎসক উপলব্ধ" : "doctors available"}
          </span>
        </div>
      </div>

      {/* Doctors List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 space-y-2">
          <Stethoscope className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("noDoctors")}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setSelectedSpecialty("");
              setFemaleOnly(false);
            }}
            className="rounded-xl text-xs h-9"
          >
            {isBn ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              isActive={activeDoctor?.id === doc.id}
              onChoose={handleChooseDoctor}
              onRevoke={handleRevokeDoctor}
            />
          ))}
        </div>
      )}

      {/* Shared FAB */}
      <QuickAddSheet patientId="mock-user-001" />
    </div>
  );
}
