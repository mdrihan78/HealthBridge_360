"use client";

import * as React from "react";
import { WifiOff, RefreshCw, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OfflineFallbackPage() {
  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background text-foreground">
      <Card className="w-full max-w-md rounded-3xl border-border bg-card p-4 sm:p-6 text-center shadow-xl">
        <CardContent className="space-y-5 p-0">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <WifiOff className="size-7" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <HeartPulse className="size-3.5" />
              <span>HealthBridge 360</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              You are currently offline / আপনি অফলাইনে আছেন
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              HealthBridge 360 requires an active internet connection to securely communicate with physicians and check symptoms.
              অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন।
            </p>
          </div>

          <Button onClick={handleReload} className="w-full h-11 text-base font-semibold gap-2">
            <RefreshCw className="size-4" />
            <span>Try Reconnecting / আবার চেষ্টা করুন</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
