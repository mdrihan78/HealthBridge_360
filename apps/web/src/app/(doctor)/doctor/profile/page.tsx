"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { Save, RefreshCw, CheckCircle2, ShieldCheck, Clock } from "lucide-react";
import { toast } from "sonner";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doctorProfileEditSchema, type DoctorProfileEditFormData } from "@/features/doctor/schemas";
import { getDoctorProfile, upsertDoctorProfile } from "@/features/doctor/api/doctor-api";
import { AreaPicker } from "@/features/doctor/components/area-picker";
import { MEDICAL_SPECIALTIES } from "@/features/doctor/mocks/mock-data";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import type { DoctorProfile } from "@/features/doctor/types";

export default function DoctorProfilePage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [profile, setProfile] = React.useState<DoctorProfile | null>(null);
  const [userId, setUserId] = React.useState("mock-user-001");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<DoctorProfileEditFormData>({
    resolver: zodResolver(doctorProfileEditSchema),
    defaultValues: {
      fullName: "",
      bmdcNumber: "",
      specialty: "",
      hospital: "",
      chamberAddress: "",
      areaCode: "BD1004",
      bio: "",
      availabilityNote: "",
      avatarUrl: "",
    },
  });

  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setIsLoading(true);
      try {
        let currentUserId = "mock-user-001";
        if (!isMockMode()) {
          const supabase = createClient();
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (session?.user) currentUserId = session.user.id;
        }
        setUserId(currentUserId);

        const currentProfile = await getDoctorProfile(currentUserId);
        if (!isMounted) return;

        if (currentProfile) {
          setProfile(currentProfile);
          setValue("fullName", currentProfile.full_name || "");
          setValue("bmdcNumber", currentProfile.bmdc_number || "");
          setValue("specialty", currentProfile.specialty || "");
          setValue("hospital", currentProfile.hospital || "");
          setValue("chamberAddress", currentProfile.chamber_address || "");
          setValue("areaCode", currentProfile.area_code || "BD1004");
          setValue("bio", currentProfile.bio || "");
          setValue("availabilityNote", currentProfile.availability_note || "");
          setValue("avatarUrl", currentProfile.avatar_url || "");
        }
      } catch (err) {
        console.error("Failed to load doctor profile:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [setValue]);

  const onSubmit = async (data: DoctorProfileEditFormData) => {
    setIsSaving(true);
    try {
      const updated = await upsertDoctorProfile(userId, {
        full_name: data.fullName,
        bmdc_number: data.bmdcNumber,
        specialty: data.specialty,
        hospital: data.hospital,
        chamber_address: data.chamberAddress,
        area_code: data.areaCode,
        bio: data.bio,
        availability_note: data.availabilityNote,
        avatar_url: data.avatarUrl || null,
        // Status remains unchanged (controlled by admin)
        status: profile?.status || "approved",
      });

      setProfile(updated);
      toast.success(
        isBn ? "প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে।" : "Doctor profile updated successfully."
      );
    } catch (err) {
      console.error("Profile save error:", err);
      toast.error(isBn ? "সংরক্ষণ করতে ব্যর্থ হয়েছে।" : "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="size-8 text-teal-600 animate-spin" />
        <p className="text-sm font-medium text-ink-500">
          {isBn ? "প্রোফাইল লোড হচ্ছে..." : "Loading profile..."}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-ink-900 dark:text-ink-50">
          {isBn ? "চিকিৎসক প্রোফাইল ও সেটিংস" : "Doctor Profile & Settings"}
        </h1>
        <p className="text-xs md:text-sm text-ink-500 mt-1">
          {isBn
            ? "আপনার প্রাতিষ্ঠানিক তথ্য, চেম্বারের ঠিকানা ও রোগী দেখার সময়সূচী পরিবর্তন করুন।"
            : "Manage your clinical details, chamber address, and consultation availability note."}
        </p>
      </div>

      {/* Profile Card & Edit Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-3xl border border-teal-600/20 bg-card p-6 md:p-8 space-y-6 shadow-sm"
      >
        {/* Verification Status Badge */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-600/20">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-teal-600 text-white">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-teal-900 dark:text-teal-200">
                {isBn ? "অনুমোদিত নিবন্ধিত চিকিৎসক" : "Verified BMDC Medical Practitioner"}
              </span>
              <p className="text-2xs text-ink-500 font-mono">
                BMDC: {profile?.bmdc_number || "A-48291"} • Status: Approved
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="size-3.5" />
            <span>{isBn ? "অনুমোদিত" : "Approved"}</span>
          </span>
        </div>

        {/* Full Name & BMDC Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "পূর্ণ নাম *" : "Full Legal Name *"}
            </label>
            <input
              type="text"
              {...register("fullName")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm font-semibold"
            />
            {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বিএমডিসি নম্বর *" : "BMDC Registration Number *"}
            </label>
            <input
              type="text"
              {...register("bmdcNumber")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm font-mono"
            />
            {errors.bmdcNumber && <p className="text-xs text-red-600">{errors.bmdcNumber.message}</p>}
          </div>
        </div>

        {/* Specialty & Hospital */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বিশেষজ্ঞতা *" : "Medical Specialty *"}
            </label>
            <select
              {...register("specialty")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm"
            >
              <option value="">{isBn ? "-- নির্বাচন করুন --" : "-- Select Specialty --"}</option>
              {MEDICAL_SPECIALTIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {isBn ? s.labelBn : s.labelEn}
                </option>
              ))}
            </select>
            {errors.specialty && <p className="text-xs text-red-600">{errors.specialty.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "হাসপাতাল / প্রতিষ্ঠান *" : "Hospital / Primary Institution *"}
            </label>
            <input
              type="text"
              {...register("hospital")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm"
            />
            {errors.hospital && <p className="text-xs text-red-600">{errors.hospital.message}</p>}
          </div>
        </div>

        {/* Chamber Address */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "চেম্বার / ক্লিনিকের পূর্ণ ঠিকানা *" : "Chamber / Clinic Address *"}
          </label>
          <input
            type="text"
            {...register("chamberAddress")}
            className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm"
          />
          {errors.chamberAddress && <p className="text-xs text-red-600">{errors.chamberAddress.message}</p>}
        </div>

        {/* Practice Upazila Area */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "কর্মস্থল এলাকা বা উপজেলা *" : "Practice Area / Upazila *"}
          </label>
          <Controller
            control={control}
            name="areaCode"
            render={({ field }) => (
              <AreaPicker
                value={field.value}
                onChange={field.onChange}
                locale={locale}
              />
            )}
          />
          {errors.areaCode && <p className="text-xs text-red-600">{errors.areaCode.message}</p>}
        </div>

        {/* Consultation Availability Note */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300 flex items-center gap-1.5">
            <Clock className="size-4 text-teal-600" />
            <span>{isBn ? "রোগী দেখার সময়সূচী ও প্রাপ্যতা নোট (Availability Note)" : "Consultation Availability Note"}</span>
          </label>
          <input
            type="text"
            {...register("availabilityNote")}
            placeholder={
              isBn
                ? "যেমন: শনি–বৃহস্পতি বিকাল ৫টা থেকে রাত ৯টা"
                : "e.g. Available 5:00 PM – 9:00 PM (Sat–Thu)"
            }
            className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm"
          />
          <p className="text-2xs text-ink-400">
            {isBn
              ? "এই সময়সূচী বরাদ্দকৃত রোগীরা তাদের হোমপেজে দেখতে পাবেন।"
              : "This note is visible to allocated patients seeking clinical review."}
          </p>
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "সংক্ষিপ্ত পরিচিতি ও অভিজ্ঞতা" : "Professional Bio"}
          </label>
          <textarea
            rows={3}
            {...register("bio")}
            className="w-full p-3 rounded-xl border border-teal-600/20 bg-background text-sm"
          />
        </div>

        {/* Avatar URL */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "প্রোফাইল ছবি / অবতার লিংক" : "Avatar Image URL"}
          </label>
          <input
            type="url"
            {...register("avatarUrl")}
            placeholder="https://..."
            className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-xs md:text-sm font-mono"
          />
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 h-12 flex items-center gap-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md transition-all disabled:opacity-50"
          >
            <Save className="size-4" />
            <span>
              {isSaving ? (isBn ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (isBn ? "তথ্য সংরক্ষণ করুন" : "Save Changes")}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
