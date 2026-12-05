"use client";

import * as React from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { UploadCloud, FileText, Camera, Check, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DocumentKind, PatientDocument } from "../types";
import { useLocale } from "next-intl";

export interface DocumentUploadZoneProps {
  patientId: string;
  onUploaded: (doc: PatientDocument) => void;
  className?: string;
}

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function DocumentUploadZone({
  patientId,
  onUploaded,
  className = "",
}: DocumentUploadZoneProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [kind, setKind] = React.useState<DocumentKind>("prescription");
  const [title, setTitle] = React.useState<string>("");
  const [docDate, setDocDate] = React.useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [isUploading, setIsUploading] = React.useState<boolean>(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const onDrop = React.useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      setErrorMessage(null);
      if (fileRejections.length > 0) {
        const error = fileRejections[0].errors[0];
        if (error.code === "file-too-large") {
          setErrorMessage(
            isBn
              ? "ফাইলের আকার সর্বোচ্চ ১০ মেগাবাইটের বেশি হতে পারবে না।"
              : "File exceeds maximum size of 10 MB."
          );
        } else {
          setErrorMessage(
            isBn
              ? "শুধুমাত্র PDF, JPG, PNG, WEBP ফাইল গ্রহণযোগ্য।"
              : "Invalid format. Accepted: PDF, JPG, PNG, WEBP."
          );
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setSelectedFile(file);
        // Pre-fill title from clean filename
        const cleanName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[-_]/g, " ");
        setTitle(cleanName);
      }
    },
    [isBn]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE_BYTES,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/heic": [".heic"],
    },
  });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title.trim()) return;

    setIsUploading(true);
    setErrorMessage(null);

    try {
      const { uploadDocument } = await import("../api/patient-client");
      const doc = await uploadDocument(selectedFile, {
        patient_id: patientId,
        uploader_id: patientId,
        kind,
        title: title.trim(),
        doc_date: docDate || null,
      });

      onUploaded(doc);
      // Reset form
      setSelectedFile(null);
      setTitle("");
      setDocDate(new Date().toISOString().split("T")[0]);
    } catch (err: unknown) {
      console.error("Upload failed:", err);
      const msg = err instanceof Error ? err.message : null;
      setErrorMessage(
        msg ||
          (isBn
            ? "আপলোড ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Upload failed. Please try again.")
      );
    } finally {
      setIsUploading(false);
    }
  };

  const kindOptions: Array<{ value: DocumentKind; labelEn: string; labelBn: string }> = [
    { value: "prescription", labelEn: "Prescription", labelBn: "প্রেসক্রিপশন" },
    { value: "lab_report", labelEn: "Lab / Diagnostic Report", labelBn: "ল্যাব বা পরীক্ষা রিপোর্ট" },
    { value: "imaging", labelEn: "X-Ray / MRI / Imaging", labelBn: "এক্স-রে বা রেডিওলজি" },
    { value: "discharge", labelEn: "Hospital Discharge Certificate", labelBn: "হাসপাতাল ডিসচার্জ সার্টিফিকেট" },
    { value: "other", labelEn: "Other Medical Document", labelBn: "অন্যান্য রিপোর্ট" },
  ];

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4 ${className}`}
    >
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {isBn ? "নতুন ডকুমেন্ট আপলোড করুন" : "Upload Medical Document"}
        </h3>
        <p className="text-xs text-slate-500">
          {isBn
            ? "প্রেসক্রিপশন, ল্যাব টেস্ট বা ডিসচার্জ সার্টিফিকেট নিরাপদে আপলোড করুন (সর্বোচ্চ ১০ MB)"
            : "Upload prescriptions, test reports, or discharge certificates (Max 10 MB)"}
        </p>
      </div>

      <form onSubmit={handleUploadSubmit} className="space-y-4">
        {/* Dropzone */}
        {!selectedFile ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              isDragActive
                ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/20"
                : "border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 bg-slate-50/50 dark:bg-slate-950/50"
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-600 flex items-center justify-center">
                <UploadCloud className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {isDragActive
                    ? isBn
                      ? "ফাইলটি এখানে ছেড়ে দিন..."
                      : "Drop the file here..."
                    : isBn
                    ? "ফাইল টেনে এনে রাখুন অথবা নির্বাচন করুন"
                    : "Drag & drop your file here, or click to browse"}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  PDF, JPG, PNG, WEBP, HEIC (Max 10 MB)
                </p>
              </div>

              {/* Mobile camera capture shortcut */}
              <div className="pt-2 flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-medium">
                  {isBn ? "ক্যামেরা দিয়ে ছবি তুলতে চাইলে ট্যাপ করুন" : "Tap to snap photo via mobile camera"}
                </span>
                <Camera className="h-4 w-4 text-teal-600" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/40 dark:bg-teal-950/30">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px] sm:max-w-xs">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB &bull; {selectedFile.type || "file"}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedFile(null)}
              className="text-xs text-slate-500 hover:text-red-600 h-8 px-2"
            >
              {isBn ? "পরিবর্তন করুন" : "Change"}
            </Button>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Metadata inputs */}
        {selectedFile && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isBn ? "ডকুমেন্টের ধরণ" : "Category"}
                </Label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as DocumentKind)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {kindOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isBn ? opt.labelBn : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isBn ? "ডকুমেন্টের তারিখ" : "Document Date"}
                </Label>
                <Input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  className="h-10 text-xs rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isBn ? "ডকুমেন্টের নাম / শিরোনাম" : "Title / Description"}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isBn
                    ? "যেমন: ডায়াবেটিস ফলো-আপ প্রেসক্রিপশন বা সিবিসি রিপোর্ট"
                    : "e.g. Chest X-Ray or Follow-up Prescription"
                }
                className="h-10 text-xs rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedFile(null)}
                className="rounded-xl text-xs"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </Button>
              <Button
                type="submit"
                disabled={isUploading || !title.trim()}
                className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white min-w-[120px]"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    {isBn ? "আপলোড হচ্ছে..." : "Uploading..."}
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5" />
                    {isBn ? "সংরক্ষণ করুন" : "Upload File"}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
