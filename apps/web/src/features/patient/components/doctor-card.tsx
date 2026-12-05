"use client";

import * as React from "react";
import { DoctorPublic } from "../types";
import {
  UserCheck,
  Building2,
  MapPin,
  Award,
  ShieldCheck,
  Check,
  XCircle,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useLocale } from "next-intl";

export interface DoctorCardProps {
  doctor: DoctorPublic;
  isActive?: boolean;
  onChoose?: (doctorId: string) => void;
  onRevoke?: (doctorId: string) => void;
  className?: string;
}

export function DoctorCard({
  doctor,
  isActive = false,
  onChoose,
  onRevoke,
  className = "",
}: DoctorCardProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [confirmChooseOpen, setConfirmChooseOpen] = React.useState(false);
  const [confirmRevokeOpen, setConfirmRevokeOpen] = React.useState(false);

  const isFemale = doctor.gender?.toLowerCase() === "female";

  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition-all ${
        isActive
          ? "border-teal-500 bg-teal-50/30 dark:bg-teal-950/20 shadow-teal-500/5 ring-1 ring-teal-500/20"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-300 dark:hover:border-teal-700"
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 rounded-2xl bg-teal-600/10 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-base shrink-0 border border-teal-200/50 dark:border-teal-800/50">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                {doctor.name}
              </h3>
              {isActive && (
                <Badge className="bg-teal-600 text-white text-[10px] px-2 py-0.5">
                  <UserCheck className="h-3 w-3 mr-1" />
                  {isBn ? "আপনার বর্তমান চিকিৎসক" : "Your Doctor"}
                </Badge>
              )}
              {isFemale && (
                <Badge
                  variant="outline"
                  className="border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-[10px] px-2 py-0.5 bg-teal-50/50 dark:bg-teal-950/40"
                >
                  {isBn ? "নারী চিকিৎসক" : "Female Doctor"}
                </Badge>
              )}
            </div>

            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5">
              {doctor.specialty || (isBn ? "সাধারণ চিকিৎসক" : "General Practitioner")}
            </p>

            {doctor.bmdc_number && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                BMDC Reg: {doctor.bmdc_number}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Hospital and Chamber */}
      <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
        {doctor.hospital && (
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="line-clamp-1">{doctor.hospital}</span>
          </div>
        )}
        {doctor.chamber_address && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="line-clamp-1">{doctor.chamber_address}</span>
          </div>
        )}
        {doctor.experience_years && (
          <div className="flex items-center gap-2">
            <Award className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {isBn
                ? `${doctor.experience_years} বছরের অভিজ্ঞতা`
                : `${doctor.experience_years} years experience`}
            </span>
          </div>
        )}
      </div>

      {doctor.bio && (
        <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-2">
          {doctor.bio}
        </p>
      )}

      {/* Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600 shrink-0" />
          <span>{isBn ? "যাচাইকৃত বিএমডিসি সদস্য" : "BMDC Verified"}</span>
        </div>

        {isActive ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfirmRevokeOpen(true)}
            className="rounded-xl text-xs text-red-600 border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 h-9"
          >
            <XCircle className="h-3.5 w-3.5 mr-1" />
            {isBn ? "অনুমতি বাতিল করুন" : "Revoke Access"}
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => setConfirmChooseOpen(true)}
            className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white h-9 shadow-sm"
          >
            <Check className="h-3.5 w-3.5 mr-1" />
            {isBn ? "আমার ডাক্তার হিসেবে বেছে নিন" : "Choose as my doctor"}
          </Button>
        )}
      </div>

      {/* Confirmation to Choose Doctor */}
      <Dialog open={confirmChooseOpen} onOpenChange={setConfirmChooseOpen}>
        <DialogContent className="max-w-md w-full p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? "ডাক্তার নির্বাচন নিশ্চিত করুন" : "Confirm Doctor Allocation"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {isBn
                ? `আপনি ${doctor.name}-কে আপনার মূল চিকিৎসক হিসেবে নির্বাচন করতে যাচ্ছেন।`
                : `You are choosing ${doctor.name} as your primary doctor.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-3.5 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/60 space-y-2">
              <p className="font-semibold text-teal-900 dark:text-teal-200">
                {isBn ? "অনুমতি ও গোপনীয়তা বিজ্ঞপ্তি:" : "Data Access Notice:"}
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400 text-[11px]">
                <li>
                  {isBn
                    ? "এই চিকিৎসক আপনার আজীবনের স্বাস্থ্য রেকর্ড ও ল্যাব রিপোর্ট দেখতে পারবেন।"
                    : "This doctor will be granted access to review your lifelong record and test results."}
                </li>
                <li>
                  {isBn
                    ? "পূর্বের কোনো সক্রিয় চিকিৎসক থাকলে তাদের অনুমতি স্বয়ংক্রিয়ভাবে বাতিল হবে।"
                    : "Selecting this doctor will revoke access for any previously active doctor."}
                </li>
                <li>
                  {isBn
                    ? "আপনি যেকোনো সময় 'অ্যাক্সেস লগ' থেকে এই অনুমতি বাতিল করতে পারেন।"
                    : "You can revoke this permission at any time from your Access Log."}
                </li>
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmChooseOpen(false)}
                className="rounded-xl text-xs"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onChoose?.(doctor.id);
                  setConfirmChooseOpen(false);
                }}
                className="rounded-xl text-xs bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isBn ? "হ্যাঁ, নির্বাচন করুন" : "Yes, Select Doctor"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation to Revoke Doctor */}
      <Dialog open={confirmRevokeOpen} onOpenChange={setConfirmRevokeOpen}>
        <DialogContent className="max-w-md w-full p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600">
              {isBn ? "চিকিৎসকের অনুমতি বাতিল করবেন?" : "Revoke Doctor Access?"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {isBn
                ? `${doctor.name} আর আপনার স্বাস্থ্য রেকর্ড বা ল্যাব টেস্ট দেখতে পারবেন না।`
                : `${doctor.name} will immediately lose access to your medical history and documents.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2 text-xs">
            <p className="text-slate-600 dark:text-slate-400">
              {isBn
                ? "অনুমতি বাতিল করলে ডাক্তার কেবল আপনার অনুমতি সাপেক্ষ নতুন পরামর্শ ছাড়া পুরাতন কোনো তথ্য দেখতে পারবেন না।"
                : "Once revoked, the doctor can no longer view past medical summaries or test results."}
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmRevokeOpen(false)}
                className="rounded-xl text-xs"
              >
                {isBn ? "না, রাখুন" : "Cancel"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onRevoke?.(doctor.id);
                  setConfirmRevokeOpen(false);
                }}
                className="rounded-xl text-xs bg-red-600 hover:bg-red-700 text-white"
              >
                {isBn ? "হ্যাঁ, অনুমতি বাতিল করুন" : "Revoke Access"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
