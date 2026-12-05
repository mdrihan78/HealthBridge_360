"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, type DataTableColumn } from "./data-table";
import { StatusBadge } from "./status-badge";
import type { UserDirectoryItem } from "../types";

interface UsersClientProps {
  initialUsers: UserDirectoryItem[];
  locale: string;
}

export function UsersClient({ initialUsers, locale }: UsersClientProps) {
  const t = useTranslations("admin.users");
  const isBn = locale === "bn";

  const [users] = React.useState<UserDirectoryItem[]>(initialUsers);
  const [selectedRole, setSelectedRole] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredUsers = React.useMemo(() => {
    return users.filter((u) => {
      if (selectedRole !== "all" && u.role !== selectedRole) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    });
  }, [users, selectedRole, searchQuery]);

  const columns: DataTableColumn<UserDirectoryItem>[] = [
    {
      key: "fullName",
      header: t("table.user"),
      sortable: true,
      cell: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs uppercase">
            {u.fullName.charAt(0) || "U"}
          </div>
          <div>
            <p className="font-semibold text-foreground">{u.fullName}</p>
            <p className="text-xs text-muted-foreground font-mono">{u.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: t("table.email"),
      sortable: true,
      cell: (u) => (
        <span className="text-xs sm:text-sm text-foreground">{u.email}</span>
      ),
    },
    {
      key: "role",
      header: t("table.role"),
      sortable: true,
      cell: (u) => (
        <StatusBadge
          status={u.role}
          label={
            u.role === "doctor"
              ? isBn
                ? "চিকিৎসক"
                : "Doctor"
              : u.role === "admin"
              ? isBn
                ? "অ্যাডমিন"
                : "Admin"
              : isBn
              ? "রোগী"
              : "Patient"
          }
        />
      ),
    },
    {
      key: "createdAt",
      header: t("table.joined"),
      sortable: true,
      cell: (u) => (
        <span className="text-xs text-muted-foreground">
          {new Date(u.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "lastSignInAt",
      header: t("table.status"),
      sortable: true,
      cell: (u) => (
        <span className="text-xs text-muted-foreground">
          {u.lastSignInAt
            ? new Date(u.lastSignInAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : isBn
            ? "সক্রিয়"
            : "Active"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Platform Security Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs text-xs sm:text-sm">
        <ShieldAlert className="size-5 shrink-0 text-primary mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            {isBn ? "নিরাপত্তা নীতি নির্দেশিকা" : "Access Control Policy"}
          </p>
          <p className="text-xs text-muted-foreground">{t("adminNotice")}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <Tabs
          value={selectedRole}
          onValueChange={setSelectedRole}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid grid-cols-4 w-full sm:w-auto h-11">
            <TabsTrigger value="all" className="text-xs">
              {t("tabs.all")}
            </TabsTrigger>
            <TabsTrigger value="patient" className="text-xs">
              {t("tabs.patient")}
            </TabsTrigger>
            <TabsTrigger value="doctor" className="text-xs">
              {t("tabs.doctor")}
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-xs">
              {t("tabs.admin")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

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

      {/* Data Table & 390px Mobile Card Mode */}
      <DataTable
        data={filteredUsers}
        columns={columns}
        pageSize={10}
        mobileCardRender={(u) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs uppercase">
                  {u.fullName.charAt(0) || "U"}
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">{u.fullName}</h4>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <StatusBadge
                status={u.role}
                label={
                  u.role === "doctor"
                    ? isBn
                      ? "চিকিৎসক"
                      : "Doctor"
                    : u.role === "admin"
                    ? isBn
                      ? "অ্যাডমিন"
                      : "Admin"
                    : isBn
                    ? "রোগী"
                    : "Patient"
                }
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
              <span>
                {isBn ? "যোগদান:" : "Joined:"}{" "}
                {new Date(u.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="font-mono text-[11px] truncate max-w-[140px]">
                {u.id}
              </span>
            </div>
          </div>
        )}
      />
    </div>
  );
}
