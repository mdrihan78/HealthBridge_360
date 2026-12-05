"use client";

import * as React from "react";
import { ArrowLeft, X, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { localizeNumber } from "@/lib/i18n";

interface ProgressHeaderProps {
  progress: number;
  locale: "bn" | "en";
  canGoBack: boolean;
  isSafety?: boolean;
  onBack: () => void;
  onExit: () => void;
}

export function ProgressHeader({
  progress,
  locale,
  canGoBack,
  isSafety = false,
  onBack,
  onExit,
}: ProgressHeaderProps) {
  const isBn = locale === "bn";
  const [showExitConfirm, setShowExitConfirm] = React.useState(false);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {canGoBack ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="h-9 gap-1.5 px-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label={isBn ? "পূর্ববর্তী প্রশ্ন" : "Previous question"}
              >
                <ArrowLeft className="size-4" />
                <span className="text-xs font-medium sm:text-sm">
                  {isBn ? "পূর্ববর্তী" : "Back"}
                </span>
              </Button>
            ) : (
              <div className="w-16" />
            )}
          </div>

          <div
            className="flex flex-1 flex-col items-center gap-1 px-2"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                {isSafety && (
                  <ShieldAlert className="size-3.5 text-rose-500 inline-block animate-pulse" />
                )}
                {isSafety
                  ? isBn
                    ? "জরুরি লক্ষণ যাচাই"
                    : "Safety screening"
                  : isBn
                  ? "মূল্যায়নের অগ্রগতি"
                  : "Assessment progress"}
              </span>
              <span>{localizeNumber(Math.round(progress), locale)}%</span>
            </div>
            <Progress
              value={progress}
              className="h-2 w-full bg-muted overflow-hidden rounded-full"
            />
          </div>

          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowExitConfirm(true)}
              className="h-9 gap-1 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={isBn ? "বের হন" : "Exit"}
            >
              <X className="size-4" />
              <span className="hidden text-xs font-medium sm:inline">
                {isBn ? "বের হন" : "Exit"}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <Dialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isBn ? "মূল্যায়ন থেকে বের হতে চান?" : "Exit Assessment?"}
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm text-muted-foreground">
              {isBn
                ? "আপনার এ পর্যন্ত প্রদত্ত সমস্ত উত্তর এই ডিভাইসে সাময়িকভাবে সংরক্ষিত থাকবে। আপনি পরে ফিরে এসে এটি পুনরায় শুরু করতে পারবেন।"
                : "Your answers up to this point are saved on this device. You can safely resume this assessment anytime."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-col-reverse sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowExitConfirm(false)}
              className="cursor-pointer"
            >
              {isBn ? "মূল্যায়ন চালিয়ে যান" : "Continue Assessment"}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setShowExitConfirm(false);
                onExit();
              }}
              className="cursor-pointer"
            >
              {isBn ? "সংরক্ষণ করে বের হন" : "Exit and Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
