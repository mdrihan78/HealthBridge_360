"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
  sortAccessor?: (row: T) => string | number | Date | null | undefined;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  pageSize?: number;
  emptyMessage?: string;
  mobileCardRender?: (row: T, index: number) => React.ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
  labels?: {
    page?: string;
    of?: string;
    total?: string;
    prev?: string;
    next?: string;
  };
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  pageSize = 10,
  emptyMessage = "No records found",
  mobileCardRender,
  onRowClick,
  className,
  labels = {
    page: "Page",
    of: "of",
    total: "total",
    prev: "Previous",
    next: "Next",
  },
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortKey, setSortKey] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

  // Sorting
  const sortedData = React.useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return data;

    return [...data].sort((a, b) => {
      const valA = col.sortAccessor ? col.sortAccessor(a) : a[sortKey];
      const valB = col.sortAccessor ? col.sortAccessor(b) : b[sortKey];

      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      if (typeof valA === "string" && typeof valB === "string") {
        return sortDir === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDir, columns]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const pageStart = (currentPage - 1) * pageSize;
  const paginatedData = React.useMemo(
    () => sortedData.slice(pageStart, pageStart + pageSize),
    [sortedData, pageStart, pageSize]
  );

  const handleSort = (key: string, sortable?: boolean) => {
    if (!sortable) return;
    if (sortKey === key) {
      if (sortDir === "asc") {
        setSortDir("desc");
      } else {
        setSortKey(null);
        setSortDir("asc");
      }
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(Math.min(Math.max(1, newPage), totalPages));
  };

  if (data.length === 0) {
    return (
      <Card className="border-dashed p-8 text-center">
        <div className="flex flex-col items-center justify-center text-muted-foreground">
          <Inbox className="size-10 mb-2 opacity-50" />
          <p className="text-sm font-medium">{emptyMessage}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Desktop Table View (≥ md) */}
      <div className={cn("overflow-hidden rounded-xl border border-border bg-card", mobileCardRender ? "hidden md:block" : "block")}>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "text-xs font-semibold text-muted-foreground select-none",
                    col.sortable && "cursor-pointer hover:text-foreground",
                    col.className
                  )}
                  onClick={() => handleSort(col.key, col.sortable)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="shrink-0">
                        {sortKey === col.key ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="size-3.5 text-primary" />
                          ) : (
                            <ArrowDown className="size-3.5 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 opacity-40" />
                        )}
                      </span>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((row, idx) => (
              <TableRow
                key={String(row.id || idx)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors",
                  onRowClick && "cursor-pointer hover:bg-muted/60"
                )}
              >
                {columns.map((col) => (
                  <TableCell key={col.key} className={cn("py-3 text-sm", col.className)}>
                    {col.cell ? col.cell(row) : String(row[col.key] ?? "—")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card Mode (< md) */}
      {mobileCardRender && (
        <div className="md:hidden space-y-3">
          {paginatedData.map((row, idx) => (
            <Card
              key={String(row.id || idx)}
              onClick={() => onRowClick?.(row)}
              className={cn(
                "overflow-hidden transition-all",
                onRowClick && "cursor-pointer active:scale-[0.99] hover:border-primary/50"
              )}
            >
              <CardContent className="p-4">
                {mobileCardRender(row, pageStart + idx)}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-muted-foreground">
          <div>
            <span>
              {labels.page} <strong className="text-foreground">{currentPage}</strong> {labels.of}{" "}
              <strong className="text-foreground">{totalPages}</strong> ({sortedData.length} {labels.total})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="min-h-[44px] min-w-[44px] sm:min-h-9 sm:min-w-0 px-3"
            >
              <ChevronLeft className="size-4 sm:mr-1" />
              <span className="hidden sm:inline">{labels.prev}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="min-h-[44px] min-w-[44px] sm:min-h-9 sm:min-w-0 px-3"
            >
              <span className="hidden sm:inline">{labels.next}</span>
              <ChevronRight className="size-4 sm:ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
