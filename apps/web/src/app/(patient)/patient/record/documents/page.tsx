"use client";

import * as React from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  LayoutGrid,
  List,
  Filter,
  ArrowLeft,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  DocumentCard,
  DocumentUploadZone,
  QuickAddSheet,
} from "@/features/patient";
import {
  getDocuments,
  renameDocument,
  deleteDocument,
} from "@/features/patient/api/patient-client";
import { PatientDocument, DocumentKind } from "@/features/patient/types";
import { useTranslations, useLocale } from "next-intl";

export default function PatientDocumentsPage() {
  const t = useTranslations("patient.documents");
  const locale = useLocale();
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState<boolean>(true);
  const [documents, setDocuments] = React.useState<PatientDocument[]>([]);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [kindFilter, setKindFilter] = React.useState<"all" | DocumentKind>("all");
  const [showUploadZone, setShowUploadZone] = React.useState<boolean>(false);

  const loadDocs = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await getDocuments("mock-user-001");
      setDocuments(data);
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        setLoading(true);
        const data = await getDocuments("mock-user-001");
        if (!ignore) {
          setDocuments(data);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load documents:", err);
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      ignore = true;
    };
  }, []);

  const handleRename = async (id: string, newTitle: string) => {
    try {
      await renameDocument(id, newTitle);
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, title: newTitle } : d))
      );
      toast.success(isBn ? "ডকুমেন্টের নাম পরিবর্তিত হয়েছে" : "Document renamed");
    } catch (err) {
      console.error("Failed to rename:", err);
      toast.error(isBn ? "নাম পরিবর্তন ব্যর্থ হয়েছে" : "Failed to rename document");
    }
  };

  const handleDelete = async (id: string, storagePath: string) => {
    try {
      await deleteDocument(id, storagePath);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      toast.success(isBn ? "ডকুমেন্ট মুছে ফেলা হয়েছে" : "Document deleted");
    } catch (err) {
      console.error("Failed to delete:", err);
      toast.error(isBn ? "মুছে ফেলতে ব্যর্থ হয়েছে" : "Failed to delete document");
    }
  };

  const filteredDocs = React.useMemo(() => {
    return documents.filter((doc) => {
      const matchesKind = kindFilter === "all" || doc.kind === kindFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        (doc.ai_summary &&
          doc.ai_summary.toLowerCase().includes(searchQuery.toLowerCase().trim()));
      return matchesKind && matchesSearch;
    });
  }, [documents, kindFilter, searchQuery]);

  const kindFilters: Array<{ key: "all" | DocumentKind; labelEn: string; labelBn: string }> = [
    { key: "all", labelEn: "All Files", labelBn: "সকল ফাইল" },
    { key: "prescription", labelEn: "Prescriptions", labelBn: "প্রেসক্রিপশন" },
    { key: "lab_report", labelEn: "Lab Reports", labelBn: "ল্যাব টেস্ট" },
    { key: "imaging", labelEn: "X-Ray & Imaging", labelBn: "এক্স-রে / ইমেজিং" },
    { key: "discharge", labelEn: "Discharge Papers", labelBn: "ডিসচার্জ সার্টিফিকেট" },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <Link
            href="/patient/record"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-teal-600 transition-colors font-medium mb-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isBn ? "স্বাস্থ্য রেকর্ডে ফিরে যান" : "Back to Record"}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t("subtitle")}
          </p>
        </div>

        <Button
          onClick={() => setShowUploadZone((prev) => !prev)}
          className="h-10 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5"
        >
          <UploadCloud className="h-4 w-4" />
          <span>{showUploadZone ? (isBn ? "আপলোড বন্ধ করুন" : "Close Upload") : t("uploadBtn")}</span>
        </Button>
      </div>

      {/* Navigation tabs between record subpages */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 max-w-md">
        <Link
          href="/patient/record"
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 transition-all"
        >
          {isBn ? "সারসংক্ষেপ" : "Overview"}
        </Link>
        <Link
          href="/patient/record?tab=timeline"
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 transition-all"
        >
          {isBn ? "টাইমলাইন" : "Timeline"}
        </Link>
        <Link
          href="/patient/record/documents"
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm transition-all"
        >
          {isBn ? "ডকুমেন্টস" : "Documents"}
        </Link>
        <Link
          href="/patient/record/history"
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 transition-all"
        >
          {isBn ? "ইতিহাস ও এন্ট্রি" : "History"}
        </Link>
      </div>

      {/* Upload Zone Drawer / Section */}
      {showUploadZone && (
        <DocumentUploadZone
          patientId="mock-user-001"
          onUploaded={(newDoc: PatientDocument) => {
            setDocuments((prev) => [newDoc, ...prev]);
            setShowUploadZone(false);
            toast.success(
              isBn ? "ডকুমেন্ট সফলভাবে আপলোড হয়েছে!" : "Document uploaded successfully!"
            );
          }}
        />
      )}

      {/* Search and Filters */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9 h-10 rounded-xl text-xs"
          />
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              viewMode === "grid"
                ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            title={t("gridView")}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              viewMode === "list"
                ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            title={t("listView")}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Kind filter chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1 mr-1" />
        {kindFilters.map((f) => (
          <button
            key={f.key}
            onClick={() => setKindFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              kindFilter === f.key
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {isBn ? f.labelBn : f.labelEn}
          </button>
        ))}
      </div>

      {/* Document Grid / List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 space-y-3">
          <FileText className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("noDocs")}
          </p>
          <Button
            size="sm"
            onClick={() => setShowUploadZone(true)}
            className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white h-9"
          >
            <UploadCloud className="h-3.5 w-3.5 mr-1" />
            {t("uploadBtn")}
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              viewMode="grid"
              onRename={handleRename}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              viewMode="list"
              onRename={handleRename}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Shared FAB */}
      <QuickAddSheet
        patientId="mock-user-001"
        onEntryAdded={() => loadDocs()}
        onDocumentAdded={() => loadDocs()}
      />
    </div>
  );
}
