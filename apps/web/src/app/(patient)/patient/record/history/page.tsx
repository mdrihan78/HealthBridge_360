"use client";

import * as React from "react";
import Link from "next/link";
import {
  Plus,
  Filter,
  ArrowLeft,
  Calendar,
  Edit2,
  Trash2,
  ShieldCheck,
  Stethoscope,
  Pill,
  Heart,
  Microscope,
  Scissors,
  Syringe,
  Users,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  EntryForm,
  QuickAddSheet,
} from "@/features/patient";
import {
  getRecordEntries,
  deleteRecordEntry,
  createRecordEntry,
} from "@/features/patient/api/patient-client";
import { RecordEntry, RecordEntryType } from "@/features/patient/types";
import { useTranslations, useLocale } from "next-intl";

export default function PatientHistoryPage() {
  const t = useTranslations("patient.history");
  const locale = useLocale();
  const isBn = locale === "bn";

  const [loading, setLoading] = React.useState<boolean>(true);
  const [entries, setEntries] = React.useState<RecordEntry[]>([]);
  const [activeFilter, setActiveFilter] = React.useState<"all" | RecordEntryType>("all");

  const [entryModalOpen, setEntryModalOpen] = React.useState<boolean>(false);
  const [editingEntry, setEditingEntry] = React.useState<RecordEntry | null>(null);

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRecordEntries("mock-user-001");
      setEntries(data);
    } catch (err) {
      console.error("Failed to load history entries:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        setLoading(true);
        const data = await getRecordEntries("mock-user-001");
        if (!ignore) {
          setEntries(data);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load history entries:", err);
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredEntries = React.useMemo(() => {
    if (activeFilter === "all") return entries;
    return entries.filter((e) => e.type === activeFilter);
  }, [entries, activeFilter]);

  const handleEdit = (entry: RecordEntry) => {
    setEditingEntry(entry);
    setEntryModalOpen(true);
  };

  const handleDelete = async (entry: RecordEntry) => {
    // Optimistic delete
    const previousEntries = [...entries];
    setEntries((prev) => prev.filter((e) => e.id !== entry.id));

    toast(isBn ? `"${entry.title}" মুছে ফেলা হয়েছে` : `Deleted "${entry.title}"`, {
      action: {
        label: isBn ? "পূর্বাবস্থায় ফেরান" : "Undo",
        onClick: async () => {
          // Restore
          setEntries(previousEntries);
          await createRecordEntry(entry);
        },
      },
    });

    try {
      await deleteRecordEntry(entry.id);
    } catch (err) {
      console.error("Delete failed, reverting:", err);
      setEntries(previousEntries);
      toast.error(isBn ? "মুছে ফেলতে ব্যর্থ হয়েছে" : "Failed to delete entry");
    }
  };

  const getCategoryIcon = (type: RecordEntryType) => {
    switch (type) {
      case "condition":
        return <Stethoscope className="h-4 w-4" />;
      case "allergy":
        return <Heart className="h-4 w-4" />;
      case "medication":
        return <Pill className="h-4 w-4" />;
      case "lab_value":
        return <Microscope className="h-4 w-4" />;
      case "surgery":
        return <Scissors className="h-4 w-4" />;
      case "vaccination":
        return <Syringe className="h-4 w-4" />;
      case "family_history":
        return <Users className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const filterTabs: Array<{ key: "all" | RecordEntryType; label: string }> = [
    { key: "all", label: t("filterAll") },
    { key: "condition", label: t("types.condition") },
    { key: "allergy", label: t("types.allergy") },
    { key: "medication", label: t("types.medication") },
    { key: "lab_value", label: t("types.lab_value") },
    { key: "surgery", label: t("types.surgery") },
    { key: "vaccination", label: t("types.vaccination") },
    { key: "family_history", label: t("types.family_history") },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 pb-16">
      {/* Header & Back */}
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
          onClick={() => {
            setEditingEntry(null);
            setEntryModalOpen(true);
          }}
          className="h-10 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>{t("addBtn")}</span>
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
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 transition-all"
        >
          {isBn ? "ডকুমেন্টস" : "Documents"}
        </Link>
        <Link
          href="/patient/record/history"
          className="flex-1 text-center py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm transition-all"
        >
          {isBn ? "ইতিহাস ও এন্ট্রি" : "History"}
        </Link>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1 mr-1" />
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilter === tab.key
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List of Entries */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 space-y-2">
          <FileText className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("noEntries")}
          </p>
          <Button
            size="sm"
            onClick={() => {
              setEditingEntry(null);
              setEntryModalOpen(true);
            }}
            className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white h-9"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t("addBtn")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => {
            const isDoctorSource = entry.source === "doctor";

            return (
              <div
                key={entry.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-teal-300 dark:hover:border-teal-800 transition-all flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isDoctorSource
                        ? "bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {getCategoryIcon(entry.type)}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {entry.title}
                      </h3>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">
                        {entry.type.replace("_", " ")}
                      </Badge>
                      {isDoctorSource && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300 px-2 py-0.5 border border-teal-200 dark:border-teal-800"
                        >
                          <ShieldCheck className="h-3 w-3 mr-1 inline" />
                          {entry.doctor_name
                            ? isBn
                              ? `${entry.doctor_name} দ্বারা যুক্ত`
                              : `Added by ${entry.doctor_name}`
                            : t("byDoctorBadge")}
                        </Badge>
                      )}
                    </div>

                    {/* Occurred date */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{entry.occurred_on || entry.created_at.split("T")[0]}</span>
                    </div>

                    {/* Specific details */}
                    {entry.type === "lab_value" && Boolean(entry.details?.value) && (
                      <div className="pt-1 flex items-center gap-2">
                        <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                          {isBn ? "মান:" : "Result:"} {String(entry.details.value)} {String(entry.details.unit || "")}
                        </span>
                        {Boolean(entry.details.referenceRange) && (
                          <span className="text-[11px] text-slate-400">
                            (Ref: {String(entry.details.referenceRange)})
                          </span>
                        )}
                      </div>
                    )}

                    {entry.type === "medication" && (
                      <div className="text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                        {Boolean(entry.details?.dose) && <span>{String(entry.details.dose)} &bull; </span>}
                        {Boolean(entry.details?.frequency) && <span>{String(entry.details.frequency)} &bull; </span>}
                        {Boolean(entry.details?.duration) && <span>{String(entry.details.duration)}</span>}
                      </div>
                    )}

                    {Boolean(entry.details?.notes) && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 pt-1 leading-relaxed">
                        {String(entry.details.notes)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  {isDoctorSource ? (
                    <span
                      title={t("readOnlyDoctor")}
                      className="text-[11px] text-slate-400 italic px-2"
                    >
                      {isBn ? "রিড-অনলি" : "Verified"}
                    </span>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(entry)}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-teal-600"
                        title={t("editBtn")}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(entry)}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                        title={t("deleteBtn")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Entry Form Modal */}
      <EntryForm
        open={entryModalOpen}
        onOpenChange={setEntryModalOpen}
        entry={editingEntry}
        patientId="mock-user-001"
        onSaved={() => {
          loadData();
        }}
      />

      {/* Shared FAB */}
      <QuickAddSheet
        patientId="mock-user-001"
        onEntryAdded={() => loadData()}
        onDocumentAdded={() => loadData()}
      />
    </div>
  );
}
