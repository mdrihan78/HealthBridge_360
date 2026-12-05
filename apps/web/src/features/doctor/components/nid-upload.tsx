"use client";

import * as React from "react";
import { UploadCloud, CheckCircle2, FileText, X, AlertCircle } from "lucide-react";
import { uploadDoctorNidPhoto } from "../api/doctor-api";

export interface NidUploadProps {
  doctorId: string;
  value?: string | null;
  onChange: (path: string) => void;
  locale?: "bn" | "en";
  disabled?: boolean;
}

export function NidUpload({
  doctorId,
  value,
  onChange,
  locale = "bn",
  disabled = false,
}: NidUploadProps) {
  const isBn = locale === "bn";
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    if (!file) return;

    // Check file type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      setError(
        isBn
          ? "শুধুমাত্র JPG, PNG বা PDF ফরম্যাট গ্রহণযোগ্য।"
          : "Only JPG, PNG, or PDF formats are supported."
      );
      return;
    }

    // Check size limit (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError(
        isBn
          ? "ফাইলের সর্বোচ্চ আকার ১০ মেগাবাইট হতে পারে।"
          : "File size must not exceed 10MB."
      );
      return;
    }

    setError(null);
    setIsUploading(true);
    setFileName(file.name);

    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    try {
      const res = await uploadDoctorNidPhoto(file, doctorId || "temp-doctor");
      onChange(res.path);
    } catch (err) {
      console.error("NID upload error:", err);
      setError(
        isBn
          ? "এনআইডি আপলোড ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।"
          : "NID upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled || isUploading) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    onChange("");
    setPreviewUrl(null);
    setFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="hidden"
        disabled={disabled || isUploading}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {value ? (
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-teal-600/30 bg-teal-50/50 dark:bg-teal-950/20">
          <div className="flex items-center gap-3 overflow-hidden">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="NID preview"
                className="size-12 rounded-lg object-cover border border-teal-600/20"
              />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-lg bg-teal-600/10 text-teal-700 dark:text-teal-300">
                <FileText className="size-6" />
              </div>
            )}
            <div className="truncate">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-teal-950 dark:text-teal-200">
                <CheckCircle2 className="size-4 text-teal-600 shrink-0" />
                <span className="truncate">{fileName || (isBn ? "এনআইডি নথি সংযুক্ত হয়েছে" : "NID Attached")}</span>
              </div>
              <p className="text-xs text-ink-500 dark:text-ink-400 font-mono truncate">
                {value}
              </p>
            </div>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 text-ink-400 hover:text-red-600 rounded-lg transition-colors"
              title={isBn ? "মুছে ফেলুন" : "Remove"}
            >
              <X className="size-5" />
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center ${
            disabled
              ? "opacity-50 cursor-not-allowed border-ink-200"
              : "border-teal-600/30 hover:border-teal-600 bg-teal-50/30 hover:bg-teal-50/60 dark:bg-teal-950/10 dark:hover:bg-teal-950/20"
          }`}
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-teal-600/10 text-teal-700 dark:text-teal-300">
            <UploadCloud className="size-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">
              {isUploading
                ? isBn
                  ? "আপলোড হচ্ছে..."
                  : "Uploading NID..."
                : isBn
                ? "এনআইডি কার্ডের ছবি বা স্ক্যান আপলোড করুন"
                : "Upload National ID (NID) Photo or Scan"}
            </p>
            <p className="text-xs text-ink-500 dark:text-ink-400">
              {isBn
                ? "ক্লিক করুন অথবা ফাইল ড্র্যাগ করে এখানে আনুন (JPG, PNG, PDF সর্বোচ্চ ১০MB)"
                : "Click to browse or drag & drop (JPG, PNG, PDF up to 10MB)"}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 mt-1">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
