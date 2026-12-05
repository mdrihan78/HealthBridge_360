"use client";

import * as React from "react";
import {
  CheckCircle,
  Plus,
  Trash2,
  AlertTriangle,
  Pill,
  TestTube2,
  FileText,
  Printer,
  Info,
  Check,
  Mic,
  MicOff,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  PRESCRIPTION_TEMPLATES,
  type PrescriptionTemplate,
} from "../templates/prescription-templates";
import type {
  DecisionKind,
  PrescriptionItem,
  TestOrderItem,
  DiagnosisSubmission,
  VisitCompletionPayload,
  PatientProfile,
  DoctorProfile,
} from "../types";
import {
  DISEASES_LOOKUP,
  ANTIBIOTIC_KEYWORDS,
  COMMON_DRUGS_CATALOG,
  COMMON_TEST_CHIPS,
} from "../mocks/mock-data";
import { PrintPrescriptionDialog } from "./print-prescription-dialog";

export interface DecisionOrdersPanelProps {
  caseId: string;
  patient: PatientProfile | null;
  doctor: DoctorProfile | null;
  patientAllergies?: string[];
  pastAntibioticsWithin30Days?: boolean;
  selectedDiseaseSlug?: string | null;
  initialDecisionKind?: DecisionKind;
  onCompleteVisit: (payload: VisitCompletionPayload) => Promise<void>;
  isSubmitting?: boolean;
  locale?: "bn" | "en";
}

export function DecisionOrdersPanel({
  caseId,
  patient,
  doctor,
  patientAllergies = [],
  pastAntibioticsWithin30Days = false,
  selectedDiseaseSlug: initialDiseaseSlug = null,
  initialDecisionKind = "confirmed",
  onCompleteVisit,
  isSubmitting = false,
  locale = "bn",
}: DecisionOrdersPanelProps) {
  const isBn = locale === "bn";

  // Decision State
  const [decisionKind, setDecisionKind] = React.useState<DecisionKind>(initialDecisionKind);
  const [diseaseSlug, setDiseaseSlug] = React.useState<string | null>(initialDiseaseSlug);
  const [freeTextDiagnosis, setFreeTextDiagnosis] = React.useState<string>("");
  const [diagnosisNotes] = React.useState<string>("");

  // Prescription Items
  const [prescriptionItems, setPrescriptionItems] = React.useState<PrescriptionItem[]>([
    {
      drug: "Paracetamol 500mg",
      dose: "1 tablet",
      frequency: "1+1+1",
      duration: "3 days",
      instructions: "After meals, if fever/pain persists",
    },
  ]);

  // Test Orders
  const [testOrders, setTestOrders] = React.useState<TestOrderItem[]>([]);
  const [customTestInput, setCustomTestInput] = React.useState("");

  // Clinical Notes
  const [clinicalNotes, setClinicalNotes] = React.useState<string>("");

  // Modals & Dialogs
  const [isPrintOpen, setIsPrintOpen] = React.useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);

  // Sync external disease selection from likelihood card during render (React recommended pattern)
  const [prevInitialSlug, setPrevInitialSlug] = React.useState(initialDiseaseSlug);
  if (initialDiseaseSlug !== prevInitialSlug) {
    setPrevInitialSlug(initialDiseaseSlug);
    setDiseaseSlug(initialDiseaseSlug);
    setDecisionKind(initialDecisionKind);
  }

  // Speech-to-text dictation state
  const [isDictating, setIsDictating] = React.useState(false);
  const recognitionRef = React.useRef<{ stop: () => void } | null>(null);

  const toggleDictation = () => {
    if (isDictating) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsDictating(false);
      return;
    }

    interface CustomWindow extends Window {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        start: () => void;
        stop: () => void;
        onstart: (() => void) | null;
        onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((error: unknown) => void) | null;
        onend: (() => void) | null;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        start: () => void;
        stop: () => void;
        onstart: (() => void) | null;
        onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((error: unknown) => void) | null;
        onend: (() => void) | null;
      };
    }

    const customWindow = typeof window !== "undefined" ? (window as CustomWindow) : null;
    const SpeechRecognition = customWindow?.SpeechRecognition || customWindow?.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error(
        isBn
          ? "আপনার ব্রাউজারে ভয়েস ডিকটেশন সাপোর্ট নেই (Google Chrome ব্রাউজার ব্যবহার করুন)।"
          : "Voice dictation not supported in this browser (please use Chrome)."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = isBn ? "bn-BD" : "en-US";
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsDictating(true);
        toast.info(isBn ? "ভয়েস ডিকটেশন শুরু হয়েছে... কথা বলুন..." : "Dictation listening... please speak...");
      };

      recognition.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        const transcript = Array.from(event.results)
          .map((r) => r[0]?.transcript || "")
          .join(" ");
        if (transcript) {
          setClinicalNotes((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = (err: unknown) => {
        console.warn("Speech recognition error:", err);
        setIsDictating(false);
      };

      recognition.onend = () => {
        setIsDictating(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error("Speech recognition start failed:", e);
      setIsDictating(false);
    }
  };

  // Apply 1-click clinical prescription template (sets diagnosis + drugs + tests + advice in 1 click)
  const handleApplyTemplate = (tpl: PrescriptionTemplate) => {
    setFreeTextDiagnosis(isBn ? tpl.name.bn : tpl.name.en);
    setDiseaseSlug(null);
    setPrescriptionItems([...tpl.drugs]);
    if (tpl.suggestedTests && tpl.suggestedTests.length > 0) {
      setTestOrders(
        tpl.suggestedTests.map((name) => ({
          test_name: name,
          instructions: "Standard clinical evaluation",
        }))
      );
    }
    const noteText = isBn ? tpl.clinicalNotes.bn : tpl.clinicalNotes.en;
    setClinicalNotes(noteText);
    toast.success(
      isBn
        ? `"${tpl.name.bn}" টেমপ্লেট যুক্ত হয়েছে!`
        : `Applied "${tpl.name.en}" template!`
    );
  };

  // Add Prescription Item
  const handleAddDrug = (template?: (typeof COMMON_DRUGS_CATALOG)[0]) => {
    if (template) {
      setPrescriptionItems((prev) => [
        ...prev,
        {
          drug: template.drug,
          dose: template.dose,
          frequency: template.frequency,
          duration: template.duration,
          instructions: template.instructions,
        },
      ]);
    } else {
      setPrescriptionItems((prev) => [
        ...prev,
        {
          drug: "",
          dose: "1 tablet",
          frequency: "1+0+1",
          duration: "5 days",
          instructions: "After meals",
        },
      ]);
    }
  };

  const handleRemoveDrug = (index: number) => {
    setPrescriptionItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateDrug = (index: number, field: keyof PrescriptionItem, value: string) => {
    setPrescriptionItems((prev) => {
      const next = [...prev];
      if (next[index]) {
        next[index] = { ...next[index], [field]: value };
      }
      return next;
    });
  };

  // Add Test Order
  const handleAddTestChip = (chip: (typeof COMMON_TEST_CHIPS)[0]) => {
    if (!testOrders.some((t) => t.test_name === chip.name)) {
      setTestOrders((prev) => [
        ...prev,
        { test_name: chip.name, instructions: chip.instructions },
      ]);
    }
  };

  const handleAddCustomTest = () => {
    if (!customTestInput.trim()) return;
    setTestOrders((prev) => [
      ...prev,
      { test_name: customTestInput.trim(), instructions: "Standard clinical evaluation" },
    ]);
    setCustomTestInput("");
  };

  const handleRemoveTest = (index: number) => {
    setTestOrders((prev) => prev.filter((_, i) => i !== index));
  };

  // Check Allergy Conflict (String Substring Match)
  const allergyConflicts = React.useMemo(() => {
    if (patientAllergies.length === 0 || prescriptionItems.length === 0) return [];
    const conflicts: { drug: string; allergy: string }[] = [];

    prescriptionItems.forEach((p) => {
      const drugLower = p.drug.toLowerCase();
      patientAllergies.forEach((alg) => {
        const algLower = alg.toLowerCase().trim();
        if (algLower && (drugLower.includes(algLower) || algLower.includes(drugLower))) {
          conflicts.push({ drug: p.drug, allergy: alg });
        }
      });
    });

    return conflicts;
  }, [prescriptionItems, patientAllergies]);

  // Check Antibiotic Stewardship
  const hasPrescribedAntibiotic = React.useMemo(() => {
    return prescriptionItems.some((item) => {
      const drugLower = item.drug.toLowerCase();
      return ANTIBIOTIC_KEYWORDS.some((kw) => drugLower.includes(kw));
    });
  }, [prescriptionItems]);

  // Resolved Diagnosis Display Name
  const resolvedDiagnosisName = React.useMemo(() => {
    if (freeTextDiagnosis.trim()) return freeTextDiagnosis.trim();
    if (diseaseSlug) {
      const info = DISEASES_LOOKUP[diseaseSlug];
      return info ? (isBn ? info.bn : info.en) : diseaseSlug.replace(/_/g, " ");
    }
    return isBn ? "ক্লিনিক্যাল মূল্যায়নাধীন" : "Clinical Evaluation";
  }, [freeTextDiagnosis, diseaseSlug, isBn]);

  // Handle Complete Visit Submission
  const handleFinalSubmit = async () => {
    setIsConfirmDialogOpen(false);

    const diagnoses: DiagnosisSubmission[] = [
      {
        disease_slug: diseaseSlug,
        free_text: freeTextDiagnosis.trim() || null,
        decision: decisionKind,
        notes: diagnosisNotes || undefined,
      },
    ];

    const payload: VisitCompletionPayload = {
      case_id: caseId,
      diagnoses,
      prescription_items: prescriptionItems.filter((i) => i.drug.trim().length > 0),
      test_orders: testOrders.filter((t) => t.test_name.trim().length > 0),
      clinical_notes: clinicalNotes,
    };

    await onCompleteVisit(payload);
  };

  return (
    <div className="rounded-2xl border border-teal-600/25 bg-card shadow-md space-y-6 p-5">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-teal-600 text-white">
            <CheckCircle className="size-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink-900 dark:text-ink-50">
              {isBn ? "চিকিৎসকের সিদ্ধান্ত ও প্রেসক্রিপশন" : "Doctor Decision & Orders Panel"}
            </h3>
            <p className="text-xs text-ink-500">
              {isBn ? "চূড়ান্ত রোগ নির্ণয়, ওষুধ ও পরীক্ষা নির্ধারণ করুন।" : "Final diagnosis, Rx regimen & lab orders."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPrintOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-teal-600/30 bg-teal-50 hover:bg-teal-100 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300 transition-colors"
        >
          <Printer className="size-3.5 text-teal-600" />
          <span>{isBn ? "প্রিন্ট ভিউ" : "Print Rx"}</span>
        </button>
      </div>

      {/* 1. Fast Clinical Diagnosis */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300 block">
          {isBn ? "১. রোগ নির্ণয় (Diagnosis):" : "1. Final Diagnosis:"}
        </label>

        <div className="space-y-2">
          <select
            value={diseaseSlug || ""}
            onChange={(e) => {
              setDiseaseSlug(e.target.value || null);
              setFreeTextDiagnosis("");
            }}
            className="w-full h-11 px-3 rounded-xl border border-teal-600/20 bg-background text-sm text-ink-900 dark:text-ink-50 font-medium focus:ring-2 focus:ring-teal-500/30"
          >
            <option value="">{isBn ? "-- তালিকা থেকে নির্বাচন করুন (অথবা নিচে লিখুন) --" : "-- Pick Disease (or type below) --"}</option>
            {Object.entries(DISEASES_LOOKUP).map(([slug, val]) => (
              <option key={slug} value={slug}>
                {isBn ? val.bn : val.en} {val.urgent ? "(Urgent)" : ""}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={freeTextDiagnosis}
            onChange={(e) => {
              setFreeTextDiagnosis(e.target.value);
              if (e.target.value) setDiseaseSlug(null);
            }}
            placeholder={
              isBn
                ? "অথবা রোগের নাম / ক্লিনিক্যাল সিদ্ধান্ত লিখুন..."
                : "Or type custom diagnosis..."
            }
            className="w-full h-10 px-3 rounded-xl border border-teal-600/20 bg-background text-xs md:text-sm text-ink-900 dark:text-ink-50 focus:ring-2 focus:ring-teal-500/30"
          />
        </div>
      </div>

      {/* 2. Prescription Builder */}
      <div className="space-y-3 pt-2 border-t border-ink-100 dark:border-ink-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300">
            <Pill className="size-4 text-teal-600" />
            <span>{isBn ? "২. ওষুধ প্রেসক্রিপশন:" : "2. Prescription:"}</span>
          </div>

          <button
            type="button"
            onClick={() => handleAddDrug()}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-colors"
          >
            <Plus className="size-3.5" />
            <span>{isBn ? "ওষুধ যোগ করুন" : "Add Medicine"}</span>
          </button>
        </div>

        {/* 1-Click Fast Prescription Templates */}
        <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-2xs font-extrabold text-teal-900 dark:text-teal-200 uppercase tracking-wider">
              <Zap className="size-3.5 text-amber-500" />
              <span>{isBn ? "১-ক্লিকে প্রেসক্রিপশন টেমপ্লেট:" : "1-Click Prescription Templates:"}</span>
            </div>
            <span className="text-[10px] text-teal-700/80 dark:text-teal-300/80 font-medium">
              {isBn ? "চিকিৎসকের সময় সাশ্রয়ী টুল" : "Time-saving clinical presets"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {PRESCRIPTION_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleApplyTemplate(tpl)}
                className="text-2xs px-2.5 py-1 rounded-lg bg-card hover:bg-teal-50 dark:hover:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-600/30 font-semibold shadow-2xs transition-all hover:scale-[1.02] flex items-center gap-1 cursor-pointer"
                title={isBn ? tpl.description.bn : tpl.description.en}
              >
                <span className="text-amber-500">⚡</span>
                <span>{isBn ? tpl.name.bn : tpl.name.en}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-2xs font-semibold text-ink-400">{isBn ? "সচরাচর ব্যবহৃত:" : "Quick add:"}</span>
          {COMMON_DRUGS_CATALOG.slice(0, 4).map((d) => (
            <button
              key={d.drug}
              type="button"
              onClick={() => handleAddDrug(d)}
              className="text-2xs px-2 py-0.5 rounded-md bg-teal-50/70 hover:bg-teal-100 text-teal-800 border border-teal-600/20 dark:bg-teal-950/40 dark:text-teal-300 transition-colors"
            >
              +{d.drug.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* Allergy Conflict Warning Banner */}
        {allergyConflicts.length > 0 && (
          <div className="rounded-xl border border-red-500 bg-red-50 dark:bg-red-950/40 p-3.5 space-y-1.5 animate-bounce-short">
            <div className="flex items-center gap-2 text-xs font-extrabold text-red-700 dark:text-red-300">
              <AlertTriangle className="size-4 text-red-600 shrink-0" />
              <span>{isBn ? "সতর্কতা: অ্যালার্জি দ্বন্দ্ব শনাক্ত হয়েছে!" : "CRITICAL ALERT: Allergy Conflict Detected!"}</span>
            </div>
            {allergyConflicts.map((c, idx) => (
              <p key={idx} className="text-xs text-red-800 dark:text-red-200 pl-6">
                {isBn
                  ? `প্রেসক্রাইবকৃত ওষুধ "${c.drug}" রোগীর রেকর্ডকৃত অ্যালার্জি "${c.allergy}"-এর সাথে সাংঘর্ষিক!`
                  : `Prescribed drug "${c.drug}" conflicts with patient's documented allergy "${c.allergy}"!`}
              </p>
            ))}
          </div>
        )}

        {/* Antibiotic Stewardship Hint */}
        {hasPrescribedAntibiotic && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Info className="size-4 text-amber-600 shrink-0" />
              <span>
                {isBn
                  ? "অ্যান্টিবায়োটিক স্টুয়ার্ডশিপ গাইডলাইন (Antibiotic Stewardship):"
                  : "Antibiotic Stewardship Guidance:"}
              </span>
            </div>
            <p className="text-xs text-amber-900 dark:text-amber-200 pl-5.5">
              {pastAntibioticsWithin30Days
                ? isBn
                  ? "সতর্কতা: রোগীকে বিগত ৩০ দিনের মধ্যে অ্যান্টিবায়োটিক প্রেসক্রাইব করা হয়েছিল। অপ্রয়োজনীয় পুনরাবৃত্তি পরিহার করুন।"
                  : "Notice: An antibiotic was already prescribed to this patient within the last 30 days. Re-verify bacterial etiology to prevent antimicrobial resistance."
                : isBn
                ? "ব্যাকটেরিয়াল সংক্রমণ নিশ্চিত হয়ে সঠিক মাত্রা ও মেয়াদের অ্যান্টিবায়োটিক প্রদান করুন।"
                : "Ensure documented bacterial infection, appropriate dose, and complete treatment duration."}
            </p>
          </div>
        )}

        {/* Drug Rows */}
        <div className="space-y-3">
          {prescriptionItems.map((item, index) => (
            <div
              key={index}
              className="p-3 rounded-xl border border-teal-600/20 bg-background space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-teal-800 dark:text-teal-300">
                  #{index + 1} {isBn ? "ওষুধ" : "Medication"}
                </span>
                {prescriptionItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDrug(index)}
                    className="text-ink-400 hover:text-red-600 transition-colors p-1"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                {/* Drug Name with autocomplete datalist */}
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    list="common-drugs-list"
                    value={item.drug}
                    onChange={(e) => handleUpdateDrug(index, "drug", e.target.value)}
                    placeholder={isBn ? "ওষুধের নাম (যেমন: Paracetamol 500mg)" : "Drug Name (e.g. Paracetamol 500mg)"}
                    className="w-full h-10 px-3 rounded-xl border border-teal-600/20 bg-card text-xs md:text-sm font-semibold"
                  />
                </div>

                {/* Dose */}
                <div>
                  <input
                    type="text"
                    value={item.dose}
                    onChange={(e) => handleUpdateDrug(index, "dose", e.target.value)}
                    placeholder={isBn ? "ডোজ (1 tablet)" : "Dose (1 tab)"}
                    className="w-full h-10 px-3 rounded-xl border border-teal-600/20 bg-card text-xs md:text-sm"
                  />
                </div>

                {/* Frequency */}
                <div>
                  <input
                    type="text"
                    value={item.frequency}
                    onChange={(e) => handleUpdateDrug(index, "frequency", e.target.value)}
                    placeholder={isBn ? "মাত্রা (1+0+1)" : "Freq (1+0+1)"}
                    className="w-full h-10 px-3 rounded-xl border border-teal-600/20 bg-card text-xs md:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {/* Duration */}
                <div>
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => handleUpdateDrug(index, "duration", e.target.value)}
                    placeholder={isBn ? "কতদিন (5 days)" : "Duration (5 days)"}
                    className="w-full h-9 px-3 rounded-xl border border-teal-600/20 bg-card text-xs"
                  />
                </div>

                {/* Instructions */}
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={item.instructions}
                    onChange={(e) => handleUpdateDrug(index, "instructions", e.target.value)}
                    placeholder={isBn ? "খাওয়ার নিয়ম (খাবারের পরে)" : "Instructions (After meals)"}
                    className="w-full h-9 px-3 rounded-xl border border-teal-600/20 bg-card text-xs"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Datalist for autocomplete */}
          <datalist id="common-drugs-list">
            {COMMON_DRUGS_CATALOG.map((d) => (
              <option key={d.drug} value={d.drug} />
            ))}
          </datalist>
        </div>
      </div>

      {/* 3. Order Tests */}
      <div className="space-y-3 pt-2 border-t border-ink-100 dark:border-ink-800">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300">
          <TestTube2 className="size-4 text-teal-600" />
          <span>{isBn ? "৩. ল্যাব ও পরীক্ষা:" : "3. Diagnostic Test Orders:"}</span>
        </div>

        {/* Quick Test Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {COMMON_TEST_CHIPS.map((chip) => (
            <button
              key={chip.name}
              type="button"
              onClick={() => handleAddTestChip(chip)}
              className="text-xs px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-600/25 dark:bg-teal-950/40 dark:text-teal-200 transition-colors"
            >
              +{chip.name}
            </button>
          ))}
        </div>

        {/* Custom Test Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={customTestInput}
            onChange={(e) => setCustomTestInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddCustomTest()}
            placeholder={isBn ? "অন্য কোনো পরীক্ষা লিখুন..." : "Enter custom lab or imaging test..."}
            className="flex-1 h-10 px-3 rounded-xl border border-teal-600/20 bg-background text-xs md:text-sm"
          />
          <button
            type="button"
            onClick={handleAddCustomTest}
            className="px-3 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
          >
            {isBn ? "যুক্ত করুন" : "Add Test"}
          </button>
        </div>

        {/* Added Tests List */}
        {testOrders.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {testOrders.map((t, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl border border-teal-600/20 bg-teal-50/30 dark:bg-teal-950/20 text-xs"
              >
                <div>
                  <span className="font-bold text-ink-900 dark:text-ink-100">{t.test_name}</span>
                  {t.instructions && (
                    <span className="text-ink-500 pl-2">({t.instructions})</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveTest(idx)}
                  className="text-ink-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Clinical Consultation Advice / Notes */}
      <div className="space-y-2 pt-2 border-t border-ink-100 dark:border-ink-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300 flex items-center gap-1.5">
            <FileText className="size-4 text-teal-600" />
            <span>{isBn ? "৪. পরামর্শ ও ক্লিনিক্যাল নোট:" : "4. Clinical Notes & Advice:"}</span>
          </label>

          {/* Voice Dictation (Speech to Text) Button */}
          <button
            type="button"
            onClick={toggleDictation}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-bold transition-all shadow-2xs ${
              isDictating
                ? "bg-rose-600 text-white animate-pulse"
                : "bg-teal-50 hover:bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-600/30"
            }`}
            title={isBn ? "বাংলা বা ইংরেজিতে কথা বলে ডিকটেশন দিন" : "Speak in Bangla or English to dictate notes"}
          >
            {isDictating ? (
              <>
                <MicOff className="size-3" />
                <span>{isBn ? "রেকর্ডিং হচ্ছে (থামান)..." : "Listening (Stop)..."}</span>
              </>
            ) : (
              <>
                <Mic className="size-3 text-teal-600 dark:text-teal-400" />
                <span>{isBn ? "ভয়েস ডিকটেশন" : "Voice Dictation"}</span>
              </>
            )}
          </button>
        </div>
        <textarea
          rows={3}
          value={clinicalNotes}
          onChange={(e) => setClinicalNotes(e.target.value)}
          placeholder={
            isBn
              ? "রোগীর জীবনযাপন, পথ্য, বিশ্রাম বা জরুরি ফলো-আপ সম্পর্কিত পরামর্শ লিখুন..."
              : "Write dietary advice, rest, red flags warning to report back, or clinical notes..."
          }
          className="w-full p-3 rounded-xl border border-teal-600/20 bg-background text-xs md:text-sm text-ink-900 dark:text-ink-50 focus:ring-2 focus:ring-teal-500/30"
        />
      </div>

      {/* Complete Visit & Send Directly to Patient (1-Click unless Allergy Alert exists) */}
      <div className="pt-3 border-t border-teal-600/20">
        <button
          type="button"
          onClick={() => {
            if (allergyConflicts.length > 0) {
              setIsConfirmDialogOpen(true);
            } else {
              void handleFinalSubmit();
            }
          }}
          disabled={isSubmitting}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md transition-all disabled:opacity-50 cursor-pointer"
        >
          <Check className="size-5" />
          <span>
            {isSubmitting
              ? isBn ? "পাঠানো হচ্ছে..." : "Sending Prescription..."
              : isBn ? "প্রেসক্রিপশন সরাসরি রোগীকে পাঠান" : "Send Rx to Patient & Complete"}
          </span>
        </button>
      </div>

      {/* Confirmation Dialog before Final Submission */}
      {isConfirmDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-2xl bg-card border border-teal-600/30 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
              <CheckCircle className="size-6 text-teal-600" />
              <h3 className="text-lg font-bold text-ink-900 dark:text-ink-50">
                {isBn ? "ভিজিট চূড়ান্তকরণের নিশ্চয়তা" : "Confirm Visit Completion"}
              </h3>
            </div>

            <p className="text-xs text-ink-600 dark:text-ink-300">
              {isBn
                ? "ভিজিট সম্পন্ন করার পর রোগীর মোবাইল অ্যাকাউন্টে সহজে বোধগম্য বাংলা/ইংরেজি সামারি ও প্রেসক্রিপশন পাঠানো হবে। রোগী যা দেখতে পাবেন:"
                : "Completing this visit will persist diagnoses and generate an accessible patient summary and follow-up. Summary of what the patient will see:"}
            </p>

            {/* Summary Box */}
            <div className="rounded-xl border border-teal-600/20 bg-teal-50/50 dark:bg-teal-950/30 p-3.5 space-y-2 text-xs">
              <div>
                <span className="font-bold text-ink-700 dark:text-ink-300">
                  {isBn ? "নির্ণীত অবস্থা: " : "Diagnosis: "}
                </span>
                <span className="font-semibold text-teal-900 dark:text-teal-200">
                  {resolvedDiagnosisName}
                </span>
              </div>
              <div>
                <span className="font-bold text-ink-700 dark:text-ink-300">
                  {isBn ? "প্রেসক্রাইবকৃত ওষুধ: " : "Prescribed Meds: "}
                </span>
                <span>
                  {prescriptionItems.map((i) => i.drug).filter(Boolean).join(", ") || (isBn ? "কোনো ওষুধ নেই" : "None")}
                </span>
              </div>
              <div>
                <span className="font-bold text-ink-700 dark:text-ink-300">
                  {isBn ? "অর্ডারকৃত টেস্ট: " : "Ordered Tests: "}
                </span>
                <span>
                  {testOrders.map((t) => t.test_name).join(", ") || (isBn ? "কোনো টেস্ট নেই" : "None")}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmDialogOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-ink-100 hover:bg-ink-200 text-ink-800 dark:bg-ink-800 dark:hover:bg-ink-700 dark:text-ink-200 transition-colors"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors"
              >
                {isSubmitting ? (isBn ? "সংরক্ষণ হচ্ছে..." : "Submitting...") : (isBn ? "হ্যাঁ, সম্পূর্ণ করুন" : "Yes, Complete Visit")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Prescription Modal */}
      <PrintPrescriptionDialog
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        doctor={doctor}
        patient={patient}
        diagnosisText={resolvedDiagnosisName}
        prescriptionItems={prescriptionItems}
        testOrders={testOrders}
        clinicalNotes={clinicalNotes}
        locale={locale}
      />
    </div>
  );
}
