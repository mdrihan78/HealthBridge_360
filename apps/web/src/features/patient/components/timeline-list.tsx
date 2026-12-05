"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  FileText,
  Stethoscope,
  Pill,
  Microscope,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TimelineEvent, TimelineEventType } from "../types";
import { useLocale } from "next-intl";

export interface TimelineListProps {
  events: TimelineEvent[];
  className?: string;
}

export function TimelineList({ events, className = "" }: TimelineListProps) {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [activeFilter, setActiveFilter] = React.useState<"all" | TimelineEventType>("all");

  const filteredEvents = React.useMemo(() => {
    if (activeFilter === "all") return events;
    return events.filter((e) => e.type === activeFilter);
  }, [events, activeFilter]);

  const getEventIcon = (type: TimelineEventType) => {
    switch (type) {
      case "visit":
        return <Stethoscope className="h-4 w-4" />;
      case "document":
        return <FileText className="h-4 w-4" />;
      case "prescription":
        return <Pill className="h-4 w-4" />;
      case "test_order":
        return <Microscope className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const filterButtons: Array<{ key: "all" | TimelineEventType; labelEn: string; labelBn: string }> = [
    { key: "all", labelEn: "All Timeline", labelBn: "সব ঘটনা" },
    { key: "visit", labelEn: "Doctor Visits", labelBn: "ডাক্তারের ভিজিট" },
    { key: "record_entry", labelEn: "Health Entries", labelBn: "রেকর্ড এন্ট্রি" },
    { key: "document", labelEn: "Documents", labelBn: "ডকুমেন্টস" },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1 mr-1" />
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setActiveFilter(btn.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilter === btn.key
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {isBn ? btn.labelBn : btn.labelEn}
          </button>
        ))}
      </div>

      {/* Timeline Stream */}
      {filteredEvents.length === 0 ? (
        <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            {isBn ? "কোনো ঘটনা পাওয়া যায়নি" : "No timeline events recorded"}
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-teal-100 dark:before:bg-teal-950">
          <AnimatePresence mode="popLayout">
            {filteredEvents.map((evt, idx) => {
              const formattedDate = new Date(evt.date).toLocaleDateString(
                isBn ? "bn-BD" : "en-US",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }
              );

              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                  className="relative group"
                >
                  {/* Timeline Node Dot */}
                  <div
                    className={`absolute -left-6 sm:-left-8 top-1.5 h-6 w-6 rounded-full flex items-center justify-center text-white shadow-sm border-2 border-white dark:border-slate-900 ${
                      evt.type === "visit"
                        ? "bg-teal-600"
                        : evt.type === "document"
                        ? "bg-amber-500"
                        : "bg-slate-700"
                    }`}
                  >
                    <span className="scale-75">{getEventIcon(evt.type)}</span>
                  </div>

                  {/* Card Content */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-teal-300 dark:hover:border-teal-800 transition-all">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-slate-500">
                            {formattedDate}
                          </span>
                          {evt.badgeLabel && (
                            <Badge
                              variant={evt.badgeVariant || "outline"}
                              className="text-[10px] px-1.5 py-0 capitalize"
                            >
                              {evt.badgeLabel}
                            </Badge>
                          )}
                          {evt.source === "doctor" && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300 px-1.5 py-0"
                            >
                              {isBn ? "ডাক্তার যোগ করেছেন" : "By Doctor"}
                            </Badge>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {evt.title}
                        </h4>
                        {evt.subtitle && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {evt.subtitle}
                          </p>
                        )}
                        {typeof evt.details === "string" && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 pt-1 border-t border-slate-100 dark:border-slate-800 mt-2">
                            {evt.details}
                          </p>
                        )}
                      </div>

                      {evt.linkHref && (
                        <Link
                          href={evt.linkHref}
                          className="h-8 w-8 rounded-lg text-slate-400 group-hover:text-teal-600 group-hover:bg-teal-50 dark:group-hover:bg-teal-950 flex items-center justify-center shrink-0 transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
