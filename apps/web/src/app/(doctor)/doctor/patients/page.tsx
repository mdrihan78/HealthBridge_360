"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Users, Search, ChevronRight, Calendar, HeartPulse } from "lucide-react";
import type { AllocatedPatientSummary } from "@/features/doctor/types";
import { getAllocatedPatients } from "@/features/doctor/api/doctor-api";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/env";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBanglaDigits } from "@/lib/i18n";

export default function DoctorPatientsDirectoryPage() {
  const locale = useLocale() as "bn" | "en";
  const isBn = locale === "bn";

  const [isLoading, setIsLoading] = React.useState(true);
  const [patients, setPatients] = React.useState<AllocatedPatientSummary[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    let isMounted = true;

    async function loadPatients() {
      setIsLoading(true);
      try {
        let doctorId = "doc-001";
        if (!isMockMode()) {
          const supabase = createClient();
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (session?.user) doctorId = session.user.id;
        }

        const list = await getAllocatedPatients(doctorId);
        if (isMounted) setPatients(list);
      } catch (err) {
        console.error("Failed to load patients:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPatients();

    return () => {
      isMounted = false;
    };
  }, []);

  const filtered = React.useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const q = searchQuery.toLowerCase().trim();
    return patients.filter((p) => {
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.area_name_en?.toLowerCase().includes(q) ||
        p.area_name_bn?.includes(q)
      );
    });
  }, [patients, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink-900 dark:text-ink-50">
            {isBn ? "বরাদ্দকৃত রোগীদের তালিকা" : "Allocated Patients Directory"}
          </h1>
          <p className="text-xs md:text-sm text-ink-500 mt-1">
            {isBn
              ? "যেসব রোগী আপনাকে তাদের প্রাথমিক বা পরামর্শক চিকিৎসক হিসেবে নির্বাচন করেছেন।"
              : "Patients who have selected you as their consulting physician."}
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-600/20 bg-card text-xs font-semibold shadow-2xs">
          <Users className="size-4 text-teal-600" />
          <span>
            {isBn
              ? `${formatBanglaDigits(patients.length)} জন নিবন্ধিত রোগী`
              : `${patients.length} Allocated Patients`}
          </span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isBn ? "নাম বা এলাকা দিয়ে রোগী খুঁজুন..." : "Search patients by name or area..."
          }
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-teal-600/20 bg-card text-sm focus:ring-2 focus:ring-teal-500/30"
        />
      </div>

      {/* Patients Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-ink-100/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <Link
              key={p.patient_id}
              href={`/doctor/patients/${p.patient_id}`}
              className="group p-5 rounded-2xl border border-teal-600/15 bg-card hover:border-teal-600 hover:bg-teal-50/20 dark:hover:bg-teal-950/20 shadow-2xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300 font-bold text-base">
                    {p.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-ink-900 dark:text-ink-50 group-hover:text-teal-700 transition-colors">
                      {p.full_name}
                    </h3>
                    <p className="text-xs text-ink-500">
                      {isBn ? `${formatBanglaDigits(p.age)} বছর` : `${p.age} yrs`},{" "}
                      {p.sex === "male"
                        ? isBn
                          ? "পুরুষ"
                          : "Male"
                        : p.sex === "female"
                        ? isBn
                          ? "মহিলা"
                          : "Female"
                        : p.sex}
                      {p.blood_group && ` • Blood: ${p.blood_group}`}
                    </p>
                  </div>
                </div>

                <div className="flex size-8 items-center justify-center rounded-lg bg-ink-100 group-hover:bg-teal-600 group-hover:text-white transition-all text-ink-400">
                  <ChevronRight className="size-4" />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between text-xs text-ink-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-ink-400" />
                  <span>
                    {isBn ? "সর্বশেষ ভিজিট:" : "Last visit:"}{" "}
                    {p.last_visit_date || (isBn ? "আজকের কেস" : "Recent")}
                  </span>
                </div>

                {p.chronic_conditions_count > 0 && (
                  <div className="flex items-center gap-1 text-teal-700 dark:text-teal-400 font-medium">
                    <HeartPulse className="size-3.5" />
                    <span>
                      {isBn
                        ? `${formatBanglaDigits(p.chronic_conditions_count)}টি ক্রনিক রোগ`
                        : `${p.chronic_conditions_count} chronic`}
                    </span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={isBn ? "কোনো রোগী পাওয়া যায়নি" : "No Patients Found"}
          description={
            isBn
              ? "আপনার অনুসন্ধানের সাথে মিলে এমন কোনো রোগী নেই।"
              : "No allocated patients match your search criteria."
          }
        />
      )}
    </div>
  );
}
