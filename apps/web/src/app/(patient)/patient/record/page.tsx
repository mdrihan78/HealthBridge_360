"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, FileText, ShieldCheck, UploadCloud, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  getPatientProfile,
  getDocuments,
  deleteDocument,
  renameDocument,
} from "@/features/patient/api/patient-client";
import { DocumentCard, DocumentUploadZone, QuickAddSheet } from "@/features/patient";
import type { PatientDocument, PatientProfile } from "@/features/patient/types";
import { DiseaseHistoryBoard } from "@/features/shared/components/disease-history-board";
import {
  getSharedDiseaseEpisodes,
  type DiseaseEpisode,
} from "@/features/shared/medical-bridge";
import { useLocale } from "next-intl";
import { toast } from "sonner";

export default function PatientRecordOverviewPage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "files" ? "files" : "history";

  const [activeTab, setActiveTab] = React.useState<"history" | "files">(initialTab);
  const [loading, setLoading] = React.useState(true);
  const [profile, setProfile] = React.useState<PatientProfile | null>(null);
  const [episodes, setEpisodes] = React.useState<DiseaseEpisode[]>([]);
  const [documents, setDocuments] = React.useState<PatientDocument[]>([]);
  const [showUpload, setShowUpload] = React.useState(false);

  const loadAll = React.useCallback(async () => {
    try {
      const [prof, docs] = await Promise.all([
        getPatientProfile("mock-user-001"),
        getDocuments("mock-user-001"),
      ]);
      setProfile(prof);
      setDocuments(docs);
      setEpisodes(getSharedDiseaseEpisodes(prof?.user_id || "mock-user-001"));
    } catch (err) {
      console.error("Failed to load health book:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const [prof, docs] = await Promise.all([
          getPatientProfile("mock-user-001"),
          getDocuments("mock-user-001"),
        ]);
        if (!ignore) {
          setProfile(prof);
          setDocuments(docs);
          setEpisodes(getSharedDiseaseEpisodes(prof?.user_id || "mock-user-001"));
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load health book:", err);
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      ignore = true;
    };
  }, []);

  const handleDeleteDoc = async (id: string, storagePath: string) => {
    await deleteDocument(id, storagePath);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    toast.success(isBn ? "ফাইল মুছে ফেলা হয়েছে" : "File deleted");
  };

  const handleRenameDoc = async (id: string, newTitle: string) => {
    await renameDocument(id, newTitle);
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, title: newTitle } : d)));
    toast.success(isBn ? "নাম পরিবর্তিত হয়েছে" : "Renamed");
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto py-2 pb-20">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            {isBn ? "আমার ডিজিটাল স্বাস্থ্য বই" : "My Lifelong Health Book"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isBn
              ? "আপনার প্রতিটি রোগের ইতিহাস, ডাক্তারের প্রেসক্রিপশন ও ক্লিনিকের রিপোর্ট সহজ ভাষায়।"
              : "Every disease history, doctor prescription, and direct clinic report in one readable view."}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-200/50 dark:border-teal-800">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>{isBn ? "হেলথ আইডি: HB-9541" : "Health ID: HB-9541"}</span>
        </div>
      </div>

      {/* Only 2 Crisp Tabs (Minimum Cognitive Clutter) */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "history"
              ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <BookOpen className="size-3.5" />
          <span>{isBn ? "রোগ ও চিকিৎসার ইতিহাস" : "Disease History"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("files")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "files"
              ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <FileText className="size-3.5" />
          <span>
            {isBn ? `রিপোর্ট ও ফাইল (${documents.length})` : `Files & Reports (${documents.length})`}
          </span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      ) : activeTab === "history" ? (
        <DiseaseHistoryBoard
          episodes={episodes}
          bloodGroup={profile?.blood_group}
          allergies={profile?.allergies || []}
          chronicConditions={profile?.chronic_conditions || []}
          locale={locale}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              {isBn
                ? "ডাক্তার ও ক্লিনিক থেকে পাঠানো ফাইল এখানে সংরক্ষিত থাকে। চাইলে পুরোনো কাগজও আপলোড করতে পারেন।"
                : "Prescriptions from doctors, clinic lab reports, and your personal medical uploads."}
            </p>
            <Button
              size="sm"
              onClick={() => setShowUpload((p) => !p)}
              className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs shrink-0 gap-1.5"
            >
              {showUpload ? <Plus className="size-3.5 rotate-45" /> : <UploadCloud className="size-3.5" />}
              <span>{showUpload ? (isBn ? "বন্ধ করুন" : "Close") : (isBn ? "ফাইল যোগ করুন" : "Upload Old Paper")}</span>
            </Button>
          </div>

          {showUpload && (
            <DocumentUploadZone
              patientId={profile?.user_id || "mock-user-001"}
              onUploaded={(doc: PatientDocument) => {
                setDocuments((prev) => [doc, ...prev]);
                setShowUpload(false);
              }}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onRename={handleRenameDoc}
                onDelete={handleDeleteDoc}
              />
            ))}
          </div>
        </div>
      )}

      {/* Optional Quick Entry Sheet */}
      <QuickAddSheet
        patientId={profile?.user_id || "mock-user-001"}
        onEntryAdded={() => void loadAll()}
        onDocumentAdded={() => void loadAll()}
      />
    </div>
  );
}
