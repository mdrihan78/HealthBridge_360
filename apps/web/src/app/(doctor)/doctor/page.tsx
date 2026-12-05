"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Inbox, Lightbulb, Users, AlertOctagon } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import type { CaseItem, UrgencyLevel, CaseStatus, DoctorProfile } from "@/features/doctor/types";
import { getDoctorProfile, getDoctorCases } from "@/features/doctor/api/doctor-api";
import { QueueCard } from "@/features/doctor/components/queue-card";
import { QueueFilters } from "@/features/doctor/components/queue-filters";
import { playEmergencyAlertSound } from "@/features/doctor/components/audio-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { formatBanglaDigits } from "@/lib/i18n";

export default function DoctorQueuePage() {
  const router = useRouter();
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [profile, setProfile] = React.useState<DoctorProfile | null>(null);
  const [cases, setCases] = React.useState<CaseItem[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedUrgency, setSelectedUrgency] = React.useState<UrgencyLevel | "all">("all");
  const [selectedStatus, setSelectedStatus] = React.useState<CaseStatus | "all">("all");
  const [soundEnabled, setSoundEnabled] = React.useState(true);

  // Track previous red case count to trigger notification on new red arrivals
  const prevRedCasesCountRef = React.useRef(0);

  const handleRefreshQueue = React.useCallback(async () => {
    if (!profile) return;
    try {
      const caseList = await getDoctorCases(profile.user_id);
      setCases(caseList);
      toast.success(isBn ? "কিউ রিফ্রেশ করা হয়েছে" : "Queue refreshed");
    } catch (err) {
      console.error("Queue refresh error:", err);
    }
  }, [profile, isBn]);

  // Initial load: Profile check and Cases fetch
  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setIsLoading(true);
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

        const docProfile = await getDoctorProfile(userId);
        if (!isMounted) return;

        // Redirect check: if doctor has no profile or is pending/rejected
        if (!docProfile) {
          router.push("/doctor/onboarding");
          return;
        }

        if (docProfile.status === "pending" || docProfile.status === "rejected") {
          router.push("/doctor/pending");
          return;
        }

        setProfile(docProfile);

        // Fetch clinical queue
        const caseList = await getDoctorCases(userId);
        if (!isMounted) return;

        setCases(caseList);

        // Check red cases count
        const redCount = caseList.filter((c) => c.urgency === "red" && c.status !== "completed").length;
        prevRedCasesCountRef.current = redCount;
      } catch (err) {
        console.error("Queue load error:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Realtime subscription or periodic sync for new cases
  React.useEffect(() => {
    if (!profile) return;

    if (!isMockMode()) {
      try {
        const supabase = createClient();
        const channel = supabase
          .channel(`cases-queue-${profile.user_id}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "cases",
              filter: `doctor_id=eq.${profile.user_id}`,
            },
            async () => {
              const updated = await getDoctorCases(profile.user_id);
              setCases(updated);

              // Check if red cases arrived
              const currentRed = updated.filter((c) => c.urgency === "red" && c.status !== "completed").length;
              if (currentRed > prevRedCasesCountRef.current) {
                if (soundEnabled) {
                  playEmergencyAlertSound();
                }
                toast.error(
                  isBn
                    ? "জরুরি সতর্কবার্তা! কিউতে নতুন রেড-লেভেল জরুরি রোগী যুক্ত হয়েছে।"
                    : "Emergency Alert! A new high-urgency red patient case has arrived in your queue.",
                  { duration: 8000 }
                );
              }
              prevRedCasesCountRef.current = currentRed;
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      } catch (err) {
        console.warn("Realtime setup failed:", err);
      }
    }
  }, [profile, soundEnabled, isBn]);

  // Filtered and Search-matched cases
  const filteredCases = React.useMemo(() => {
    return cases.filter((item) => {
      // Urgency filter
      if (selectedUrgency !== "all" && item.urgency !== selectedUrgency) {
        return false;
      }

      // Status filter
      if (selectedStatus !== "all" && item.status !== selectedStatus) {
        return false;
      }

      // Search query (matches patient name, first name, or any symptom tag)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch =
          item.patient?.full_name?.toLowerCase().includes(q) ||
          item.patient?.first_name?.toLowerCase().includes(q);
        const symptomMatch = item.symptoms.some((s) => s.toLowerCase().includes(q));
        if (!nameMatch && !symptomMatch) {
          return false;
        }
      }

      return true;
    });
  }, [cases, selectedUrgency, selectedStatus, searchQuery]);

  // Count metrics for header stats
  const activeCount = cases.filter((c) => c.status !== "completed").length;
  const redCount = cases.filter((c) => c.urgency === "red" && c.status !== "completed").length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink-900 dark:text-ink-50">
            {isBn ? "রোগীর ক্লিনিক্যাল কিউ" : "Clinical Patient Queue"}
          </h1>
          <p className="text-xs md:text-sm text-ink-500 dark:text-ink-400 mt-1">
            {isBn
              ? "অগ্রাধিকার ভিত্তিক জরুরি রোগী তালিকা ও লক্ষণ বিশ্লেষণ।"
              : "Triage-prioritized list of allocated patients waiting for clinical review."}
          </p>
        </div>

        {/* Live Counters */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-600/20 bg-card text-xs font-semibold shadow-2xs">
            <Users className="size-4 text-teal-600" />
            <span>
              {isBn
                ? `${formatBanglaDigits(activeCount)} জন সক্রিয় রোগী`
                : `${activeCount} Active Patients`}
            </span>
          </div>

          {redCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-700 dark:text-red-300 shadow-2xs animate-pulse">
              <AlertOctagon className="size-4 text-red-600" />
              <span>
                {isBn
                  ? `${formatBanglaDigits(redCount)}টি জরুরি কেস!`
                  : `${redCount} Emergency Cases!`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Filters & Search */}
      <QueueFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedUrgency={selectedUrgency}
        onUrgencyChange={setSelectedUrgency}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        locale={locale}
      />

      {/* Queue List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-ink-100/60 dark:bg-ink-800/40 animate-pulse" />
          ))}
        </div>
      ) : filteredCases.length > 0 ? (
        <PullToRefresh onRefresh={handleRefreshQueue} className="space-y-3">
          {filteredCases.map((item) => (
            <QueueCard key={item.id} item={item} locale={locale} />
          ))}
        </PullToRefresh>
      ) : (
        <EmptyState
          icon={Inbox}
          title={isBn ? "কিউ বর্তমানে খালি আছে" : "Queue is Clear"}
          description={
            isBn
              ? "চমৎকার! আপনার কিউতে এই মুহূর্তে পর্যালোচনার অপেক্ষায় কোনো রোগী নেই।"
              : "Great job! There are currently no pending patient cases matching your filters."
          }
        />
      )}

      {/* Encouraging Clinical Tip Card */}
      <div className="rounded-2xl border border-teal-600/20 bg-teal-50/40 dark:bg-teal-950/20 p-4 md:p-5 flex items-start gap-3.5 shadow-2xs">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
          <Lightbulb className="size-5" />
        </div>
        <div className="space-y-1 text-xs text-ink-700 dark:text-ink-300">
          <h4 className="font-bold text-sm text-teal-900 dark:text-teal-200">
            {isBn ? "ক্লিনিক্যাল কিউ নীতি ও নির্দেশিকা" : "Clinical Queue Triage Priority"}
          </h4>
          <p className="leading-relaxed">
            {isBn
              ? "রোগীদের প্রথমে লাল (জরুরি), এরপর হলুদ এবং শেষে সবুজ ক্রমানুসারে সাজানো হয়। একই জরুরিতার মধ্যে যিনি আগে এসেছেন তাকে পূর্বে অগ্রাধিকার দেওয়া হয়। লাল কেসের ক্ষেত্রে বিশেষ অ্যালার্ট স্বয়ংক্রিয়ভাবে বেজে উঠবে।"
              : "Cases are ordered Red → Yellow → Green, then oldest waiting time first. Urgent red cases trigger an in-app chime and pulse automatically. Remember: the system never diagnoses; you are the final clinical validator."}
          </p>
        </div>
      </div>
    </div>
  );
}
