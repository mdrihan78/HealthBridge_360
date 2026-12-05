"use client";

import * as React from "react";
import Link from "next/link";
import {
  PhoneCall,
  Stethoscope,
  ArrowRight,
  ShieldAlert,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface EntryScreenProps {
  locale: "bn" | "en";
  hasDoctor: boolean;
  doctorId: string | null;
  doctorName: string | null;
  doctorSpecialty: string | null;
  isOnboarded: boolean;
  hasExistingSession: boolean;
  onStart: () => void;
  onResume?: () => void;
  onReset?: () => void;
}

export function EntryScreen({
  locale,
  hasDoctor,
  doctorName,
  doctorSpecialty,
  isOnboarded,
  hasExistingSession,
  onStart,
  onResume,
  onReset,
}: EntryScreenProps) {
  const isBn = locale === "bn";

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:px-6">
      {/* Compact Emergency Notice */}
      <div className="rounded-2xl border border-rose-300 bg-rose-50/80 p-4 shadow-2xs dark:border-rose-900/60 dark:bg-rose-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
            <ShieldAlert className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-rose-950 dark:text-rose-200">
              {isBn ? "জরুরি অবস্থা (বুকে ব্যথা / শ্বাসকষ্ট)?" : "Medical Emergency?"}
            </h3>
            <p className="text-xs text-rose-900/85 dark:text-rose-300/90">
              {isBn
                ? "গুরুতর লক্ষণ হলে অপেক্ষা না করে হাসপাতালে যান।"
                : "Severe chest pain or breathing trouble? Seek emergency care immediately."}
            </p>
          </div>
        </div>
        <Button asChild size="sm" className="bg-rose-600 text-white hover:bg-rose-700 h-9 px-3.5 gap-1.5 font-semibold shrink-0 self-start sm:self-center">
          <a href="tel:999">
            <PhoneCall className="size-3.5" />
            <span>{isBn ? "কল ৯৯৯" : "Call 999"}</span>
          </a>
        </Button>
      </div>

      {/* Doctor Allocation Verification */}
      {hasDoctor ? (
        <Card className="rounded-2xl border-teal-200/80 bg-teal-50/50 dark:border-teal-900/60 dark:bg-teal-950/20 shadow-2xs">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Stethoscope className="size-5" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                    {isBn ? "দায়িত্বপ্রাপ্ত চিকিৎসক" : "Allocated Physician"}
                  </span>
                  <h4 className="text-base font-bold text-foreground">
                    {doctorName || "Assigned Doctor"}
                  </h4>
                  {doctorSpecialty && (
                    <p className="text-xs text-muted-foreground">{doctorSpecialty}</p>
                  )}
                  <p className="text-xs text-muted-foreground pt-1">
                    {isBn
                      ? "মূল্যায়ন শেষে আপনার উত্তরগুলো এই ডাক্তারের কাছে পর্যালোচনার জন্য জমা হবে।"
                      : "Your responses will be forwarded directly to this doctor for clinical review."}
                  </p>
                </div>
              </div>
              <Button asChild variant="ghost" size="sm" className="text-xs text-primary hover:text-primary">
                <Link href="/patient/doctors">
                  {isBn ? "পরিবর্তন" : "Change"}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl border-amber-300 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start gap-3.5">
              <AlertCircle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                  {isBn ? "কোনো ডাক্তার নির্বাচিত নেই" : "No Doctor Allocated"}
                </h4>
                <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-300/90 leading-relaxed">
                  {isBn
                    ? "সিস্টেমের সকল মূল্যায়ন একজন অনুমোদিত ডাক্তারের তত্ত্বাবধানে পরিচালিত হয়। লক্ষণ মূল্যায়ন শুরু করার পূর্বে অনুগ্রহ করে একজন ডাক্তার নির্বাচন করুন।"
                    : "Every assessment requires an active doctor who validates your clinical care. Please select your doctor before proceeding."}
                </p>
                <div className="pt-1">
                  <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-semibold">
                    <Link href="/patient/doctors">
                      {isBn ? "ডাক্তার নির্বাচন করুন" : "Select a Doctor"}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Onboarding check */}
      {!isOnboarded && (
        <Card className="rounded-2xl border-sky-300 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/30">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-sky-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5 flex-1">
                <h4 className="text-sm font-bold text-sky-950 dark:text-sky-200">
                  {isBn ? "প্রোফাইল তথ্য অসম্পূর্ণ" : "Profile Setup Incomplete"}
                </h4>
                <p className="text-xs text-sky-900/90 dark:text-sky-300/90">
                  {isBn
                    ? "সঠিক মূল্যায়ন নিশ্চিত করতে আপনার বয়স, রক্তের গ্রুপ ও এলাকার তথ্য প্রয়োজন।"
                    : "Complete your basic patient details (age, blood group, area) for safe triage."}
                </p>
                <div className="pt-1">
                  <Button asChild size="sm" variant="outline">
                    <Link href="/patient/onboarding">
                      {isBn ? "প্রোফাইল সম্পন্ন করুন" : "Complete Profile"}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action CTA Buttons */}
      <div className="pt-2 space-y-2.5">
        {hasExistingSession && onResume ? (
          <div className="space-y-2">
            <Button
              onClick={onResume}
              disabled={!hasDoctor}
              size="lg"
              className="w-full min-h-[56px] text-base font-bold gap-2 rounded-2xl shadow-sm cursor-pointer"
            >
              <span>{isBn ? "অসমাপ্ত মূল্যায়ন চালিয়ে যান" : "Resume In-Progress Check"}</span>
              <ArrowRight className="size-5" />
            </Button>
            {onReset && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onReset}
                className="w-full text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>{isBn ? "নতুন করে আবার শুরু করুন" : "Discard and Start Over"}</span>
              </Button>
            )}
          </div>
        ) : (
          <Button
            onClick={onStart}
            disabled={!hasDoctor}
            size="lg"
            className="w-full min-h-[56px] text-base font-bold gap-2 rounded-2xl shadow-sm cursor-pointer"
          >
            <span>{isBn ? "লক্ষণ মূল্যায়ন শুরু করুন" : "Start Symptom Check"}</span>
            <ArrowRight className="size-5" />
          </Button>
        )}

        <p className="text-center text-xs text-muted-foreground pt-1">
          {isBn
            ? "🛡️ সিদ্ধান্ত সহায়ক মাত্র • কোনো চূড়ান্ত রোগ নির্ণয় নয় • ডাক্তারই চিকিৎসার সিদ্ধান্ত নেবেন"
            : "🛡️ Decision support only • Not a diagnosis • Your doctor provides clinical care"}
        </p>
      </div>
    </div>
  );
}
