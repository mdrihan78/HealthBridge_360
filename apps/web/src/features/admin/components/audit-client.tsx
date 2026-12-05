"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search, FileCode } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable, type DataTableColumn } from "./data-table";
import type { AuditLogItem } from "../types";

interface AuditClientProps {
  initialLogs: AuditLogItem[];
  locale: string;
}

export function AuditClient({ initialLogs, locale }: AuditClientProps) {
  const t = useTranslations("admin.audit");
  const isBn = locale === "bn";

  const [logs] = React.useState<AuditLogItem[]>(initialLogs);
  const [selectedAction, setSelectedAction] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Diff inspection modal state
  const [selectedLog, setSelectedLog] = React.useState<AuditLogItem | null>(null);
  const [isDiffOpen, setIsDiffOpen] = React.useState(false);

  // Available unique actions for filter chips
  const actionOptions = React.useMemo(() => {
    const set = new Set(logs.map((l) => l.action));
    return Array.from(set);
  }, [logs]);

  const filteredLogs = React.useMemo(() => {
    return logs.filter((log) => {
      if (selectedAction !== "all" && log.action !== selectedAction) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.entity.toLowerCase().includes(q) ||
        (log.entityId && log.entityId.toLowerCase().includes(q)) ||
        (log.actorName && log.actorName.toLowerCase().includes(q)) ||
        (log.actorEmail && log.actorEmail.toLowerCase().includes(q))
      );
    });
  }, [logs, selectedAction, searchQuery]);

  const handleInspect = (log: AuditLogItem) => {
    setSelectedLog(log);
    setIsDiffOpen(true);
  };

  const columns: DataTableColumn<AuditLogItem>[] = [
    {
      key: "createdAt",
      header: t("table.timestamp"),
      sortable: true,
      cell: (log) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {new Date(log.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "actorName",
      header: t("table.actor"),
      sortable: true,
      cell: (log) => (
        <div className="space-y-0.5 max-w-[180px]">
          <p className="text-xs font-semibold text-foreground truncate">
            {log.actorName || "Admin"}
          </p>
          <p className="text-[11px] text-muted-foreground truncate">
            {log.actorEmail || log.actorId}
          </p>
        </div>
      ),
    },
    {
      key: "action",
      header: t("table.action"),
      sortable: true,
      cell: (log) => (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800">
          {log.action}
        </span>
      ),
    },
    {
      key: "entity",
      header: t("table.entity"),
      sortable: true,
      cell: (log) => (
        <div className="text-xs">
          <span className="font-medium text-foreground">{log.entity}</span>
          {log.entityId && (
            <p className="text-[11px] text-muted-foreground font-mono truncate max-w-[160px]">
              {log.entityId}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "diff",
      header: t("table.diff"),
      cell: (log) => {
        const diffKeys = Object.keys(log.diff || {});
        return (
          <div className="text-xs text-muted-foreground max-w-[200px] truncate">
            {diffKeys.length > 0 ? (
              <span>Fields: {diffKeys.join(", ")}</span>
            ) : (
              <span>State snapshot logged</span>
            )}
          </div>
        );
      },
    },
    {
      key: "inspect",
      header: "",
      className: "text-right",
      cell: (log) => (
        <Button
          size="sm"
          variant="outline"
          className="min-h-[36px] text-xs font-medium gap-1"
          onClick={(e) => {
            e.stopPropagation();
            handleInspect(log);
          }}
        >
          <FileCode className="size-3.5 text-primary" />
          <span>{t("table.inspect")}</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Search & Action Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Action Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <Button
              type="button"
              variant={selectedAction === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedAction("all")}
              className="text-xs h-9 min-h-[36px]"
            >
              {t("filters.allActions")}
            </Button>
            {actionOptions.map((act) => (
              <Button
                key={act}
                type="button"
                variant={selectedAction === act ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedAction(act)}
                className="text-xs h-9 min-h-[36px] font-mono"
              >
                {act}
              </Button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("search")}
            className="pl-9 min-h-[44px] text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Main Table & Mobile Cards */}
      <DataTable
        data={filteredLogs}
        columns={columns}
        pageSize={10}
        onRowClick={(log) => handleInspect(log)}
        mobileCardRender={(log) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800">
                {log.action}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {new Date(log.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="text-xs text-muted-foreground space-y-0.5">
              <p>
                <strong className="text-foreground">{isBn ? "বিষয়:" : "Entity:"}</strong>{" "}
                {log.entity} {log.entityId && `(${log.entityId})`}
              </p>
              <p>
                <strong className="text-foreground">{isBn ? "কর্তা:" : "Actor:"}</strong>{" "}
                {log.actorName || log.actorId}
              </p>
            </div>
            <div className="pt-2 flex justify-end border-t border-border/50">
              <Button
                size="sm"
                variant="outline"
                className="min-h-[36px] text-xs font-medium gap-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleInspect(log);
                }}
              >
                <FileCode className="size-3.5 text-primary" />
                <span>{t("table.inspect")}</span>
              </Button>
            </div>
          </div>
        )}
      />

      {/* JSON Diff Inspection Dialog */}
      <Dialog open={isDiffOpen} onOpenChange={setIsDiffOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedLog && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                    {selectedLog.action}
                  </span>
                  <DialogTitle className="text-base sm:text-lg font-bold">
                    {t("diffModal.title")}
                  </DialogTitle>
                </div>
                <DialogDescription className="text-xs text-muted-foreground">
                  {t("diffModal.subtitle")} · Entity:{" "}
                  <code className="text-foreground font-semibold">{selectedLog.entity}</code>{" "}
                  {selectedLog.entityId && `(${selectedLog.entityId})`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-2 text-xs sm:text-sm">
                {/* Meta details */}
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-3 border border-border text-xs">
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      {t("table.actor")}
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedLog.actorName || selectedLog.actorId}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      {t("table.timestamp")}
                    </span>
                    <span className="text-foreground">
                      {new Date(selectedLog.createdAt).toLocaleString(
                        isBn ? "bn-BD" : "en-US"
                      )}
                    </span>
                  </div>
                </div>

                {/* Diff Comparison if before/after exists */}
                {selectedLog.diff &&
                (selectedLog.diff.before || selectedLog.diff.after) ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Before State */}
                    <div className="space-y-1.5 rounded-xl border border-rose-200 bg-rose-50/40 p-3 dark:border-rose-950 dark:bg-rose-950/20">
                      <h5 className="font-bold text-xs text-rose-700 dark:text-rose-400">
                        {t("diffModal.before")}
                      </h5>
                      <pre className="overflow-x-auto text-[11px] font-mono text-foreground/90 p-2 rounded-lg bg-background/80 border border-border/50">
                        {JSON.stringify(selectedLog.diff.before || {}, null, 2)}
                      </pre>
                    </div>

                    {/* After State */}
                    <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-950 dark:bg-emerald-950/20">
                      <h5 className="font-bold text-xs text-emerald-700 dark:text-emerald-400">
                        {t("diffModal.after")}
                      </h5>
                      <pre className="overflow-x-auto text-[11px] font-mono text-foreground/90 p-2 rounded-lg bg-background/80 border border-border/50">
                        {JSON.stringify(selectedLog.diff.after || {}, null, 2)}
                      </pre>
                    </div>
                  </div>
                ) : null}

                {/* Raw JSON Tree */}
                <div className="space-y-1.5">
                  <h5 className="font-bold text-xs text-foreground">
                    {t("diffModal.raw")}
                  </h5>
                  <pre className="overflow-x-auto rounded-xl border border-border bg-muted/60 p-3 font-mono text-[11px] text-foreground leading-relaxed max-h-60">
                    {JSON.stringify(selectedLog.diff, null, 2)}
                  </pre>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
