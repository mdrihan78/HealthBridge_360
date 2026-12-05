import { isMockMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS_GEO } from "../data/districts-geo";
import {
  MOCK_HOTSPOT_RECORDS,
  MOCK_OUTBREAK_SIGNALS,
} from "../mocks/mock-hotspots";
import {
  AnomalyLevel,
  DistrictHotspotSummary,
  HotspotRecord,
  OutbreakSignal,
  OutbreakSignalStatus,
} from "../types";
import { ApproveSignalInput } from "../schemas";

function getAnomalyLevel(totalCases: number): AnomalyLevel {
  if (totalCases <= 0) return "none";
  if (totalCases < 10) return "low";
  if (totalCases < 25) return "moderate";
  if (totalCases < 50) return "elevated";
  return "high";
}

/**
 * Fetches district hotspot aggregations via get_hotspots RPC.
 * Enforces k-anonymity >= 3 at the SQL / DB layer.
 */
export async function fetchDistrictHotspots(
  weeks: number = 4,
  disease: string = "all"
): Promise<DistrictHotspotSummary[]> {
  const useMocks = isMockMode();

  let records: HotspotRecord[] = [];

  if (useMocks) {
    records = MOCK_HOTSPOT_RECORDS.filter((r) => {
      const matchDisease = disease === "all" || r.disease_slug === disease;
      return matchDisease;
    });
  } else {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("get_hotspots", {
        weeks,
        disease: disease === "all" ? null : disease,
      });

      if (error) {
        console.warn("get_hotspots RPC failed, falling back to mocks:", error);
        records = isMockMode() ? MOCK_HOTSPOT_RECORDS : [];
      } else if (data && Array.isArray(data)) {
        records = data.map((d: { area_code: string; disease_slug: string; week_start: string; case_count: number }) => ({
          area_code: d.area_code,
          disease_slug: d.disease_slug,
          week_start: d.week_start,
          case_count: Number(d.case_count),
        }));
      }
    } catch (err) {
      console.warn("Error calling get_hotspots:", err);
      records = isMockMode() ? MOCK_HOTSPOT_RECORDS : [];
    }
  }

  // Aggregate by district code
  const districtMap = new Map<string, { total: number; latest: number; trends: Map<string, number> }>();

  for (const r of records) {
    // If area_code is upazila or district, map to first 6 chars (district code e.g. BD3026)
    const dCode = r.area_code.slice(0, 6);
    if (!districtMap.has(dCode)) {
      districtMap.set(dCode, { total: 0, latest: 0, trends: new Map() });
    }
    const entry = districtMap.get(dCode)!;
    entry.total += r.case_count;
    const prevWeekCount = entry.trends.get(r.week_start) || 0;
    entry.trends.set(r.week_start, prevWeekCount + r.case_count);
  }

  // Build summaries for all 64 districts
  const summaries: DistrictHotspotSummary[] = BANGLADESH_DISTRICTS_GEO.map((geo) => {
    const data = districtMap.get(geo.code);
    const total = data ? data.total : 0;

    const trendPoints = data
      ? Array.from(data.trends.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([week_start, count]) => ({
            week_start,
            count,
            label: week_start.slice(5),
          }))
      : [];

    const latest = trendPoints.length > 0 ? trendPoints[trendPoints.length - 1].count : 0;

    return {
      district_code: geo.code,
      name_en: geo.name_en,
      name_bn: geo.name_bn,
      total_cases: total,
      latest_week_cases: latest,
      trend: trendPoints,
      anomaly_level: getAnomalyLevel(total),
    };
  });

  return summaries;
}

/**
 * Fetches outbreak signals for Admin surveillance review.
 */
export async function fetchOutbreakSignals(
  statusFilter?: OutbreakSignalStatus
): Promise<OutbreakSignal[]> {
  const useMocks = isMockMode();

  if (useMocks) {
    if (!statusFilter) return MOCK_OUTBREAK_SIGNALS;
    return MOCK_OUTBREAK_SIGNALS.filter((s) => s.status === statusFilter);
  }

  try {
    const endpoint = statusFilter
      ? `/v1/admin/outbreaks/signals?status=${statusFilter}`
      : "/v1/admin/outbreaks/signals";
    const data = await apiFetch<OutbreakSignal[]>(endpoint);
    return data;
  } catch (err) {
    console.warn("API fetch signals failed, falling back to mocks:", err);
    if (isMockMode()) {
      if (!statusFilter) return MOCK_OUTBREAK_SIGNALS;
      return MOCK_OUTBREAK_SIGNALS.filter((s) => s.status === statusFilter);
    }
    return [];
  }
}

/**
 * Approves an outbreak signal and creates an alert draft.
 */
export async function approveSignal(
  signalId: string,
  payload: ApproveSignalInput
): Promise<{ status: string; alert_id?: string }> {
  if (isMockMode()) {
    const sig = MOCK_OUTBREAK_SIGNALS.find((s) => s.id === signalId);
    if (sig) sig.status = "approved";
    return { status: "approved", alert_id: `alert-${signalId}` };
  }

  return apiFetch<{ status: string; alert_id?: string }>(
    `/v1/admin/outbreaks/signals/${signalId}/approve`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

/**
 * Rejects an outbreak signal with reason.
 */
export async function rejectSignal(
  signalId: string,
  reason: string
): Promise<{ status: string }> {
  if (isMockMode()) {
    const sig = MOCK_OUTBREAK_SIGNALS.find((s) => s.id === signalId);
    if (sig) sig.status = "rejected";
    return { status: "rejected" };
  }

  return apiFetch<{ status: string }>(
    `/v1/admin/outbreaks/signals/${signalId}/reject`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    }
  );
}

/**
 * Dispatches the approved community alert (in-app + emails).
 */
export async function sendOutbreakAlert(
  alertOrSignalId: string
): Promise<{ status: string; recipient_count: number; sent_at: string; message: string }> {
  if (isMockMode()) {
    const sig = MOCK_OUTBREAK_SIGNALS.find((s) => s.id === alertOrSignalId);
    if (sig) sig.status = "sent";
    return {
      status: "sent",
      recipient_count: 48,
      sent_at: new Date().toISOString(),
      message: "Mock dispatch: 48 community members notified.",
    };
  }

  return apiFetch<{
    status: string;
    recipient_count: number;
    sent_at: string;
    message: string;
  }>(`/v1/admin/alerts/${alertOrSignalId}/send`, {
    method: "POST",
  });
}
