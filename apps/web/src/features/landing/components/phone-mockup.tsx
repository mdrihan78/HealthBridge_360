"use client";

import * as React from "react";
import {
  Activity,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
  Wifi,
  BatteryMedium,
  Home,
  FileText,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PhoneMockupProps {
  isBn: boolean;
  question: string;
  yesOption: string;
  noOption: string;
  notSureOption: string;
}

export function PhoneMockup({
  isBn,
  question,
  yesOption,
  noOption,
  notSureOption,
}: PhoneMockupProps) {
  const [selectedOption, setSelectedOption] = React.useState<"yes" | "no" | "ns">("yes");

  return (
    <div className="relative mx-auto w-full max-w-[310px] sm:max-w-[360px] rounded-[44px] border-[8px] sm:border-[10px] border-ink-900 bg-card p-3 sm:p-3.5 shadow-2xl dark:border-ink-800 transition-transform duration-300 hover:scale-[1.01]">
      {/* Dynamic Island / Notch */}
      <div className="relative mx-auto mb-3 flex h-5 w-32 items-center justify-center rounded-full bg-ink-900 dark:bg-ink-950">
        <div className="size-2 rounded-full bg-ink-700 mr-2" />
        <div className="size-2.5 rounded-full bg-ink-800" />
      </div>

      {/* Realistic Phone Status Bar */}
      <div className="flex items-center justify-between px-3 text-[11px] font-semibold text-muted-foreground pb-2">
        <span>09:41</span>
        <div className="flex items-center gap-1.5">
          <div className="flex items-end gap-0.5 h-2.5">
            <span className="w-0.5 h-1 bg-current rounded-xs" />
            <span className="w-0.5 h-1.5 bg-current rounded-xs" />
            <span className="w-0.5 h-2 bg-current rounded-xs" />
            <span className="w-0.5 h-2.5 bg-current rounded-xs" />
          </div>
          <Wifi className="size-3" />
          <BatteryMedium className="size-3.5 text-primary" />
        </div>
      </div>

      {/* Phone In-App Header */}
      <div className="flex items-center justify-between pb-2.5 px-1 border-b border-border/80 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-primary">
          <HeartPulse className="size-4" />
          <span className="tracking-tight">HealthBridge Check</span>
        </div>
        <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
          {isBn ? "প্রশ্ন ১ / ৬" : "Question 1 of 6"}
        </span>
      </div>

      {/* Stepper Progress Bar */}
      <div className="h-1.5 w-full bg-muted rounded-full my-3 overflow-hidden">
        <div className="h-full bg-primary rounded-full w-1/4 transition-all duration-300" />
      </div>

      {/* Question Card Preview */}
      <div className="space-y-3.5 py-1">
        <div className="rounded-2xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200/60 dark:border-brand-800/40 p-4">
          <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Activity className="size-3" />
            <span>{isBn ? "লক্ষণ পরীক্ষা" : "Symptom Check"}</span>
          </div>
          <h3 className="text-base font-bold text-foreground mt-1.5 leading-snug">
            {question}
          </h3>
        </div>

        {/* Choice Buttons with Interactive Feel */}
        <div className="space-y-2">
          {/* Option Yes */}
          <button
            type="button"
            onClick={() => setSelectedOption("yes")}
            className={cn(
              "w-full flex items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-150 select-none",
              selectedOption === "yes"
                ? "border-2 border-primary bg-primary/10 text-foreground shadow-2xs"
                : "border-border bg-card text-foreground hover:border-primary/40"
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-md text-xs font-bold transition-colors",
                  selectedOption === "yes"
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                A
              </span>
              <span className="text-sm font-semibold">{yesOption}</span>
            </div>
            {selectedOption === "yes" && (
              <CheckCircle2 className="size-4 text-primary" />
            )}
          </button>

          {/* Option No */}
          <button
            type="button"
            onClick={() => setSelectedOption("no")}
            className={cn(
              "w-full flex items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-150 select-none",
              selectedOption === "no"
                ? "border-2 border-primary bg-primary/10 text-foreground shadow-2xs"
                : "border-border bg-card text-foreground hover:border-primary/40"
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-md text-xs font-bold transition-colors",
                  selectedOption === "no"
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                B
              </span>
              <span className="text-sm font-medium">{noOption}</span>
            </div>
            {selectedOption === "no" && (
              <CheckCircle2 className="size-4 text-primary" />
            )}
          </button>

          {/* Option Not Sure */}
          <button
            type="button"
            onClick={() => setSelectedOption("ns")}
            className={cn(
              "w-full flex items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-150 select-none",
              selectedOption === "ns"
                ? "border-2 border-primary bg-primary/10 text-foreground shadow-2xs"
                : "border-border/70 bg-card text-muted-foreground hover:border-primary/40"
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-md text-xs font-bold transition-colors",
                  selectedOption === "ns"
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                C
              </span>
              <span className="text-sm font-medium">{notSureOption}</span>
            </div>
            {selectedOption === "ns" && (
              <CheckCircle2 className="size-4 text-primary" />
            )}
          </button>
        </div>

        {/* Safety Note inside Phone */}
        <div className="rounded-xl bg-muted/60 p-2.5 flex items-center gap-2 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary shrink-0" />
          <span className="leading-tight">
            {isBn
              ? "সিদ্ধান্ত সহায়তার জন্য। এটি কোনো রোগ নির্ণয় নয়।"
              : "Decision support only. Not a diagnosis."}
          </span>
        </div>
      </div>

      {/* Mini Bottom Tab Bar inside Phone */}
      <div className="mt-4 pt-2.5 border-t border-border/70 flex items-center justify-around text-muted-foreground text-[10px]">
        <div className="flex flex-col items-center gap-0.5">
          <Home className="size-4" />
          <span>{isBn ? "হোম" : "Home"}</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 text-primary font-bold">
          <Activity className="size-4 stroke-[2.2]" />
          <span>{isBn ? "লক্ষণ" : "Check"}</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <FileText className="size-4" />
          <span>{isBn ? "রেকর্ড" : "Record"}</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <UserCheck className="size-4" />
          <span>{isBn ? "ডাক্তার" : "Doctor"}</span>
        </div>
      </div>

      {/* Home Indicator Bar */}
      <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-ink-900/40 dark:bg-ink-700" />
    </div>
  );
}
