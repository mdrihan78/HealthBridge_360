"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
  FlaskConical,
  Send,
  CheckCircle2,
  Clock,
  UserCheck,
  FileCheck2,
  ArrowRight,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  fetchClinicPatients,
  fetchClinicPendingOrders,
  fetchClinicSentReports,
  sendClinicReportToPatient,
} from "@/features/clinic/api/clinic-api";
import type { ClinicPendingOrder, ClinicTestResult } from "@/features/shared/medical-bridge";

const QUICK_LAB_TEMPLATES = [
  {
    name: "Complete Blood Count (CBC)",
    kind: "lab_report" as const,
    sampleValue: "Hb: 13.2 g/dL, WBC: 7,400/mm³, Platelets: 245,000/µL",
    ref: "Hb 12-16 g/dL | WBC 4k-11k",
    status: "normal" as const,
  },
  {
    name: "Dengue NS1 Antigen + Platelets",
    kind: "lab_report" as const,
    sampleValue: "NS1 Antigen: Positive (+) | Platelets: 115,000/µL",
    ref: "NS1 Negative | Platelets 150k-450k",
    status: "urgent" as const,
  },
  {
    name: "HbA1c & Fasting Glucose",
    kind: "lab_report" as const,
    sampleValue: "HbA1c: 6.1% | Fasting Glucose: 108 mg/dL",
    ref: "HbA1c < 5.7% | FBS < 100 mg/dL",
    status: "abnormal" as const,
  },
  {
    name: "Chest X-Ray PA View",
    kind: "imaging" as const,
    sampleValue: "Clear lung fields, normal heart size, no consolidation",
    ref: "Normal chest radiograph",
    status: "normal" as const,
  },
];

export default function ClinicPortalPage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [patients, setPatients] = React.useState<
    Array<{ id: string; name: string; health_id: string }>
  >([]);
  const [pendingOrders, setPendingOrders] = React.useState<ClinicPendingOrder[]>([]);
  const [recentReports, setRecentReports] = React.useState<ClinicTestResult[]>([]);
  const [isSending, setIsSending] = React.useState(false);

  // Composer State (Minimal steps)
  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(null);
  const [selectedCaseId, setSelectedCaseId] = React.useState<string | null>(null);
  const [patientId, setPatientId] = React.useState<string>("mock-user-001");
  const [testName, setTestName] = React.useState<string>("");
  const [kind, setKind] = React.useState<"lab_report" | "imaging" | "other">("lab_report");
  const [resultValue, setResultValue] = React.useState<string>("");
  const [referenceRange, setReferenceRange] = React.useState<string>("");
  const [resultStatus, setResultStatus] = React.useState<"normal" | "abnormal" | "urgent">("normal");
  const [summary, setSummary] = React.useState<string>("");
  const [clinicName, setClinicName] = React.useState<string>("Ibn Sina Diagnostic & Clinic");

  const loadWorkspace = React.useCallback(async () => {
    const [pts, orders, sent] = await Promise.all([
      fetchClinicPatients(),
      fetchClinicPendingOrders(),
      fetchClinicSentReports(),
    ]);
    setPatients(pts);
    setPendingOrders(orders);
    setRecentReports(sent);
    if (pts.length > 0) {
      setPatientId((prev) => prev || pts[0].id);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    async function init() {
      const [pts, orders, sent] = await Promise.all([
        fetchClinicPatients(),
        fetchClinicPendingOrders(),
        fetchClinicSentReports(),
      ]);
      if (!ignore) {
        setPatients(pts);
        setPendingOrders(orders);
        setRecentReports(sent);
        if (pts.length > 0) {
          setPatientId((prev) => prev || pts[0].id);
        }
      }
    }
    void init();
    return () => {
      ignore = true;
    };
  }, []);

  const handlePickPendingOrder = (order: ClinicPendingOrder) => {
    setSelectedOrderId(order.id);
    setSelectedCaseId(order.case_id);
    setPatientId(order.patient_id);
    setTestName(order.test_name);
    setKind(order.test_name.toLowerCase().includes("x-ray") ? "imaging" : "lab_report");
    toast.info(
      isBn
        ? `${order.patient_name}-এর ${order.test_name} নির্বাচন করা হয়েছে`
        : `Selected ${order.test_name} for ${order.patient_name}`
    );
  };

  const handleApplyQuickLab = (tpl: (typeof QUICK_LAB_TEMPLATES)[number]) => {
    setTestName(tpl.name);
    setKind(tpl.kind);
    setResultValue(tpl.sampleValue);
    setReferenceRange(tpl.ref);
    setResultStatus(tpl.status);
    setSummary(
      isBn
        ? `${tpl.name} পরীক্ষা সম্পন্ন: ${tpl.sampleValue}`
        : `${tpl.name} completed: ${tpl.sampleValue}`
    );
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !testName.trim() || !resultValue.trim()) {
      toast.error(
        isBn
          ? "রোগী, পরীক্ষার নাম এবং ফলাফল লিখুন।"
          : "Please select patient, test name, and enter result value."
      );
      return;
    }

    const pat = patients.find((p) => p.id === patientId) || {
      id: patientId,
      name: "Anika Rahman",
      health_id: "HB-9541",
    };

    setIsSending(true);
    try {
      await sendClinicReportToPatient({
        patientId: pat.id,
        patientName: pat.name,
        patientHealthId: pat.health_id,
        testOrderId: selectedOrderId,
        caseId: selectedCaseId,
        testName: testName.trim(),
        kind,
        resultValue: resultValue.trim(),
        referenceRange: referenceRange.trim() || undefined,
        resultStatus,
        summary: summary.trim(),
        clinicName: clinicName.trim() || "HealthBridge Partner Clinic",
      });

      toast.success(
        isBn
          ? `রিপোর্ট সরাসরি ${pat.name}-এর স্বাস্থ্য বইয়ে পাঠানো হয়েছে!`
          : `Report delivered directly to ${pat.name}'s Health Book!`
      );

      // Reset composer cleanly
      setSelectedOrderId(null);
      setSelectedCaseId(null);
      setTestName("");
      setResultValue("");
      setReferenceRange("");
      setSummary("");
      setResultStatus("normal");
      await loadWorkspace();
    } catch {
      toast.error(isBn ? "রিপোর্ট পাঠানো যায়নি।" : "Failed to deliver report.");
    } finally {
      setIsSending(false);
    }
  };

  const orderedList = pendingOrders.filter((o) => o.status === "ordered");

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Clinic Portal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
            <FlaskConical className="size-4" />
            <span>{isBn ? "ক্লিনিক ও ডায়াগনস্টিক পোর্টাল" : "Clinic & Diagnostic Center"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {isBn ? "সরাসরি রোগীর কাছে রিপোর্ট পাঠান" : "Send Test Report Directly to Patient"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isBn
              ? "কোনো কাগজের ঝামেলা ছাড়াই সরাসরি রোগীর ডিজিটাল স্বাস্থ্য বই ও ডাক্তারের রেকর্ডে রিপোর্ট যুক্ত করুন।"
              : "Deliver verified lab & imaging reports straight into the patient's Health Book and doctor's review."}
          </p>
        </div>

        <Link
          href="/clinic/history"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-card hover:border-teal-500 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-2xs self-start"
        >
          <FileCheck2 className="size-4 text-teal-600" />
          <span>
            {isBn ? `প্রেরিত রিপোর্ট (${recentReports.length})` : `Sent Reports (${recentReports.length})`}
          </span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Doctor-Ordered Pending Tests */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? "ডাক্তারের পরামর্শকৃত টেস্ট" : "Doctor-Ordered Tests"}
                </h2>
              </div>
              <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30 text-xs">
                {orderedList.length} {isBn ? "টি বাকি" : "Pending"}
              </Badge>
            </div>

            {orderedList.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                {isBn
                  ? "সকল টেস্ট রিপোর্ট সম্পন্ন হয়েছে! ডানপাশ থেকে সরাসরি যেকোনো রোগীর রিপোর্ট পাঠাতে পারেন।"
                  : "All doctor orders completed! Use the panel on the right to send walk-in reports."}
              </div>
            ) : (
              <div className="space-y-2.5">
                {orderedList.map((ord) => {
                  const isSelected = selectedOrderId === ord.id;
                  return (
                    <div
                      key={ord.id}
                      className={`p-3.5 rounded-xl border transition-all space-y-2 ${
                        isSelected
                          ? "border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-1 ring-teal-500/30"
                          : "border-slate-200 dark:border-slate-800 bg-background hover:border-teal-500/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400">
                            {ord.patient_health_id}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {ord.patient_name}
                          </h3>
                          <p className="text-xs font-semibold text-teal-800 dark:text-teal-300 mt-0.5">
                            {ord.test_name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {isBn ? "নির্দেশক:" : "Ordered by:"} {ord.doctor_name}
                          </p>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? "default" : "outline"}
                          onClick={() => handlePickPendingOrder(ord)}
                          className="text-xs h-8 shrink-0"
                        >
                          {isSelected
                            ? isBn ? "নির্বাচিত" : "Selected"
                            : isBn ? "রিপোর্ট দিন" : "Send Result"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: 1-Step Direct Report Sender */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSendReport}
            className="rounded-2xl border border-teal-600/25 bg-card p-5 sm:p-6 space-y-5 shadow-md"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-xl bg-teal-600 text-white">
                  <Send className="size-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {isBn ? "১-ক্লিকে ডিজিটাল রিপোর্ট ডেলিভারি" : "1-Step Lab Report Delivery"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isBn ? "রোগীর প্রোফাইলে তাৎক্ষণিকভাবে যুক্ত হবে" : "Instantly delivered to Patient Health Book"}
                  </p>
                </div>
              </div>
            </div>

            {/* 1-Click Demo / Fast Lab Presets */}
            <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-900 dark:text-teal-200">
                <Zap className="size-3.5 text-amber-500" />
                <span>{isBn ? "দ্রুত রিপোর্ট টেমপ্লেট (১-ক্লিক):" : "Quick Test Presets (1-Click):"}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LAB_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => handleApplyQuickLab(tpl)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-card hover:bg-teal-50 dark:hover:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-600/30 font-semibold transition-colors cursor-pointer"
                  >
                    + {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1: Select Patient & Clinic Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <UserCheck className="size-3.5 text-teal-600" />
                  <span>{isBn ? "রোগী নির্বাচন করুন *" : "Select Patient *"}</span>
                </label>
                <select
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-sm font-semibold"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.health_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? "ক্লিনিক / ল্যাবের নাম *" : "Clinic / Lab Name *"}
                </label>
                <Input
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="Ibn Sina Diagnostic & Clinic"
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            {/* Step 2: Test Name & Type */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? "পরীক্ষার নাম *" : "Test Name *"}
                </label>
                <Input
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder={isBn ? "যেমন: CBC, Dengue NS1, Chest X-Ray" : "e.g. Complete Blood Count (CBC)"}
                  className="h-11 rounded-xl"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? "রিপোর্টের ধরন" : "Category"}
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as "lab_report" | "imaging" | "other")}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-sm"
                >
                  <option value="lab_report">{isBn ? "ল্যাব টেস্ট" : "Lab Report"}</option>
                  <option value="imaging">{isBn ? "এক্স-রে / আল্ট্রাসাউন্ড" : "Imaging / X-Ray"}</option>
                  <option value="other">{isBn ? "অন্যান্য" : "Other"}</option>
                </select>
              </div>
            </div>

            {/* Step 3: Result Value & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? "পরীক্ষার ফলাফল *" : "Test Result / Findings *"}
                </label>
                <Input
                  value={resultValue}
                  onChange={(e) => setResultValue(e.target.value)}
                  placeholder={isBn ? "যেমন: Hb 13.2 g/dL, Platelets 240,000" : "e.g. Hb 13.2 g/dL, Negative"}
                  className="h-11 rounded-xl font-semibold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? "অবস্থা" : "Result Status"}
                </label>
                <select
                  value={resultStatus}
                  onChange={(e) => setResultStatus(e.target.value as "normal" | "abnormal" | "urgent")}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-sm font-semibold"
                >
                  <option value="normal">{isBn ? "স্বাভাবিক (Normal)" : "Normal"}</option>
                  <option value="abnormal">{isBn ? "অস্বাভাবিক (Abnormal)" : "Abnormal"}</option>
                  <option value="urgent">{isBn ? "জরুরি সতর্কতা (Urgent)" : "Urgent Flag"}</option>
                </select>
              </div>
            </div>

            {/* Optional Note */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {isBn ? "সহজ ব্যাখ্যা / রেফারেন্স (ঐচ্ছিক)" : "Plain-Language Note / Reference (Optional)"}
              </label>
              <Input
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={isBn ? "যেমন: রক্তের সব উপাদান স্বাভাবিক মাত্রায় আছে" : "e.g. All blood parameters are within healthy limits"}
                className="h-11 rounded-xl"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSending}
              className="w-full h-12 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="size-5" />
              <span>
                {isSending
                  ? isBn ? "পাঠানো হচ্ছে..." : "Sending Report..."
                  : isBn ? "সরাসরি রোগীর কাছে রিপোর্ট পাঠান" : "Send Report Directly to Patient"}
              </span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
