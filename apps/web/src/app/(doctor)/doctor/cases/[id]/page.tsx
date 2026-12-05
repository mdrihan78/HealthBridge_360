"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import Link from "next/link";
import { ChevronLeft, RefreshCw, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { TriageBadge } from "@/components/ui/triage-badge";
import type {
  CaseItem,
  CaseBrief,
  WholeLifeRecord,
  DoctorProfile,
  VisitCompletionPayload,
} from "@/features/doctor/types";
import {
  getCaseById,
  getCaseBrief,
  getPatientWholeLifeRecord,
  getDoctorProfile,
  submitVisitDecision,
  logDoctorAccess,
} from "@/features/doctor/api/doctor-api";
import { EmergencyBanner } from "@/features/doctor/components/emergency-banner";
import { SymptomReviewPanel } from "@/features/doctor/components/symptom-review-panel";
import { GeminiBriefCard } from "@/features/doctor/components/gemini-brief-card";
import { DecisionOrdersPanel } from "@/features/doctor/components/decision-orders-panel";
import { DiseaseHistoryBoard } from "@/features/shared/components/disease-history-board";
import {
  getSharedDiseaseEpisodes,
  type DiseaseEpisode,
} from "@/features/shared/medical-bridge";
import { formatBanglaDigits } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";

export default function DoctorCaseReviewPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = (params?.id as string) || "case-red-001";
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [caseData, setCaseData] = React.useState<CaseItem | null>(null);
  const [brief, setBrief] = React.useState<CaseBrief | null>(null);
  const [record, setRecord] = React.useState<WholeLifeRecord | null>(null);
  const [doctor, setDoctor] = React.useState<DoctorProfile | null>(null);
  const [hasRecentAntibiotics, setHasRecentAntibiotics] = React.useState(false);
  const [episodes, setEpisodes] = React.useState<DiseaseEpisode[]>([]);

  // Submission state
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Load all required data for the case
  React.useEffect(() => {
    let isMounted = true;

    async function loadCaseData() {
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

        const [c, b, doc] = await Promise.all([
          getCaseById(caseId),
          getCaseBrief(caseId),
          getDoctorProfile(currentUserId),
        ]);

        if (!isMounted) return;

        if (!c) {
          toast.error(isBn ? "কেস পাওয়া যায়নি" : "Case not found");
          router.push("/doctor");
          return;
        }

        setCaseData(c);
        setBrief(b);
        setDoctor(doc);

        // Doctor makes diagnosis independently (AI does not suggest diseases)

        // Fetch patient whole life record
        if (c.patient_id) {
          const r = await getPatientWholeLifeRecord(c.patient_id);
          if (isMounted) {
            setRecord(r);
            setEpisodes(getSharedDiseaseEpisodes(c.patient_id));
            // Check past antibiotics in effect to keep render pure
            const now = Date.now();
            const hadRecent = Boolean(
              r?.prescriptions?.some((p) => {
                const elapsedDays = (now - new Date(p.created_at).getTime()) / (1000 * 60 * 60 * 24);
                return elapsedDays <= 30;
              })
            );
            setHasRecentAntibiotics(hadRecent);
          }

          // Log access audit
          await logDoctorAccess(c.patient_id, "open_case_review", "case", caseId);
        }
      } catch (err) {
        console.error("Failed to load case data:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCaseData();

    return () => {
      isMounted = false;
    };
  }, [caseId, router, isBn]);

  // Realtime subscription for brief updates
  React.useEffect(() => {
    if (isMockMode() || !caseId) return;

    try {
      const supabase = createClient();
      const channel = supabase
        .channel(`case-brief-${caseId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "case_briefs",
            filter: `case_id=eq.${caseId}`,
          },
          async () => {
            const updatedBrief = await getCaseBrief(caseId);
            setBrief(updatedBrief);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn("Brief realtime subscription failed:", err);
    }
  }, [caseId]);

  // Complete visit submission handler
  const handleCompleteVisit = async (payload: VisitCompletionPayload) => {
    setIsSubmitting(true);
    try {
      await submitVisitDecision(payload);

      toast.success(
        isBn
          ? "ভিজিট সফলভাবে সম্পন্ন হয়েছে! রোগীর প্রোফাইলে সামারি পাঠানো হয়েছে।"
          : "Visit completed successfully! Summary and prescriptions recorded."
      );

      // Re-fetch case to reflect completed status
      const updatedCase = await getCaseById(caseId);
      if (updatedCase) setCaseData(updatedCase);

      setTimeout(() => {
        router.push("/doctor");
      }, 1200);
    } catch (err) {
      console.error("Failed to complete visit:", err);
      toast.error(
        isBn ? "ভিজিট সম্পন্ন করতে ব্যর্থ হয়েছে।" : "Failed to complete visit."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !caseData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="size-8 text-teal-600 animate-spin" />
        <p className="text-sm font-medium text-ink-500">
          {isBn ? "ক্লিনিক্যাল কেস লোড হচ্ছে..." : "Loading clinical case..."}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Navigation & Case Identity Topbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-2xl border border-teal-600/15 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href="/doctor"
            className="flex size-9 items-center justify-center rounded-xl bg-ink-100 hover:bg-teal-50 dark:bg-ink-800 dark:hover:bg-teal-950/40 text-ink-600 hover:text-teal-700 transition-colors"
            title={isBn ? "কিউতে ফিরে যান" : "Back to Queue"}
          >
            <ChevronLeft className="size-5" />
          </Link>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg md:text-xl font-extrabold text-ink-900 dark:text-ink-50">
                {caseData.patient?.full_name || "Patient"}
              </h2>
              <TriageBadge level={caseData.urgency} locale={locale} size="sm" />
              {caseData.status === "completed" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="size-3" />
                  {isBn ? "সম্পন্ন" : "Completed"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-ink-500 dark:text-ink-400 mt-0.5">
              <span>
                {caseData.patient?.age
                  ? isBn
                    ? `${formatBanglaDigits(caseData.patient.age)} বছর`
                    : `${caseData.patient.age}y`
                  : "--"}
                ,{" "}
                {caseData.patient?.sex === "male"
                  ? isBn
                    ? "পুরুষ"
                    : "Male"
                  : caseData.patient?.sex === "female"
                  ? isBn
                    ? "মহিলা"
                    : "Female"
                  : "--"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="size-3" />
                {new Date(caseData.created_at).toLocaleTimeString(
                  locale === "bn" ? "bn-BD" : "en-US",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </span>
              {caseData.patient?.blood_group && (
                <>
                  <span>•</span>
                  <span className="font-bold text-teal-700 dark:text-teal-400">
                    {caseData.patient.blood_group}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-right text-xs text-ink-400 font-mono">
          Case #{caseData.id.slice(0, 12)}
        </div>
      </div>

      {/* 2. Emergency Banner (Visible if red or yellow) */}
      <EmergencyBanner
        urgency={caseData.urgency}
        redFlags={caseData.red_flags || []}
        locale={locale}
      />

      {/* 2-COLUMN DESKTOP / STACKED MOBILE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Scannable Symptoms, AI Brief, and Readable Full Disease History */}
        <div className="lg:col-span-7 space-y-6">
          {/* 3. Symptom List */}
          <SymptomReviewPanel
            symptoms={caseData.symptoms}
            absentSymptoms={caseData.absent_symptoms}
            notSureSymptoms={caseData.not_sure_symptoms}
            symptomContext={caseData.symptom_context}
            locale={locale}
          />

          {/* 4. Gemini Clinical Brief Card */}
          <GeminiBriefCard
            caseId={caseData.id}
            patientId={caseData.patient_id}
            brief={brief}
            locale={locale}
          />

          {/* 5. Readable Full Disease & Medical History (Direct Prescriptions + Clinic Reports) */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-900 dark:text-teal-300 px-1">
              {isBn
                ? "রোগীর পূর্ণ চিকিৎসা ও রোগ ইতিহাস"
                : "Full Readable Disease & Treatment History"}
            </h3>
            <DiseaseHistoryBoard
              episodes={episodes}
              bloodGroup={record?.patient?.blood_group || caseData.patient?.blood_group}
              allergies={record?.allergies || brief?.brief_json?.allergies || []}
              chronicConditions={record?.chronic_conditions || []}
              locale={locale}
              compact
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Decision & Orders Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-6">
          {/* 7 & 8. Decision & Orders Panel */}
          <DecisionOrdersPanel
            caseId={caseData.id}
            patient={record?.patient || null}
            doctor={doctor}
            patientAllergies={record?.allergies || brief?.brief_json?.allergies || []}
            pastAntibioticsWithin30Days={hasRecentAntibiotics}
            selectedDiseaseSlug={null}
            initialDecisionKind="confirmed"
            onCompleteVisit={handleCompleteVisit}
            isSubmitting={isSubmitting}
            locale={locale}
          />
        </div>
      </div>
    </div>
  );
}
