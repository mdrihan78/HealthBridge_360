"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Clock, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw, Edit3 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import type { DoctorProfile } from "@/features/doctor/types";
import { getDoctorProfile } from "@/features/doctor/api/doctor-api";

export default function DoctorPendingPage() {
  const router = useRouter();
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [profile, setProfile] = React.useState<DoctorProfile | null>(null);

  // Fetch initial profile status
  React.useEffect(() => {
    let isMounted = true;

    async function checkStatus() {
      try {
        let userId = "mock-user-001";
        if (!isMockMode()) {
          const supabase = createClient();
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (session?.user) {
            userId = session.user.id;
          }
        }

        const currentProfile = await getDoctorProfile(userId);
        if (!isMounted) return;

        if (!currentProfile) {
          router.push("/doctor/onboarding");
          return;
        }

        if (currentProfile.status === "approved") {
          router.push("/doctor");
          return;
        }

        setProfile(currentProfile);
      } catch (err) {
        console.error("Status check failed:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    checkStatus();

    // Polling every 4 seconds so approval appears instantly
    const interval = setInterval(async () => {
      let userId = "mock-user-001";
      if (!isMockMode()) {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) userId = session.user.id;
      }
      const updated = await getDoctorProfile(userId);
      if (updated?.status === "approved") {
        router.push("/doctor");
      } else if (updated) {
        setProfile(updated);
      }
    }, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [router]);

  // Realtime subscription on doctor_profiles
  React.useEffect(() => {
    if (!profile || isMockMode()) return;

    try {
      const supabase = createClient();
      const channel = supabase
        .channel(`doctor-status-${profile.user_id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "doctor_profiles",
            filter: `user_id=eq.${profile.user_id}`,
          },
          (payload) => {
            const newStatus = payload.new?.status;
            if (newStatus === "approved") {
              router.push("/doctor");
            } else if (payload.new) {
              setProfile((prev) => prev ? { ...prev, ...payload.new } : null);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn("Realtime channel failed:", err);
    }
  }, [profile, router]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <RefreshCw className="size-8 text-teal-600 animate-spin" />
        <p className="text-sm font-medium text-ink-500">
          {isBn ? "তথ্য যাচাই করা হচ্ছে..." : "Checking verification status..."}
        </p>
      </div>
    );
  }

  const isRejected = profile?.status === "rejected";

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-8">
      {isRejected ? (
        // REJECTED STATE
        <div className="rounded-3xl border border-red-500/30 bg-card p-6 md:p-8 space-y-5 shadow-sm text-center">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-md mx-auto">
            <AlertCircle className="size-8" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-ink-900 dark:text-ink-50">
              {isBn ? "নিবন্ধন তথ্য পুনঃজমা প্রয়োজন" : "Registration Needs Resubmission"}
            </h1>
            <p className="text-xs md:text-sm text-ink-500">
              {isBn
                ? "অ্যাডমিনিস্ট্রেটর আপনার আবেদনে কিছু অসঙ্গতি বা অস্পষ্টতা লক্ষ্য করেছেন:"
                : "The administrator reviewed your application and noted the following requirement:"}
            </p>
          </div>

          {/* Rejection Reason Card */}
          <div className="rounded-2xl border border-red-500/25 bg-red-50/70 dark:bg-red-950/30 p-4 text-left space-y-1.5">
            <span className="text-2xs font-bold uppercase tracking-wider text-red-800 dark:text-red-300">
              {isBn ? "বাতিলের সুনির্দিষ্ট কারণ:" : "Rejection Reason from Admin:"}
            </span>
            <p className="text-sm text-red-950 dark:text-red-100 font-medium leading-relaxed">
              {profile.rejection_reason ||
                (isBn
                  ? "এনআইডি বা বিএমডিসি সনদের স্পষ্ট ছবি প্রয়োজন।"
                  : "Please upload a clearer copy of your BMDC certificate and NID.")}
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => router.push("/doctor/onboarding")}
              className="w-full sm:w-auto px-6 h-12 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md transition-all"
            >
              <Edit3 className="size-4" />
              <span>{isBn ? "তথ্য সংশোধন করে পুনরায় জমা দিন" : "Edit Profile and Resubmit"}</span>
            </button>
          </div>
        </div>
      ) : (
        // PENDING STATE
        <div className="rounded-3xl border border-teal-600/20 bg-card p-6 md:p-8 space-y-6 shadow-sm text-center">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md mx-auto">
            <Clock className="size-8" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-ink-900 dark:text-ink-50">
              {isBn ? "চিকিৎসক সনদ যাচাইকরণ চলমান" : "Credential Verification Pending"}
            </h1>
            <p className="text-xs md:text-sm text-ink-500 max-w-md mx-auto">
              {isBn
                ? "আপনার পেশাগত তথ্য এবং এনআইডি নথি জমা হয়েছে। বিএমডিসি রেকর্ড যাচাইয়ের কাজ চলছে।"
                : "Your professional details and NID documents have been received and are undergoing manual credential review."}
            </p>
          </div>

          {/* Stepper Flow */}
          <div className="border border-teal-600/15 rounded-2xl p-5 bg-teal-50/30 dark:bg-teal-950/20 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-teal-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-ink-900 dark:text-ink-100">
                  {isBn ? "১. প্রোফাইল ও এনআইডি জমা সম্পন্ন" : "1. Profile & NID Submitted"}
                </span>
                <p className="text-2xs text-ink-500">BMDC: {profile?.bmdc_number || "A-48291"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <RefreshCw className="size-5 text-amber-500 animate-spin shrink-0" />
              <div>
                <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  {isBn
                    ? "২. অ্যাডমিন কর্তৃক বিএমডিসি রেজিস্ট্রেশন যাচাই চলছে"
                    : "2. Administrative BMDC Verification in Progress"}
                </span>
                <p className="text-2xs text-ink-500">
                  {isBn ? "সাধারণত ২৪ ঘণ্টার মধ্যে যাচাই সম্পন্ন হয়" : "Usually verified within 24 hours"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 opacity-50">
              <div className="size-5 rounded-full border-2 border-ink-300 shrink-0" />
              <div>
                <span className="text-xs font-bold text-ink-700 dark:text-ink-300">
                  {isBn ? "৩. রোগী কিউ সক্রিয়করণ" : "3. Queue Activation & Clinical Practice"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-2xs text-ink-400">
            <ShieldCheck className="size-3.5 text-teal-600" />
            <span>
              {isBn
                ? "অনুমোদন হওয়া মাত্রই এই পাতাটি স্বয়ংক্রিয়ভাবে আপনার রোগী কিউতে নিয়ে যাবে।"
                : "This page polls in real time. Once approved, you will be redirected to your queue immediately."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
