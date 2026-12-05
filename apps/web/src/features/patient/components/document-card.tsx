"use client";

import * as React from "react";
import { PatientDocument } from "../types";
import {
  FileText,
  Image as ImageIcon,
  FileSpreadsheet,
  Download,
  Trash2,
  Edit2,
  Sparkles,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useLocale } from "next-intl";

export interface DocumentCardProps {
  document: PatientDocument;
  onRename?: (id: string, newTitle: string) => void;
  onDelete?: (id: string, storagePath: string) => void;
  viewMode?: "grid" | "list";
}

export function DocumentCard({
  document: doc,
  onRename,
  onDelete,
  viewMode = "grid",
}: DocumentCardProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState(doc.title);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getKindLabel = (kind: PatientDocument["kind"]) => {
    switch (kind) {
      case "prescription":
        return isBn ? "প্রেসক্রিপশন" : "Prescription";
      case "lab_report":
        return isBn ? "ল্যাব রিপোর্ট" : "Lab Report";
      case "imaging":
        return isBn ? "এক্স-রে / ইমেজিং" : "Imaging / X-Ray";
      case "discharge":
        return isBn ? "ডিসচার্জ সার্টিফিকেট" : "Discharge Summary";
      default:
        return isBn ? "অন্যান্য" : "Other Document";
    }
  };

  const isImage = doc.mime?.startsWith("image/");
  const isPdf = doc.mime?.includes("pdf");

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onRename?.(doc.id, newTitle.trim());
    setRenameOpen(false);
  };

  if (viewMode === "list") {
    return (
      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-teal-300 dark:hover:border-teal-800 transition-all">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center">
            {isImage ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {doc.title}
              </span>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {getKindLabel(doc.kind)}
              </Badge>
              {doc.ai_status === "ready" && doc.ai_summary && (
                <button
                  onClick={() => setSummaryOpen(true)}
                  className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 hover:bg-teal-100 transition-colors border border-teal-200 dark:border-teal-800"
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  {isBn ? "এআই সারাংশ" : "AI Summary"}
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {doc.doc_date || doc.created_at.split("T")[0]} &bull; {formatBytes(doc.size_bytes)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPreviewOpen(true)}
            className="h-8 px-2 text-xs text-slate-600 dark:text-slate-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setNewTitle(doc.title);
              setRenameOpen(true);
            }}
            className="h-8 px-2 text-xs text-slate-600 dark:text-slate-300"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteConfirmOpen(true)}
            className="h-8 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Modals */}
        {renderModals()}
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-teal-300 dark:hover:border-teal-700 hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
            {isImage ? (
              <ImageIcon className="h-5 w-5" />
            ) : isPdf ? (
              <FileText className="h-5 w-5" />
            ) : (
              <FileSpreadsheet className="h-5 w-5" />
            )}
          </div>
          <div>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 mb-1">
              {getKindLabel(doc.kind)}
            </Badge>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
              {doc.title}
            </h4>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{doc.doc_date || doc.created_at.split("T")[0]}</span>
        <span>{formatBytes(doc.size_bytes)}</span>
      </div>

      {/* AI Extraction Status */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        {doc.ai_status === "pending" ? (
          <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>{isBn ? "এআই পর্যবেক্ষণ করছে..." : "AI is reading..."}</span>
          </div>
        ) : doc.ai_status === "ready" && doc.ai_summary ? (
          <button
            onClick={() => setSummaryOpen(true)}
            className="flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isBn ? "এআই সারসংক্ষেপ দেখুন" : "View AI Summary"}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>{isBn ? "আপলোড সম্পন্ন" : "Uploaded"}</span>
          </div>
        )}

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPreviewOpen(true)}
            className="h-7 w-7 p-0 text-slate-500 hover:text-teal-600"
            title={isBn ? "প্রিভিউ দেখুন" : "Preview"}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setNewTitle(doc.title);
              setRenameOpen(true);
            }}
            className="h-7 w-7 p-0 text-slate-500 hover:text-slate-700"
            title={isBn ? "নাম পরিবর্তন" : "Rename"}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteConfirmOpen(true)}
            className="h-7 w-7 p-0 text-slate-500 hover:text-red-600"
            title={isBn ? "মুছে ফেলুন" : "Delete"}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {renderModals()}
    </div>
  );

  function renderModals() {
    return (
      <>
        {/* Document Preview Modal */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-2xl w-full max-h-[85vh] p-6 rounded-2xl flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="h-4 w-4 text-teal-600" />
                {doc.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {getKindLabel(doc.kind)} &bull; {doc.doc_date || doc.created_at.split("T")[0]} &bull;{" "}
                {formatBytes(doc.size_bytes)}
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 my-4 min-h-[300px] flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 overflow-hidden">
              {isImage ? (
                <div className="text-center space-y-2">
                  <ImageIcon className="h-16 w-16 text-teal-600/40 mx-auto" />
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {doc.storage_path}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {isBn ? "সুরক্ষিত প্রিভিউ সক্রিয়" : "Encrypted medical preview enabled"}
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-3">
                  <FileText className="h-16 w-16 text-teal-600/50 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {doc.title}
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm">
                    {isBn
                      ? "পিডিএফ ডকুমেন্টটি চিকিৎসকের সাথে সরাসরি শেয়ার করা হয়েছে।"
                      : "PDF document securely stored in patient-docs bucket."}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl text-xs"
              >
                {isBn ? "বন্ধ করুন" : "Close"}
              </Button>
              <a
                href={doc.download_url || "#"}
                download={doc.title}
                className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                {isBn ? "ডাউনলোড করুন" : "Download Document"}
              </a>
            </div>
          </DialogContent>
        </Dialog>

        {/* AI Summary Modal */}
        <Dialog open={summaryOpen} onOpenChange={setSummaryOpen}>
          <DialogContent className="max-w-md w-full p-6 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-teal-600" />
                {isBn ? "এআই সারসংক্ষেপ" : "AI Clinical Extraction"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {doc.title}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/60 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                {doc.ai_summary}
              </div>

              {/* Mandatory AI Disclaimer */}
              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-800 dark:text-amber-300">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {isBn
                    ? "সতর্কতা: এআই স্বয়ংক্রিয় সারসংক্ষেপে ভুল থাকতে পারে। কোনো সিদ্ধান্ত গ্রহণের পূর্বে চিকিৎসক মূল ডকুমেন্ট যাচাই করবেন।"
                    : "Disclaimer: AI summaries may contain mistakes. Your consulting doctor is always the final reviewer."}
                </span>
              </div>

              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => setSummaryOpen(false)}
                  className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {isBn ? "ঠিক আছে" : "Understood"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Rename Dialog */}
        <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
          <DialogContent className="max-w-sm w-full p-5 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? "ডকুমেন্টের নাম পরিবর্তন করুন" : "Rename Document"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleRenameSubmit} className="space-y-4 pt-2">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={isBn ? "নতুন নাম দিন" : "Enter new title"}
                className="rounded-xl text-xs"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRenameOpen(false)}
                  className="rounded-xl text-xs"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {isBn ? "সংরক্ষণ" : "Save"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent className="max-w-sm w-full p-5 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold text-red-600">
                {isBn ? "ডকুমেন্টটি মুছে ফেলতে চান?" : "Delete Document?"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {isBn
                  ? `"${doc.title}" স্থায়ীভাবে মুছে যাবে।`
                  : `Are you sure you want to permanently delete "${doc.title}"?`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmOpen(false)}
                className="rounded-xl text-xs"
              >
                {isBn ? "না, রাখুন" : "Cancel"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onDelete?.(doc.id, doc.storage_path);
                  setDeleteConfirmOpen(false);
                }}
                className="rounded-xl text-xs bg-red-600 hover:bg-red-700 text-white"
              >
                {isBn ? "হ্যাঁ, মুছুন" : "Delete"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }
}
