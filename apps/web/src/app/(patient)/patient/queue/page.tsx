"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
  Clock,
  Users,
  Stethoscope,
  ChevronLeft,
  RefreshCw,
  CheckCircle2,
  Activity,
  MapPin,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TriageBadge } from "@/components/ui/triage-badge";
import { formatBanglaDigits } from "@/lib/i18n";
import { getPatientActiveQueueToken, getDoctorQueueSummary } from "@/features/queue/api/queue-api";
import type { QueueToken, DoctorQueueSummary } from "@/features/queue/types";
import { toast } from "sonner";

export default function PatientQueuePage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState(true);
  const [token, setToken] = React.useState<QueueToken | null>(null);
  const [queueSummary, setQueueSummary] = React.useState<DoctorQueueSummary | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const activeToken = await getPatientActiveQueueToken("mock-user-001");
        if (!isMounted) return;
        setToken(activeToken);

        if (activeToken) {
          const summary = await getDoctorQueueSummary(activeToken.doctor_id);
          if (!isMounted) return;
          setQueueSummary(summary);
        }
      } catch (err) {
        console.error("Queue load error:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    void loadData();
    const interval = setInterval(() => {
      void loadData();
    }, 20000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const activeToken = await getPatientActiveQueueToken("mock-user-001");
      setToken(activeToken);
      if (activeToken) {
        const summary = await getDoctorQueueSummary(activeToken.doctor_id);
        setQueueSummary(summary);
      }
      toast.success(isBn ? "সিরিয়াল তথ্য আপডেট করা হয়েছে" : "Queue status refreshed");
    } catch (err) {
      console.error("Manual refresh error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="size-8 text-teal-600 animate-spin" />
        <p className="text-sm font-medium text-muted-foreground">
          {isBn ? "লাইভ কিউ তথ্য লোড হচ্ছে..." : "Loading live queue..."}
        </p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-4">
        <div className="flex size-14 mx-auto items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Users className="size-7" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          {isBn ? "কোনো সক্রিয় সিরিয়াল নেই" : "No Active Queue Token"}
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {isBn
            ? "আপনার বর্তমানে কোনো ডাক্তারের চেম্বারে সিরিয়াল সক্রিয় নেই। নতুন লক্ষণ মূল্যায়ন করে এখনই সিরিয়াল গ্রহণ করতে পারেন।"
            : "You do not have an active consultation queue token. Start a symptom assessment to book your spot."}
        </p>
        <Button asChild className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white">
          <Link href="/patient/check">
            {isBn ? "লক্ষণ পরীক্ষা শুরু করুন" : "Start Symptom Assessment"}
          </Link>
        </Button>
      </div>
    );
  }

  const isCurrentTurn = token.status === "in_consultation";
  const isNext = token.patients_ahead === 0 && !isCurrentTurn;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
          <Link href="/patient">
            <ChevronLeft className="size-4" />
            <span>{isBn ? "ড্যাশবোর্ডে ফিরে যান" : "Back to Dashboard"}</span>
          </Link>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="rounded-xl border-teal-600/20 text-xs font-semibold gap-1.5 text-teal-700 dark:text-teal-400"
        >
          <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
        </Button>
      </div>

      {/* Main Big Live Status Card */}
      <Card className="overflow-hidden rounded-3xl border-2 border-teal-600/30 bg-gradient-to-br from-teal-500/10 via-card to-card shadow-lg">
        <div className="border-b border-teal-600/15 bg-teal-600/10 px-6 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="relative flex size-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75"></span>
              <span className="relative inline-flex size-3 rounded-full bg-teal-600"></span>
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-900 dark:text-teal-200">
              {isBn ? "স্মার্ট লাইভ কিউ পজিশন" : "Smart Live Queue Status"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {isBn ? "ট্রায়াজ লেভেল:" : "Triage Level:"}
            </span>
            <TriageBadge level={token.urgency} locale={locale} size="sm" />
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="flex flex-col items-center justify-center rounded-2xl bg-teal-700 text-white p-4 shadow-md min-w-[100px]">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
                  {isBn ? "আপনার টোকেন" : "Your Token"}
                </span>
                <span className="text-3xl sm:text-4xl font-black font-mono mt-1">
                  {isBn ? formatBanglaDigits(token.token_number) : token.token_number}
                </span>
              </div>

              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-foreground">
                  {isCurrentTurn ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="size-6" />
                      {isBn ? "এখন চিকিৎসকের সাথে আপনার সিরিয়াল!" : "You are currently with the doctor!"}
                    </span>
                  ) : isNext ? (
                    <span className="text-amber-600 dark:text-amber-400">
                      {isBn ? "পরবর্তী রোগী আপনি! অনুগ্রহ করে প্রস্তুত থাকুন" : "You are next in line! Please be ready"}
                    </span>
                  ) : (
                    <>
                      {isBn
                        ? `আপনি ${formatBanglaDigits(token.position_in_queue)} নম্বর সিরিয়ালে আছেন`
                        : `You are ${token.position_in_queue}th in queue`}
                    </>
                  )}
                </h1>

                <p className="text-sm text-muted-foreground">
                  {isCurrentTurn
                    ? isBn
                      ? "পরামর্শ চলছে। সমস্ত প্রেসক্রিপশন ও নির্দেশনা ডিজিটালভাবে সংরক্ষিত হবে।"
                      : "Consultation in progress. Prescriptions will be saved digitally to your record."
                    : isBn
                    ? `আপনার সামনে আরও ${formatBanglaDigits(token.patients_ahead)} জন রোগী অপেক্ষমাণ আছেন।`
                    : `There are ${token.patients_ahead} patient(s) waiting ahead of you.`}
                </p>
              </div>
            </div>

            <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-4 text-teal-600" />
                {isBn ? "আনুমানিক অপেক্ষার সময়" : "Estimated Wait Time"}
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-teal-800 dark:text-teal-300 mt-1">
                {isCurrentTurn
                  ? isBn ? "চলমান" : "In Progress"
                  : isBn
                  ? `প্রায় ${formatBanglaDigits(token.estimated_wait_minutes)} মিনিট`
                  : `~${token.estimated_wait_minutes} mins`}
              </span>
            </div>
          </div>

          {/* Real-time waiting status row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                <Activity className="size-5" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  {isBn ? "বর্তমানে কক্ষে আছেন" : "Now Consulting"}
                </p>
                <p className="text-sm font-bold font-mono text-foreground">
                  {isBn ? `টোকেন #${formatBanglaDigits(token.current_serving_token)}` : `Token #${token.current_serving_token}`}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Calendar className="size-5" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  {isBn ? "চেম্বার শুরুর সময়" : "Chamber Timing"}
                </p>
                <p className="text-sm font-bold text-foreground">
                  {isBn
                    ? `${formatBanglaDigits("10:00")} AM - ${formatBanglaDigits("02:00")} PM`
                    : `${token.doctor_session_start} - ${token.doctor_session_end}`}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <Clock className="size-5" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  {isBn ? "গড় পরামর্শ সময়" : "Avg per Patient"}
                </p>
                <p className="text-sm font-bold text-foreground">
                  {isBn ? `${formatBanglaDigits(token.average_consultation_minutes)} মিনিট` : `${token.average_consultation_minutes} mins`}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visual Queue Order Strip */}
      {queueSummary && queueSummary.tokens.length > 0 && (
        <Card className="rounded-3xl border-border bg-card shadow-xs">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-teal-700" />
                <h3 className="text-sm font-bold text-foreground">
                  {isBn ? "আজকের কিউ ক্রমবিন্যাস" : "Today's Patient Queue Line"}
                </h3>
              </div>
              <span className="text-xs text-muted-foreground">
                {isBn
                  ? `মোট অপেক্ষমাণ: ${formatBanglaDigits(queueSummary.total_waiting)} জন`
                  : `Total waiting: ${queueSummary.total_waiting}`}
              </span>
            </div>

            <div className="space-y-2.5">
              {queueSummary.tokens.map((item, idx) => {
                const isUser = item.id === token.id;
                const isServing = item.status === "in_consultation";
                const isDone = item.status === "completed";

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-2xl transition-all border ${
                      isUser
                        ? "border-teal-600 bg-teal-500/10 shadow-xs font-semibold"
                        : isServing
                        ? "border-emerald-600/40 bg-emerald-500/5"
                        : "border-border/60 bg-muted/20"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`size-8 rounded-xl flex items-center justify-center text-xs font-bold font-mono ${
                          isUser
                            ? "bg-teal-700 text-white"
                            : isServing
                            ? "bg-emerald-600 text-white"
                            : isDone
                            ? "bg-muted text-muted-foreground line-through"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {isBn ? formatBanglaDigits(item.token_number) : item.token_number}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground">
                            {isUser ? (isBn ? "আপনি (বর্তমান রোগী)" : "You (Active)") : (item.patient_name || `Patient #${idx + 1}`)}
                          </span>
                          {isUser && (
                            <Badge className="bg-teal-600 text-white text-[10px] py-0">
                              {isBn ? "আপনার স্থান" : "Your Spot"}
                            </Badge>
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {isServing
                            ? isBn ? "চিকিৎসকের সাথে পরামর্শ চলছে" : "Now with physician"
                            : isDone
                            ? isBn ? "পরামর্শ সম্পন্ন" : "Completed"
                            : isBn ? `আনুমানিক অপেক্ষা: ${formatBanglaDigits(item.estimated_wait_minutes)} মিনিট` : `Est. wait: ~${item.estimated_wait_minutes}m`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <TriageBadge level={item.urgency} locale={locale} size="sm" />
                      {isServing && (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="size-3.5" />
                          {isBn ? "চলমান" : "Active"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Doctor & Chamber Info Card */}
      <Card className="rounded-3xl border-border bg-card shadow-xs">
        <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              <Stethoscope className="size-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-foreground">{token.doctor_name}</h4>
              <p className="text-xs text-muted-foreground">{token.doctor_hospital}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <MapPin className="size-3 text-teal-600" />
                {token.chamber_address}
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground sm:text-right">
            <p className="font-semibold text-foreground">
              {isBn ? "ভিড় নিয়ন্ত্রণ ও সুবিধা" : "Crowd-Free Convenience"}
            </p>
            <p className="mt-0.5">
              {isBn
                ? "আপনার সিরিয়াল আসার পূর্বে এসএমএস ও নোটিফিকেশনের মাধ্যমে জানানো হবে।"
                : "You will be alerted when you are next in line."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
