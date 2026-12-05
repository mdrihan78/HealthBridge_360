"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
  HeartHandshake,
  FileText,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TriageBadge, type TriageLevel } from "@/components/ui/triage-badge";
import type { PatientCaseView } from "../types";
import { PatientLiveQueueCard } from "@/features/queue/components/patient-live-queue-card";
import type { QueueToken } from "@/features/queue/types";

interface ResultViewProps {
  caseRecord: PatientCaseView;
  locale: "bn" | "en";
}

export function ResultView({ caseRecord, locale }: ResultViewProps) {
  const isBn = locale === "bn";
  const urgency: TriageLevel = caseRecord.urgency || "green";
  const isRed = urgency === "red";
  const isYellow = urgency === "yellow";

  // Haptic feedback on Red (emergency) urgency result (guarded)
  React.useEffect(() => {
    if (isRed && typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([200, 100, 200, 100, 300]);
      } catch {
        // Guarded against unsupported browsers or permissions
      }
    }
  }, [isRed]);

  // Dynamic live queue token for the patient
  const queueToken: QueueToken = React.useMemo(() => {
    return {
      id: `token-${caseRecord.id}`,
      token_number: isRed ? "A-01" : isYellow ? "A-02" : "A-04",
      case_id: caseRecord.id,
      patient_id: caseRecord.patient_id,
      patient_name: "You",
      doctor_id: caseRecord.doctor_id || "mock-doc-001",
      doctor_name: caseRecord.doctor?.full_name || (isBn ? "ডা. রফিকুল ইসলাম" : "Dr. Rafiqul Islam"),
      doctor_hospital: caseRecord.doctor?.hospital || (isBn ? "ঢাকা মেডিকেল কলেজ হাসপাতাল" : "Dhaka Medical College Hospital"),
      chamber_address: isBn ? "গ্রিন রোড, ধানমন্ডি, ঢাকা" : "Green Road, Dhanmondi, Dhaka",
      urgency: caseRecord.urgency,
      status: "waiting",
      position_in_queue: isRed ? 1 : isYellow ? 2 : 4,
      patients_ahead: isRed ? 0 : isYellow ? 1 : 3,
      estimated_wait_minutes: isRed ? 5 : isYellow ? 15 : 30,
      current_serving_token: "A-01",
      doctor_session_start: "10:00 AM",
      doctor_session_end: "02:00 PM",
      average_consultation_minutes: 10,
      created_at: caseRecord.created_at || new Date().toISOString(),
    };
  }, [caseRecord, isBn, isRed, isYellow]);

  const staticGuidance = {
    red: {
      headline: isBn
        ? "অবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান"
        : "Go to the nearest emergency department now",
      description: isBn
        ? "আপনার লক্ষণগুলোর মধ্যে সম্ভাব্য বিপজ্জনক বা জরুরি লক্ষণ চিহ্নিত হয়েছে। অনলাইনে বার্তা বা অ্যাপয়েন্টমেন্টের অপেক্ষা না করে অবিলম্বে জরুরি চিকিৎসকের শরণাপন্ন হোন।"
        : "Critical signs have been flagged in your assessment. Immediate in-person hospital care is critical. Do not wait for a message or remote review.",
      actionLabel: isBn ? "জরুরি কল ৯৯৯" : "Emergency Call 999",
      nextSteps: [
        isBn
          ? "অবিলম্বে নিকটস্থ সরকারি বা বেসরকারি হাসপাতালের জরুরি বিভাগে যান।"
          : "Proceed directly to the nearest emergency hospital.",
        isBn
          ? "যাতায়াত বা অ্যাম্বুলেন্স সহায়তার প্রয়োজন হলে এখনই ৯৯৯-এ কল করুন।"
          : "Dial 999 immediately if emergency transport is required.",
        isBn
          ? "আপনার নির্বাচিত ডাক্তারকে সর্বোচ্চ জরুরি সতর্কবার্তা পাঠানো হয়েছে।"
          : "Your assigned doctor has been sent a priority emergency alert.",
      ],
    },
    yellow: {
      headline: isBn
        ? "আজকেই চিকিৎসকের পরামর্শ নিন"
        : "See a doctor today",
      description: isBn
        ? "আপনার শারীরিক সমস্যাটির বিস্তারিত নিরীক্ষা ও প্রয়োজনীয় চিকিৎসার জন্য আজকেই একজন চিকিৎসকের পরামর্শ নেওয়া প্রয়োজন।"
        : "Your condition requires clinical evaluation and in-person review today. Consult a doctor without unnecessary delay.",
      actionLabel: isBn ? "ডাক্তারের সাথে যোগাযোগ করুন" : "Consult Assigned Doctor",
      nextSteps: [
        isBn
          ? "আজকের মধ্যেই আপনার ডাক্তারের চেম্বার বা স্বাস্থ্যকেন্দ্রে যোগাযোগ করুন।"
          : "Contact your assigned physician or nearest clinic today.",
        isBn
          ? "লক্ষণ আরও তীব্র হলে (যেমন অতিরিক্ত শ্বাসকষ্ট বা অসহ্য ব্যথা) অবিলম্বে জরুরি বিভাগে যান।"
          : "If symptoms worsen rapidly, escalate to emergency care immediately.",
        isBn
          ? "পর্যাপ্ত বিশ্রাম নিন এবং নিরাপদ পানি ও পুষ্টিকর তরল পান করুন।"
          : "Rest adequately and keep yourself well hydrated.",
      ],
    },
    green: {
      headline: isBn
        ? "বিশ্রাম নিন এবং লক্ষণ পর্যবেক্ষণ করুন"
        : "Rest, hydrate, and monitor symptoms",
      description: isBn
        ? "আপনার বর্তমান লক্ষণগুলো মৃদু মাত্রার। বিশ্রাম নিন, তবে লক্ষণ বৃদ্ধি পেলে বা উন্নতি না হলে ডাক্তারের পরামর্শ নিন।"
        : "Your reported symptoms indicate a mild condition. Follow basic self-care, and consult a doctor if condition persists or worsens.",
      actionLabel: isBn ? "স্বাস্থ্য রেকর্ড দেখুন" : "View Health Record",
      nextSteps: [
        isBn
          ? "পর্যাপ্ত বিশ্রাম নিন, সুষম খাবার ও নিরাপদ পানি গ্রহণ করুন।"
          : "Get ample rest, stay hydrated, and maintain good nutrition.",
        isBn
          ? "আপনার উত্তরের অনুলিপি আপনার নির্বাচিত ডাক্তারের রেকর্ডে জমা রয়েছে।"
          : "Your doctor has received your responses in your lifelong record.",
        isBn
          ? "যদি লক্ষণ বৃদ্ধি পায়, নতুন কোনো সমস্যা দেখা দেয় বা ৩ দিনের বেশি স্থায়ী হয়, তবে ডাক্তার দেখান।"
          : "Consult your doctor if symptoms persist past 3 days or worsen.",
      ],
    },
  }[urgency];

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6">
      {/* Disclaimer Banner Required by Contract */}
      <div className="rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground flex items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary shrink-0" />
          <span className="font-medium text-foreground">
            {isBn
              ? "সিদ্ধান্ত সহায়ক মাত্র • কোনো চূড়ান্ত রোগ নির্ণয় নয়"
              : "Decision support only • Not a diagnosis"}
          </span>
        </div>
        <span className="text-2xs text-muted-foreground hidden sm:inline">
          {isBn ? "ডাক্তারই চূড়ান্ত সিদ্ধান্ত দেবেন" : "Doctor is final validator"}
        </span>
      </div>

      {/* Main Triage Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        role="region"
        aria-live={isRed ? "assertive" : "polite"}
        aria-label={isBn ? "জরুরি ফলাফলের বিবরণ" : "Assessment urgency result"}
      >
        <Card
          className={
            isRed
              ? "rounded-3xl border-3 border-rose-600 bg-rose-50/90 shadow-md dark:bg-rose-950/50 dark:border-rose-700"
              : isYellow
              ? "rounded-3xl border-2 border-amber-400 bg-amber-50/70 shadow-sm dark:bg-amber-950/40 dark:border-amber-800"
              : "rounded-3xl border-2 border-teal-300 bg-teal-50/60 shadow-sm dark:bg-teal-950/30 dark:border-teal-800"
          }
        >
          <CardContent className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <TriageBadge level={urgency} locale={locale} size="lg" />
              <span className="text-xs font-mono font-medium text-muted-foreground">
                ID: {caseRecord.id.slice(0, 8)}...
              </span>
            </div>

            <div className="space-y-2">
              <h1
                className={
                  isRed
                    ? "text-2xl sm:text-3xl font-black text-rose-950 dark:text-rose-100 leading-tight"
                    : isYellow
                    ? "text-2xl sm:text-3xl font-extrabold text-amber-950 dark:text-amber-100 leading-tight"
                    : "text-2xl sm:text-3xl font-bold text-teal-950 dark:text-teal-100 leading-tight"
                }
              >
                {staticGuidance.headline}
              </h1>
              <p
                className={
                  isRed
                    ? "text-sm sm:text-base text-rose-900/90 dark:text-rose-200/90 leading-relaxed font-medium"
                    : "text-sm sm:text-base text-muted-foreground leading-relaxed"
                }
              >
                {staticGuidance.description}
              </p>
            </div>

            {/* Emergency CTA button if Red */}
            {isRed && (
              <div className="pt-2">
                <Button
                  asChild
                  size="lg"
                  className="w-full min-h-[58px] bg-rose-600 hover:bg-rose-700 text-white text-lg font-bold gap-2.5 rounded-2xl shadow-lg cursor-pointer animate-pulse"
                >
                  <a href="tel:999">
                    <PhoneCall className="size-6" />
                    <span>{isBn ? "অবিলম্বে ৯৯৯-এ কল করুন" : "Call Emergency 999 Now"}</span>
                  </a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Live Queue Token Card */}
      <PatientLiveQueueCard token={queueToken} locale={locale} />

      {/* Doctor Notification Receipt Notice */}
      <Card className="rounded-2xl border-border bg-card shadow-2xs">
        <CardContent className="p-4 sm:p-5 flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Stethoscope className="size-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm">
            <h4 className="font-bold text-foreground">
              {isBn
                ? "আপনার ডাক্তার আপনার উত্তরের অনুলিপি পেয়েছেন"
                : "Your doctor has received your answers"}
            </h4>
            <p className="text-muted-foreground">
              {caseRecord.doctor?.full_name ? (
                isBn ? (
                  <>
                    আপনার লক্ষণসমূহ ডা.{" "}
                    <span className="font-semibold text-foreground">
                      {caseRecord.doctor.full_name}
                    </span>
                    -এর নিকট ক্লিনিক্যাল পর্যালোচনার জন্য পাঠানো হয়েছে।
                  </>
                ) : (
                  <>
                    Your symptoms were forwarded to Dr.{" "}
                    <span className="font-semibold text-foreground">
                      {caseRecord.doctor.full_name}
                    </span>{" "}
                    for clinical review.
                  </>
                )
              ) : isBn ? (
                "আপনার লক্ষণসমূহ আপনার দায়িত্বপ্রাপ্ত চিকিৎসকের নিকট সফলভাবে পাঠানো হয়েছে।"
              ) : (
                "Your symptoms have been forwarded to your assigned physician."
              )}
            </p>
            {isRed && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5">
                {isBn
                  ? "⚠️ জরুরি ট্রায়াজের কারণে ডাক্তারকে তাৎক্ষণিক সতর্কবার্তা পাঠানো হয়েছে।"
                  : "⚠️ Your doctor was notified with highest emergency priority."}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recommended Next Steps */}
      <Card className="rounded-2xl border-border bg-card shadow-2xs">
        <CardContent className="p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2 border-b pb-2">
            <HeartHandshake className="size-4 text-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              {isBn ? "প্রস্তাবিত পরবর্তী পদক্ষেপসমূহ" : "Recommended Next Steps"}
            </h3>
          </div>

          <ul className="space-y-2.5">
            {staticGuidance.nextSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground">
                <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Button
          asChild
          size="lg"
          variant="outline"
          className="flex-1 min-h-[50px] gap-2 rounded-xl text-sm font-semibold cursor-pointer"
        >
          <Link href="/patient">
            <Home className="size-4" />
            <span>{isBn ? "ড্যাশবোর্ডে ফিরে যান" : "Return to Dashboard"}</span>
          </Link>
        </Button>

        <Button
          asChild
          size="lg"
          className="flex-1 min-h-[50px] gap-2 rounded-xl text-sm font-bold shadow-xs cursor-pointer"
        >
          <Link href={`/patient/record/visits/${caseRecord.id}`}>
            <FileText className="size-4" />
            <span>{isBn ? "স্বাস্থ্য রেকর্ডে কেসটি দেখুন" : "View Case in Health Record"}</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
