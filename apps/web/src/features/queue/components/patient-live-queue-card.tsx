"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  Stethoscope,
  ChevronRight,
  Activity,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TriageBadge } from "@/components/ui/triage-badge";
import type { QueueToken } from "../types";
import { formatBanglaDigits } from "@/lib/i18n";

export interface PatientLiveQueueCardProps {
  token: QueueToken;
  locale?: "bn" | "en";
  compact?: boolean;
}

export function PatientLiveQueueCard({
  token,
  locale = "bn",
  compact = false,
}: PatientLiveQueueCardProps) {
  const isBn = locale === "bn";

  const isCurrentTurn = token.status === "in_consultation";
  const isNext = token.patients_ahead === 0 && !isCurrentTurn;

  return (
    <Card className="relative overflow-hidden rounded-3xl border-2 border-teal-600/30 bg-gradient-to-br from-teal-500/10 via-card to-card shadow-md transition-all hover:border-teal-500/50">
      {/* Top Banner: Status pulse */}
      <div className="flex items-center justify-between border-b border-teal-600/15 bg-teal-600/10 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75"></span>
            <span className="relative inline-flex size-2.5 rounded-full bg-teal-600"></span>
          </span>
          <span className="text-xs font-bold tracking-wide text-teal-900 dark:text-teal-200 uppercase">
            {isBn ? "লাইভ সিরিয়াল ট্র্যাকার" : "Live Queue Tracker"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <TriageBadge level={token.urgency} locale={locale} size="sm" />
          <span className="hidden sm:inline-block text-[11px] font-medium text-muted-foreground">
            {isBn ? "ভিড়হীন চেম্বার সেবা" : "Smart crowdless waiting"}
          </span>
        </div>
      </div>

      <CardContent className="p-4 sm:p-6 space-y-4">
        {/* Main highlight row: Big Token + Queue Position */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-teal-700 text-white px-4 py-2.5 shadow-sm min-w-[84px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-200">
                {isBn ? "টোকেন" : "Token"}
              </span>
              <span className="text-2xl font-black font-mono">
                {isBn ? formatBanglaDigits(token.token_number) : token.token_number}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-lg sm:text-xl font-extrabold text-foreground">
                  {isCurrentTurn ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="size-5" />
                      {isBn ? "এখন আপনার সিরিয়াল!" : "It's Your Turn Now!"}
                    </span>
                  ) : isNext ? (
                    <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="size-5" />
                      {isBn ? "আপনি পরবর্তী রোগী! প্রস্তুত থাকুন" : "You are Next! Please be ready"}
                    </span>
                  ) : (
                    <>
                      {isBn
                        ? `আপনি ${formatBanglaDigits(token.position_in_queue)} নম্বর অবস্থানে আছেন`
                        : `You are ${token.position_in_queue}th in queue`}
                    </>
                  )}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {isCurrentTurn
                  ? isBn
                    ? "অনুগ্রহ করে ডাক্তারের পরামর্শ কক্ষে প্রবেশ করুন।"
                    : "Please step into the consultation room."
                  : isBn
                  ? `সামনে অপেক্ষমাণ: ${formatBanglaDigits(token.patients_ahead)} জন রোগী`
                  : `${token.patients_ahead} patient(s) waiting ahead of you`}
              </p>
            </div>
          </div>

          {/* Approx Wait Time Box */}
          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-border/50">
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <Clock className="size-3.5 text-teal-600" />
              {isBn ? "আনুমানিক অপেক্ষার সময়" : "Estimated wait"}
            </span>
            <span className="text-base sm:text-lg font-bold text-teal-700 dark:text-teal-400">
              {isCurrentTurn
                ? isBn ? "চলমান" : "In Progress"
                : isBn
                ? `প্রায় ${formatBanglaDigits(token.estimated_wait_minutes)} মিনিট`
                : `~${token.estimated_wait_minutes} mins`}
            </span>
          </div>
        </div>

        {/* Live Status Details Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-muted/50 p-3 text-xs">
          <div className="flex items-center gap-2">
            <Stethoscope className="size-4 text-teal-700 shrink-0" />
            <div className="truncate">
              <span className="text-muted-foreground">{isBn ? "চিকিৎসক: " : "Doctor: "}</span>
              <span className="font-semibold text-foreground">{token.doctor_name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="size-4 text-primary shrink-0" />
            <div>
              <span className="text-muted-foreground">{isBn ? "বর্তমানে কক্ষে আছেন: " : "Now Serving: "}</span>
              <span className="font-mono font-bold text-foreground">
                {isBn ? `টোকেন #${formatBanglaDigits(token.current_serving_token)}` : `Token #${token.current_serving_token}`}
              </span>
            </div>
          </div>
        </div>

        {/* Action Link to Full Tracker */}
        {!compact && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-muted-foreground">
              {isBn
                ? "💡 সিরিয়াল শেষ না হওয়া পর্যন্ত লাইনে দাঁড়িয়ে থাকার প্রয়োজন নেই।"
                : "💡 Live automated queue — no physical line waiting required."}
            </span>

            <Button asChild variant="outline" size="sm" className="rounded-xl border-teal-600/30 text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/40">
              <Link href="/patient/queue" className="flex items-center gap-1 text-xs font-semibold">
                <span>{isBn ? "লাইভ ট্র্যাকার দেখুন" : "View Full Queue"}</span>
                <ChevronRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
