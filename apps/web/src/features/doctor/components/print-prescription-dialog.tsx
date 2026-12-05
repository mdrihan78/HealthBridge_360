"use client";

import * as React from "react";
import { Printer, X, Stethoscope } from "lucide-react";
import type { PrescriptionItem, TestOrderItem, PatientProfile, DoctorProfile } from "../types";
import { formatBanglaDigits } from "@/lib/i18n";

export interface PrintPrescriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: DoctorProfile | null;
  patient: PatientProfile | null;
  diagnosisText: string;
  prescriptionItems: PrescriptionItem[];
  testOrders: TestOrderItem[];
  clinicalNotes?: string;
  locale?: "bn" | "en";
}

export function PrintPrescriptionDialog({
  isOpen,
  onClose,
  doctor,
  patient,
  diagnosisText,
  prescriptionItems,
  testOrders,
  clinicalNotes,
  locale = "bn",
}: PrintPrescriptionDialogProps) {
  const isBn = locale === "bn";

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const todayDate = new Date().toLocaleDateString(isBn ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-white text-black shadow-2xl overflow-hidden print:m-0 print:p-0 print:max-w-none print:w-full print:shadow-none">
        {/* Modal Controls (Hidden in Print) */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 print:hidden">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <Stethoscope className="size-4 text-teal-700" />
            <span>{isBn ? "প্রেসক্রিপশন প্রিন্ট প্রিভিউ" : "Printable Prescription Preview"}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors shadow-2xs"
            >
              <Printer className="size-4" />
              <span>{isBn ? "প্রিন্ট করুন" : "Print / PDF"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-black rounded-lg transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Prescription Sheet (Printable Document) */}
        <div className="p-8 overflow-y-auto space-y-6 text-gray-900 bg-white font-sans text-sm">
          {/* Header: Doctor Details */}
          <div className="flex justify-between items-start border-b-2 border-teal-800 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-teal-900">
                {doctor?.full_name || "Dr. Rafiqul Islam"}
              </h2>
              <p className="text-xs font-semibold text-gray-700 capitalize">
                {doctor?.specialty ? doctor.specialty.replace("_", " ") : "Consultant Physician"}
              </p>
              <p className="text-xs text-gray-600 font-mono">
                BMDC Reg. No: {doctor?.bmdc_number || "A-48291"}
              </p>
              <p className="text-xs text-gray-600">
                {doctor?.hospital || "Dhaka Medical College Hospital"}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-teal-800 tracking-wider uppercase block">
                HealthBridge 360
              </span>
              <p className="text-xs text-gray-500">{doctor?.chamber_address || "Dhaka, Bangladesh"}</p>
              <p className="text-xs text-gray-500 mt-1 font-mono">Date: {todayDate}</p>
            </div>
          </div>

          {/* Patient Details Bar */}
          <div className="flex flex-wrap justify-between items-center bg-teal-50/60 p-3 rounded-lg border border-teal-200 text-xs">
            <div>
              <span className="font-semibold text-gray-600">{isBn ? "রোগীর নাম: " : "Patient Name: "}</span>
              <span className="font-bold text-gray-900">{patient?.full_name || "Patient"}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">{isBn ? "বয়স: " : "Age: "}</span>
              <span className="font-bold text-gray-900">
                {patient?.age ? (isBn ? `${formatBanglaDigits(patient.age)} বছর` : `${patient.age}y`) : "--"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">{isBn ? "লিঙ্গ: " : "Sex: "}</span>
              <span className="font-bold text-gray-900">
                {patient?.sex === "male"
                  ? isBn
                    ? "পুরুষ"
                    : "Male"
                  : patient?.sex === "female"
                  ? isBn
                    ? "মহিলা"
                    : "Female"
                  : "--"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">{isBn ? "রক্তের গ্রুপ: " : "Blood Group: "}</span>
              <span className="font-bold text-gray-900">{patient?.blood_group || "--"}</span>
            </div>
          </div>

          {/* Clinical Findings / Confirmed Diagnosis */}
          {diagnosisText && (
            <div className="border-l-4 border-teal-700 pl-3 py-0.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                {isBn ? "রোগ নির্ণয় / Clinical Impression:" : "Clinical Diagnosis / Impression:"}
              </span>
              <span className="text-sm font-bold text-gray-900">{diagnosisText}</span>
            </div>
          )}

          {/* Rx Medications */}
          <div className="space-y-3 pt-2">
            <div className="flex items-baseline gap-2 text-teal-900">
              <span className="font-serif italic text-2xl font-bold">℞</span>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                {isBn ? "ওষুধ তালিকা (Prescribed Medications):" : "Prescribed Medications:"}
              </span>
            </div>

            {prescriptionItems.length > 0 ? (
              <ol className="list-decimal list-inside space-y-3 pl-1">
                {prescriptionItems.map((item, idx) => (
                  <li key={idx} className="pb-2 border-b border-gray-100 last:border-b-0">
                    <span className="font-bold text-gray-900 text-sm">{item.drug}</span>
                    <div className="text-xs text-gray-700 pl-5 flex flex-wrap gap-x-4 gap-y-0.5 mt-0.5">
                      <span>
                        <strong>Dose:</strong> {item.dose}
                      </span>
                      <span>
                        <strong>Freq:</strong> {item.frequency}
                      </span>
                      <span>
                        <strong>Duration:</strong> {item.duration}
                      </span>
                      {item.instructions && (
                        <span>
                          <strong>Advice:</strong> {item.instructions}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-gray-400 italic pl-5">
                {isBn ? "কোনো ওষুধ প্রেসক্রাইব করা হয়নি" : "No medications prescribed"}
              </p>
            )}
          </div>

          {/* Ordered Investigations / Tests */}
          {testOrders.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                {isBn ? "প্রয়োজনীয় পরীক্ষা (Investigations Ordered):" : "Investigations / Diagnostic Tests:"}
              </span>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-800 pl-2">
                {testOrders.map((t, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{t.test_name}</span>
                    {t.instructions && <span className="text-gray-600"> — {t.instructions}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Doctor Clinical Advice / Notes */}
          {clinicalNotes && (
            <div className="space-y-1 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                {isBn ? "চিকিৎসকের সাধারণ পরামর্শ (Advice):" : "Doctor's Advice & Instructions:"}
              </span>
              <p className="text-xs text-gray-800 bg-gray-50 p-3 rounded-lg leading-relaxed whitespace-pre-wrap">
                {clinicalNotes}
              </p>
            </div>
          )}

          {/* Footer Signature & Disclaimer */}
          <div className="pt-12 flex justify-between items-end border-t border-gray-200 mt-8">
            <div className="text-2xs text-gray-400 max-w-xs space-y-0.5">
              <p>Decision support powered by HealthBridge 360.</p>
              <p>Generated under doctor validation. Valid with physician signature.</p>
            </div>

            <div className="text-center">
              <div className="w-48 border-b border-gray-400 mb-1" />
              <p className="text-xs font-bold text-gray-800">
                {doctor?.full_name || "Attending Physician"}
              </p>
              <p className="text-2xs text-gray-500">Registered Medical Practitioner</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
