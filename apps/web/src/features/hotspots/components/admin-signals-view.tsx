"use client";

import * as React from "react";
import { OutbreakSignal, OutbreakSignalStatus } from "../types";
import {
  approveSignal,
  rejectSignal,
  sendOutbreakAlert,
} from "../api/hotspots-api";
import { runOutbreakScanAction } from "../actions/run-scan";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertTriangle,
  Send,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Play,
  Mail,
  Bell,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface AdminSignalsViewProps {
  initialSignals: OutbreakSignal[];
  isBn: boolean;
}

export function AdminSignalsView({
  initialSignals,
  isBn,
}: AdminSignalsViewProps) {
  const [signals, setSignals] = React.useState<OutbreakSignal[]>(initialSignals);
  const [activeTab, setActiveTab] = React.useState<OutbreakSignalStatus>("pending");
  const [isScanning, setIsScanning] = React.useState(false);

  // Approve Modal State
  const [approvingSignal, setApprovingSignal] = React.useState<OutbreakSignal | null>(null);
  const [editTitleEn, setEditTitleEn] = React.useState("");
  const [editTitleBn, setEditTitleBn] = React.useState("");
  const [editBodyEn, setEditBodyEn] = React.useState("");
  const [editBodyBn, setEditBodyBn] = React.useState("");
  const [previewTab, setPreviewTab] = React.useState<"inapp" | "email">("inapp");
  const [isSubmittingApproval, setIsSubmittingApproval] = React.useState(false);

  // Reject Modal State
  const [rejectingSignal, setRejectingSignal] = React.useState<OutbreakSignal | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [isSubmittingRejection, setIsSubmittingRejection] = React.useState(false);

  // Sending state per signal id
  const [sendingId, setSendingId] = React.useState<string | null>(null);

  const filteredSignals = React.useMemo(() => {
    return signals.filter((s) => s.status === activeTab);
  }, [signals, activeTab]);

  // Run Outbreak Scan action
  const handleRunScan = async () => {
    setIsScanning(true);
    try {
      const result = await runOutbreakScanAction();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error(isBn ? "স্ক্যান সম্পন্ন করা সম্ভব হয়নি" : "Failed to run scan");
    } finally {
      setIsScanning(false);
    }
  };

  // Open Approve Modal prefilled with vetted advice
  const handleOpenApprove = (sig: OutbreakSignal) => {
    setApprovingSignal(sig);
    const diseaseName = sig.disease_slug;
    setEditTitleEn(`Public Health Advisory: Elevated ${diseaseName.toUpperCase()} Risk in ${sig.area_name_en || sig.area_code}`);
    setEditTitleBn(`জনস্বাস্থ্য সতর্কবার্তা: ${sig.area_name_bn || sig.area_code}-এ ${diseaseName} সংক্রমণের ঝুঁকি বৃদ্ধি`);
    setEditBodyEn(
      `Community health authorities advise taking preventive measures against ${diseaseName}. Empty stagnant water, sleep under bed nets, and seek clinical evaluation for high fever.`
    );
    setEditBodyBn(
      `স্বাস্থ্য বিশেষজ্ঞদের পরামর্শ: এলাকায় মশার উপদ্রব ও রোগ বিস্তার রোধে সতর্ক থাকুন। জমে থাকা পানি পরিষ্কার করুন এবং জ্বর বা অসুস্থতা দেখা দিলে রেজিস্টার্ড চিকিৎসকের শরণাপন্ন হন।`
    );
  };

  const handleConfirmApproval = async () => {
    if (!approvingSignal) return;
    setIsSubmittingApproval(true);
    try {
      await approveSignal(approvingSignal.id, {
        title_en: editTitleEn,
        title_bn: editTitleBn,
        body_en: editBodyEn,
        body_bn: editBodyBn,
      });

      setSignals((prev) =>
        prev.map((s) => (s.id === approvingSignal.id ? { ...s, status: "approved" } : s))
      );
      toast.success(isBn ? "সংকেত অনুমোদিত এবং সতর্কবার্তা তৈরি হয়েছে" : "Signal approved & alert drafted");
      setApprovingSignal(null);
    } catch {
      toast.error(isBn ? "অনুমোদন ব্যর্থ হয়েছে" : "Failed to approve signal");
    } finally {
      setIsSubmittingApproval(false);
    }
  };

  // Confirm Rejection
  const handleConfirmRejection = async () => {
    if (!rejectingSignal || !rejectReason.trim()) return;
    setIsSubmittingRejection(true);
    try {
      await rejectSignal(rejectingSignal.id, rejectReason);
      setSignals((prev) =>
        prev.map((s) => (s.id === rejectingSignal.id ? { ...s, status: "rejected" } : s))
      );
      toast.success(isBn ? "সংকেতটি বাতিল করা হয়েছে" : "Signal rejected");
      setRejectingSignal(null);
      setRejectReason("");
    } catch {
      toast.error(isBn ? "বাতিল করা সম্ভব হয়নি" : "Failed to reject signal");
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  // Dispatch approved alert
  const handleSendAlert = async (sig: OutbreakSignal) => {
    setSendingId(sig.id);
    try {
      const res = await sendOutbreakAlert(sig.id);
      setSignals((prev) =>
        prev.map((s) => (s.id === sig.id ? { ...s, status: "sent" } : s))
      );
      toast.success(
        isBn
          ? `${res.recipient_count} জন গ্রাহককে সফলভাবে সতর্কতা পাঠানো হয়েছে`
          : `Dispatched to ${res.recipient_count} subscribers successfully!`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send alert";
      toast.error(msg);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-[#0F252D] border border-border">
        <div>
          <h2 className="text-lg font-bold text-ink-900 dark:text-white">
            {isBn ? "প্রাদুর্ভাব পর্যবেক্ষণ ও সংকেত পর্যালোচনা" : "Surveillance Anomaly Signals"}
          </h2>
          <p className="text-xs text-ink-500">
            {isBn
              ? "গড় ও বিচ্যুতির ভিত্তিতে স্বয়ংক্রিয়ভাবে চিহ্নিত অস্বাভাবিক রোগ বিস্তার"
              : "Algorithmic statistical surges exceeding 4-week baseline limits (mean + 2·std)"}
          </p>
        </div>

        <Button
          onClick={handleRunScan}
          disabled={isScanning}
          className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl flex items-center gap-2"
        >
          {isScanning ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          <span>{isScanning ? (isBn ? "স্ক্যান হচ্ছে..." : "Scanning...") : isBn ? "নতুন স্ক্যান চালান" : "Run Scan Now"}</span>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as OutbreakSignalStatus)}
        className="w-full space-y-6"
      >
        <TabsList className="grid grid-cols-4 w-full max-w-lg p-1 bg-ink-100 dark:bg-ink-800 rounded-xl">
          <TabsTrigger value="pending" className="rounded-lg text-xs font-semibold">
            {isBn ? "অপেক্ষমান" : "Pending"}
          </TabsTrigger>
          <TabsTrigger value="approved" className="rounded-lg text-xs font-semibold">
            {isBn ? "অনুমোদিত" : "Approved"}
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-lg text-xs font-semibold">
            {isBn ? "প্রেরিত" : "Sent"}
          </TabsTrigger>
          <TabsTrigger value="rejected" className="rounded-lg text-xs font-semibold">
            {isBn ? "বাতিলকৃত" : "Rejected"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredSignals.length === 0 ? (
            <div className="py-12 text-center rounded-2xl border border-dashed border-border bg-white/50 dark:bg-[#0F252D]/50 text-ink-400 text-sm">
              {isBn ? "এই বিভাগে কোনো সংকেত পাওয়া যায়নি।" : "No signals in this tab."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSignals.map((sig) => {
                const areaDisplay = `${sig.area_name_bn || sig.area_name_en || sig.area_code} (${
                  sig.area_name_en || sig.area_code
                })`;

                return (
                  <div
                    key={sig.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#0F252D] border border-border shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge className="bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 uppercase text-[10px] tracking-wider px-2 py-0.5">
                            {sig.disease_slug}
                          </Badge>
                          <h3 className="mt-1.5 font-bold text-base text-ink-900 dark:text-white">
                            {areaDisplay}
                          </h3>
                        </div>

                        {/* How this was computed popover */}
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs text-ink-500 hover:text-teal-600 flex items-center gap-1 px-2"
                            >
                              <HelpCircle className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">{isBn ? "হিসাব পদ্ধতি" : "Method"}</span>
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80 p-4 text-xs space-y-2 rounded-xl bg-ink-900 text-white border-none shadow-xl">
                            <div className="font-semibold text-teal-300">
                              {isBn ? "অস্বাভাবিক বিস্তার সনাক্তকরণ সূত্র" : "Anomaly Detection Formula"}
                            </div>
                            <p className="text-ink-200 leading-relaxed">
                              {isBn
                                ? "আক্রান্তের সংখ্যা ≥ ৫ এবং তা পূর্ববর্তী ৪ সপ্তাহের গড়ের সাথে ২ গুণ বিচ্যুতির বেশি: Count > Mean + 2·Std (যেখানে Std সর্বনিম্ন ১.০)।"
                                : "A signal is raised when confirmed count ≥ 5 and exceeds the 4-week moving baseline by 2 standard deviations: Count > Mean + 2·Std (with Std floored at 1.0)."}
                            </p>
                            <div className="pt-2 border-t border-ink-700 text-[11px] text-ink-400">
                              Week Start: {sig.week_start}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Case Count vs Baseline Bar Comparison */}
                      <div className="p-3 rounded-xl bg-ink-50 dark:bg-ink-800/40 border border-border space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ink-500 font-medium">
                            {isBn ? "বর্তমান সপ্তাহে আক্রান্ত:" : "Observed Cases:"}
                          </span>
                          <span className="font-bold text-teal-700 dark:text-teal-300 text-sm">
                            {sig.case_count} {isBn ? "টি" : "cases"}
                          </span>
                        </div>

                        {/* Visual Baseline Comparison Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-ink-400">
                            <span>{isBn ? "ঐতিহাসিক বেসলাইন" : "Historical Baseline"}</span>
                            <span>
                              {sig.baseline_mean.toFixed(1)} ± {sig.baseline_std.toFixed(1)}
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-ink-200 dark:bg-ink-700 rounded-full overflow-hidden flex">
                            <div
                              className="h-full bg-teal-500 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((sig.case_count / Math.max(sig.case_count, sig.baseline_mean * 2, 10)) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons depending on status */}
                    <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                      {sig.status === "pending" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                            onClick={() => setRejectingSignal(sig)}
                          >
                            <XCircle className="h-3.5 w-3.5 mr-1" />
                            {isBn ? "বাতিল" : "Reject"}
                          </Button>
                          <Button
                            size="sm"
                            className="bg-teal-600 hover:bg-teal-700 text-white text-xs rounded-lg flex items-center gap-1.5"
                            onClick={() => handleOpenApprove(sig)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isBn ? "বার্তা সম্পাদন ও অনুমোদন" : "Approve & Edit"}
                          </Button>
                        </>
                      )}

                      {sig.status === "approved" && (
                        <Button
                          size="sm"
                          disabled={sendingId === sig.id}
                          className="bg-amber-500 hover:bg-amber-600 text-ink-900 font-semibold text-xs rounded-lg flex items-center gap-1.5"
                          onClick={() => handleSendAlert(sig)}
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>{sendingId === sig.id ? (isBn ? "পাঠানো হচ্ছে..." : "Sending...") : isBn ? "এখনই পাঠান" : "Send Now"}</span>
                        </Button>
                      )}

                      {sig.status === "sent" && (
                        <div className="text-xs text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isBn ? "সতর্কবার্তা প্রেরিত হয়েছে" : "Broadcast sent to subscribers"}</span>
                        </div>
                      )}

                      {sig.status === "rejected" && (
                        <div className="text-xs text-ink-400 italic">
                          {isBn ? "প্রশাসক কর্তৃক বাতিলকৃত" : "Rejected by Administrator"}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Approve & Edit Advisory Modal */}
      <Dialog open={!!approvingSignal} onOpenChange={(open) => !open && setApprovingSignal(null)}>
        <DialogContent className="max-w-2xl rounded-2xl bg-white dark:bg-[#0F252D] p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900 dark:text-white">
              {isBn ? "সতর্কবার্তা সম্পাদন ও অনুমোদন" : "Approve & Compose Community Alert"}
            </DialogTitle>
            <DialogDescription className="text-xs text-ink-500">
              {isBn
                ? "জনস্বাস্থ্য পরামর্শ প্রিভিউ ও সম্পাদন। কোনো ব্যক্তিগত তথ্য বা রোগীর বিবরণ পাঠানো হয় না।"
                : "Review and customize bilingual prevention advice. Case counts per person are never included."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="flex border-b border-border">
              <button
                type="button"
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition-colors ${
                  previewTab === "inapp"
                    ? "border-teal-600 text-teal-700 dark:text-teal-300"
                    : "border-transparent text-ink-500 hover:text-ink-800"
                }`}
                onClick={() => setPreviewTab("inapp")}
              >
                <div className="flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5" />
                  <span>{isBn ? "ইন-অ্যাপ প্রিভিউ" : "In-App Preview"}</span>
                </div>
              </button>
              <button
                type="button"
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition-colors ${
                  previewTab === "email"
                    ? "border-teal-600 text-teal-700 dark:text-teal-300"
                    : "border-transparent text-ink-500 hover:text-ink-800"
                }`}
                onClick={() => setPreviewTab("email")}
              >
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{isBn ? "ইমেইল প্রিভিউ" : "Email Preview"}</span>
                </div>
              </button>
            </div>

            {/* Live Preview Display */}
            {previewTab === "inapp" ? (
              <div className="p-4 rounded-xl bg-ink-50 dark:bg-ink-800/40 border border-border space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span className="font-bold text-sm text-ink-900 dark:text-white">
                    {editTitleBn || editTitleEn}
                  </span>
                </div>
                <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                  {editBodyBn || editBodyEn}
                </p>
                <div className="text-[10px] text-ink-400 italic">
                  Decision support and prevention only. Not a diagnosis.
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900 text-xs space-y-3">
                <div className="border-b border-teal-200/60 pb-2">
                  <div className="font-semibold text-teal-900 dark:text-teal-200">
                    Subject: HealthBridge 360 Community Alert
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-teal-800 dark:text-teal-300">{editTitleBn}</div>
                  <div className="text-ink-700 dark:text-ink-300">{editBodyBn}</div>
                </div>
                <div className="space-y-1 pt-2 border-t border-teal-200/60">
                  <div className="font-bold text-teal-800 dark:text-teal-300">{editTitleEn}</div>
                  <div className="text-ink-700 dark:text-ink-300">{editBodyEn}</div>
                </div>
                <div className="pt-2 text-[10px] text-ink-400">
                  Includes secure signed one-click unsubscribe link.
                </div>
              </div>
            )}

            {/* Bilingual Form Editors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">{isBn ? "শিরোনাম (বাংলা)" : "Title (Bangla)"}</Label>
                <Input
                  value={editTitleBn}
                  onChange={(e) => setEditTitleBn(e.target.value)}
                  className="text-xs h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{isBn ? "শিরোনাম (ইংরেজি)" : "Title (English)"}</Label>
                <Input
                  value={editTitleEn}
                  onChange={(e) => setEditTitleEn(e.target.value)}
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">{isBn ? "পরামর্শ বার্তা (বাংলা)" : "Body (Bangla)"}</Label>
                <Textarea
                  rows={3}
                  value={editBodyBn}
                  onChange={(e) => setEditBodyBn(e.target.value)}
                  className="text-xs resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{isBn ? "পরামর্শ বার্তা (ইংরেজি)" : "Body (English)"}</Label>
                <Textarea
                  rows={3}
                  value={editBodyEn}
                  onChange={(e) => setEditBodyEn(e.target.value)}
                  className="text-xs resize-none"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6 flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setApprovingSignal(null)}
              disabled={isSubmittingApproval}
            >
              {isBn ? "ফিরে যান" : "Cancel"}
            </Button>
            <Button
              size="sm"
              className="bg-teal-600 hover:bg-teal-700 text-white"
              onClick={handleConfirmApproval}
              disabled={isSubmittingApproval}
            >
              {isSubmittingApproval
                ? isBn
                  ? "অনুমোদন হচ্ছে..."
                  : "Approving..."
                : isBn
                ? "অনুমোদন করুন"
                : "Approve Alert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={!!rejectingSignal} onOpenChange={(open) => !open && setRejectingSignal(null)}>
        <DialogContent className="max-w-md rounded-2xl bg-white dark:bg-[#0F252D] p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-red-600">
              {isBn ? "প্রাদুর্ভাবের সংকেত বাতিল" : "Reject Outbreak Signal"}
            </DialogTitle>
            <DialogDescription className="text-xs text-ink-500">
              {isBn
                ? "এই অস্বাভাবিক সংকেতটি বাতিলের কারণ উল্লেখ করুন (অডিট লগে সংরক্ষিত হবে)।"
                : "State the administrative justification for dismissing this signal (logged for audit)."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-2">
            <Label className="text-xs">{isBn ? "বাতিলের কারণ" : "Rejection Reason"}</Label>
            <Textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={isBn ? "যেমন: তথ্যে ত্রুটি বা নির্ধারিত রুটিন স্ক্রিনিং..." : "E.g., verified data re-entry or planned mass screening campaign"}
              className="text-xs"
            />
          </div>

          <DialogFooter className="mt-6 flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setRejectingSignal(null);
                setRejectReason("");
              }}
              disabled={isSubmittingRejection}
            >
              {isBn ? "ফিরে যান" : "Cancel"}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={!rejectReason.trim() || isSubmittingRejection}
              onClick={handleConfirmRejection}
            >
              {isSubmittingRejection
                ? isBn
                  ? "বাতিল করা হচ্ছে..."
                  : "Rejecting..."
                : isBn
                ? "বাতিল নিশ্চিত করুন"
                : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
