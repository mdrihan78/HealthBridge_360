"use server";

import { isMockMode } from "@/lib/env";

export interface RunScanActionResult {
  success: boolean;
  message: string;
  signalsCreated?: number;
}

export async function runOutbreakScanAction(): Promise<RunScanActionResult> {
  if (isMockMode()) {
    return {
      success: true,
      message: "Mock scan completed: 2 new signals detected.",
      signalsCreated: 2,
    };
  }

  const jobSecret = process.env.JOB_SECRET || "dev-job-secret";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  try {
    const res = await fetch(`${apiUrl}/internal/jobs/outbreak-scan`, {
      method: "POST",
      headers: {
        "X-Job-Secret": jobSecret,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const errMsg = errData?.error?.message || `Scan failed with status ${res.status}`;
      return { success: false, message: errMsg };
    }

    const data = await res.json();
    return {
      success: true,
      message: `Outbreak scan completed. ${data.signals_created || 0} anomaly signal(s) recorded.`,
      signalsCreated: data.signals_created,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error connecting to API";
    return { success: false, message: `Failed to invoke scan: ${msg}` };
  }
}
