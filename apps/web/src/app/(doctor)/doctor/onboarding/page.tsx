"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Stethoscope, ShieldCheck, AlertCircle } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doctorOnboardingSchema, type DoctorOnboardingFormData } from "@/features/doctor/schemas";
import { upsertDoctorProfile, getDoctorProfile } from "@/features/doctor/api/doctor-api";
import { AreaPicker } from "@/features/doctor/components/area-picker";
import { NidUpload } from "@/features/doctor/components/nid-upload";
import { MEDICAL_SPECIALTIES } from "@/features/doctor/mocks/mock-data";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";

export default function DoctorOnboardingPage() {
  const router = useRouter();
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [userId, setUserId] = React.useState("mock-user-001");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<DoctorOnboardingFormData>({
    resolver: zodResolver(doctorOnboardingSchema),
    defaultValues: {
      fullName: "",
      bmdcNumber: "",
      specialty: "",
      gender: "male",
      hospital: "",
      chamberAddress: "",
      areaCode: "BD1004", // Default Dhaka Upazila
      bio: "",
      nidPhotoPath: "",
      consentVerification: true,
    },
  });

  // Load existing profile or session if prefilling after rejection
  React.useEffect(() => {
    async function loadCurrent() {
      let currentId = "mock-user-001";
      if (!isMockMode()) {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          currentId = session.user.id;
        }
      }
      setUserId(currentId);

      const existing = await getDoctorProfile(currentId);
      if (existing) {
        if (existing.status === "approved") {
          router.push("/doctor");
          return;
        }
        if (existing.full_name) setValue("fullName", existing.full_name);
        if (existing.bmdc_number) setValue("bmdcNumber", existing.bmdc_number);
        if (existing.specialty) setValue("specialty", existing.specialty);
        if (existing.gender) setValue("gender", existing.gender as "male" | "female" | "other");
        if (existing.hospital) setValue("hospital", existing.hospital);
        if (existing.chamber_address) setValue("chamberAddress", existing.chamber_address);
        if (existing.area_code) setValue("areaCode", existing.area_code);
        if (existing.bio) setValue("bio", existing.bio);
        if (existing.nid_photo_path) setValue("nidPhotoPath", existing.nid_photo_path);
      }
    }
    loadCurrent();
  }, [setValue, router]);

  const onSubmit = async (data: DoctorOnboardingFormData) => {
    setIsSubmitting(true);
    setFormError(null);
    try {
      await upsertDoctorProfile(userId, {
        full_name: data.fullName,
        bmdc_number: data.bmdcNumber,
        specialty: data.specialty,
        gender: data.gender,
        hospital: data.hospital,
        chamber_address: data.chamberAddress,
        area_code: data.areaCode,
        bio: data.bio,
        nid_photo_path: data.nidPhotoPath,
        status: "pending",
      });

      router.push("/doctor/pending");
    } catch (err: unknown) {
      console.error("Onboarding submission failed:", err);
      setFormError(
        isBn
          ? "নিবন্ধন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।"
          : "Failed to submit registration. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md mb-2">
          <Stethoscope className="size-6" />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-ink-900 dark:text-ink-50">
          {isBn ? "চিকিৎসক নিবন্ধন ও ভেরিফিকেশন" : "Doctor Professional Registration"}
        </h1>
        <p className="text-xs md:text-sm text-ink-500 max-w-lg mx-auto">
          {isBn
            ? "হেলথব্রিজ অনুমোদিত চিকিৎসক নেটওয়ার্কে যুক্ত হোন। রোগী দেখার পূর্বে বিএমডিসি সনদ যাচাই বাধ্যতামূলক।"
            : "Join the verified HealthBridge clinical network. BMDC credential review required prior to patient allocation."}
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-50 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      {/* Form Container */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-teal-600/20 bg-card p-6 md:p-8 space-y-6 shadow-sm"
      >
        {/* Full Name & BMDC Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "পূর্ণ নাম (সার্টিফিকেট অনুযায়ী) *" : "Full Legal Name *"}
            </label>
            <input
              type="text"
              {...register("fullName")}
              placeholder={isBn ? "ডা. মো. রফিকুল ইসলাম" : "Dr. Rafiqul Islam"}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            />
            {errors.fullName && (
              <p className="text-xs text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বিএমডিসি রেজিস্ট্রেশন নম্বর (BMDC Number) *" : "BMDC Registration Number *"}
            </label>
            <input
              type="text"
              {...register("bmdcNumber")}
              placeholder="e.g. A-48291"
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm font-mono focus:ring-2 focus:ring-teal-500/30"
            />
            {errors.bmdcNumber && (
              <p className="text-xs text-red-600">{errors.bmdcNumber.message}</p>
            )}
          </div>
        </div>

        {/* Specialty & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বিশেষজ্ঞতা (Medical Specialty) *" : "Primary Specialty *"}
            </label>
            <select
              {...register("specialty")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="">{isBn ? "-- বিশেষজ্ঞতা নির্বাচন করুন --" : "-- Select Specialty --"}</option>
              {MEDICAL_SPECIALTIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {isBn ? s.labelBn : s.labelEn}
                </option>
              ))}
            </select>
            {errors.specialty && (
              <p className="text-xs text-red-600">{errors.specialty.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "লিঙ্গ (Gender) *" : "Gender *"}
            </label>
            <select
              {...register("gender")}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="male">{isBn ? "পুরুষ (Male)" : "Male"}</option>
              <option value="female">{isBn ? "মহিলা (Female)" : "Female"}</option>
              <option value="other">{isBn ? "অন্যান্য (Other)" : "Other"}</option>
            </select>
            {errors.gender && (
              <p className="text-xs text-red-600">{errors.gender.message}</p>
            )}
          </div>
        </div>

        {/* Hospital & Chamber Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "বর্তমান হাসপাতাল / কর্মস্থল *" : "Hospital / Primary Affiliation *"}
            </label>
            <input
              type="text"
              {...register("hospital")}
              placeholder={isBn ? "ঢাকা মেডিকেল কলেজ হাসপাতাল" : "Dhaka Medical College Hospital"}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            />
            {errors.hospital && (
              <p className="text-xs text-red-600">{errors.hospital.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
              {isBn ? "চেম্বার / ক্লিনিকের পূর্ণ ঠিকানা *" : "Chamber / Clinic Address *"}
            </label>
            <input
              type="text"
              {...register("chamberAddress")}
              placeholder={isBn ? "গ্রীন লাইফ হাসপাতাল, গ্রীন রোড, ঢাকা" : "Green Life Hospital, Green Road, Dhaka"}
              className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
            />
            {errors.chamberAddress && (
              <p className="text-xs text-red-600">{errors.chamberAddress.message}</p>
            )}
          </div>
        </div>

        {/* Practice Area (Division -> District -> Upazila) */}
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
          {errors.areaCode && (
            <p className="text-xs text-red-600">{errors.areaCode.message}</p>
          )}
        </div>

        {/* Short Bio */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "সংক্ষিপ্ত পরিচিতি ও ক্লিনিক্যাল অভিজ্ঞতা" : "Short Bio & Clinical Experience"}
          </label>
          <textarea
            rows={3}
            {...register("bio")}
            placeholder={
              isBn
                ? "আপনার চিকিৎসা অভিজ্ঞতা ও আগ্রহ সম্পর্কে সংক্ষেপে লিখুন..."
                : "Brief summary of your clinical background and areas of interest..."
            }
            className="w-full p-3 rounded-xl border border-teal-600/20 bg-background text-sm focus:ring-2 focus:ring-teal-500/30"
          />
        </div>

        {/* NID Photo Upload to private bucket doctor-nid */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-700 dark:text-ink-300">
            {isBn ? "জাতীয় পরিচয়পত্রের (NID) ছবি আপলোড *" : "National ID (NID) Photo Upload *"}
          </label>
          <Controller
            control={control}
            name="nidPhotoPath"
            render={({ field }) => (
              <NidUpload
                doctorId={userId}
                value={field.value}
                onChange={field.onChange}
                locale={locale}
              />
            )}
          />
          {errors.nidPhotoPath && (
            <p className="text-xs text-red-600">{errors.nidPhotoPath.message}</p>
          )}
        </div>

        {/* Consent Checkbox */}
        <div className="pt-2 border-t border-ink-100 dark:border-ink-800">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register("consentVerification")}
              className="mt-1 size-4 rounded border-teal-600 text-teal-600 focus:ring-teal-500"
            />
            <span className="text-xs text-ink-700 dark:text-ink-300 leading-snug">
              {isBn
                ? "আমি নিশ্চিত করছি যে আমি বাংলাদেশ মেডিকেল অ্যান্ড ডেন্টাল কাউন্সিল (BMDC) নিবন্ধিত একজন যোগ্য চিকিৎসক। প্রদত্ত সকল তথ্য ও সনদ সঠিক এবং সত্য বলে প্রত্যয়ন করছি।"
                : "I hereby certify that I am a registered medical practitioner with the Bangladesh Medical and Dental Council (BMDC) and consent to automated and manual credential verification."}
            </span>
          </label>
          {errors.consentVerification && (
            <p className="text-xs text-red-600 mt-1">{errors.consentVerification.message}</p>
          )}
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md transition-all disabled:opacity-50"
        >
          <ShieldCheck className="size-5" />
          <span>
            {isSubmitting
              ? isBn
                ? "জমা হচ্ছে..."
                : "Submitting..."
              : isBn
              ? "নিবন্ধন জমা দিন"
              : "Submit Registration for Review"}
          </span>
        </button>
      </form>
    </div>
  );
}
