"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Users,
  UserCheck,
  Clock,
  XCircle,
  Activity,
  AlertOctagon,
  FileText,
  AlertTriangle,
  GitFork,
  Shield,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AdminOverviewStats, WeeklyCaseTrend, PendingItem } from "../types";

interface OverviewClientProps {
  stats: AdminOverviewStats;
  weeklyTrends: WeeklyCaseTrend[];
  pendingItems: PendingItem[];
  locale: string;
}

export function OverviewClient({
  stats,
  weeklyTrends,
  pendingItems,
  locale,
}: OverviewClientProps) {
  const t = useTranslations("admin.overview");
  const isBn = locale === "bn";

  // Brand colors from CONTRACT §12: Sun Amber #E8A200, Red #D93636, Green #1E9E5A
  const AMBER_500 = "#E8A200";
  const RED_600 = "#D93636";
  const GREEN_600 = "#1E9E5A";

  const quickLinks = [
    {
      title: t("quickLinks.doctors"),
      description: t("quickLinks.doctorsDesc"),
      href: "/admin/doctors",
      icon: UserCheck,
      badge: stats.pendingDoctorCount > 0 ? `${stats.pendingDoctorCount}` : undefined,
    },
    {
      title: t("quickLinks.users"),
      description: t("quickLinks.usersDesc"),
      href: "/admin/users",
      icon: Users,
    },
    {
      title: t("quickLinks.audit"),
      description: t("quickLinks.auditDesc"),
      href: "/admin/audit",
      icon: Shield,
    },
    {
      title: t("quickLinks.rules"),
      description: t("quickLinks.rulesDesc"),
      href: "/admin/rules",
      icon: AlertOctagon,
    },
    {
      title: t("quickLinks.outbreaks"),
      description: t("quickLinks.outbreaksDesc"),
      href: "/admin/outbreaks",
      icon: AlertTriangle,
    },
    {
      title: t("quickLinks.questionTree"),
      description: t("quickLinks.questionTreeDesc"),
      href: "/admin/question-tree",
      icon: GitFork,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title={t("stats.patients")}
          value={stats.patientCount.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "সক্রিয় রোগী প্রোফাইল" : "Active verified patients"}
          icon={Users}
        />
        <StatCard
          title={t("stats.approvedDoctors")}
          value={stats.approvedDoctorCount.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "অনুমোদিত প্র্যাকটিশনার" : "Credentialed clinicians"}
          icon={UserCheck}
        />
        <StatCard
          title={t("stats.pendingDoctors")}
          value={stats.pendingDoctorCount.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "যাচাইয়ের অপেক্ষায়" : "Awaiting verification"}
          icon={Clock}
          trend={
            stats.pendingDoctorCount > 0
              ? { value: isBn ? "কার্যক্রম আবশ্যক" : "Action required", isPositive: false }
              : undefined
          }
        />
        <StatCard
          title={t("stats.casesThisWeek")}
          value={stats.casesThisWeek.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "চলতি সপ্তাহের পরামর্শ" : "Triage consultations"}
          icon={Activity}
        />
        <StatCard
          title={t("stats.redCasesThisWeek")}
          value={stats.redCasesThisWeek.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "জরুরি বিভাগে রেফারেল" : "Emergency ward referrals"}
          icon={AlertOctagon}
          className="border-destructive/30 bg-destructive/5"
        />
        <StatCard
          title={t("stats.documentsProcessed")}
          value={stats.documentsProcessed.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "এআই প্রেসক্রিপশন ও রিপোর্ট" : "AI summaries extracted"}
          icon={FileText}
        />
        <StatCard
          title={t("stats.rejectedDoctors")}
          value={stats.rejectedDoctorCount.toLocaleString(isBn ? "bn-BD" : "en-US")}
          description={isBn ? "বাতিলকৃত আবেদন" : "Unverified registrations"}
          icon={XCircle}
        />
      </div>

      {/* 2. Chart & Pending Items Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 8-Week Cases Chart (2 Columns) */}
        <Card className="lg:col-span-2 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-bold">
              {t("chart.title")}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {t("chart.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyTrends}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 12, fill: "currentColor" }}
                    tickLine={false}
                    axisLine={{ stroke: "currentColor", opacity: 0.2 }}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "currentColor" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      color: "var(--foreground)",
                    }}
                    cursor={{ fill: "currentColor", opacity: 0.05 }}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ paddingBottom: "12px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="greenCases"
                    name={t("chart.green")}
                    fill={GREEN_600}
                    stackId="a"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="yellowCases"
                    name={t("chart.yellow")}
                    fill={AMBER_500}
                    stackId="a"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="redCases"
                    name={t("chart.red")}
                    fill={RED_600}
                    stackId="a"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground italic">
              {isBn
                ? "স্বীকৃতি: প্রশাসনিক ব্যবহারকারী কখনো কোনো রোগীর ব্যক্তিগত ক্লিনিক্যাল তথ্য দেখতে পারবেন না।"
                : "Notice: Patient clinical data is strictly confidential and never displayed to administrative roles."}
            </p>
          </CardContent>
        </Card>

        {/* Pending Action Items (1 Column) */}
        <Card className="shadow-xs flex flex-col">
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base sm:text-lg font-bold">
                  {t("pending.title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("pending.subtitle")}
                </CardDescription>
              </div>
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {pendingItems.length}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-auto divide-y divide-border/60">
            {pendingItems.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                {t("pending.empty")}
              </div>
            ) : (
              pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 transition-colors hover:bg-muted/40 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {item.type === "doctor_approval" ? (
                        <UserCheck className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <AlertTriangle className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                      )}
                      <h4 className="text-xs sm:text-sm font-semibold truncate text-foreground">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {item.subtitle}
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString(
                        isBn ? "bn-BD" : "en-US",
                        { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
                      )}
                    </span>
                  </div>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="shrink-0 min-h-[36px] text-xs font-medium"
                  >
                    <Link href={item.href}>
                      {t("pending.review")}
                      <ArrowRight className="ml-1 size-3" />
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 3. Quick Links Hub */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold tracking-tight uppercase text-muted-foreground">
          {t("quickLinks.title")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((ql) => {
            const Icon = ql.icon;
            return (
              <Link
                key={ql.href}
                href={ql.href}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/50 hover:shadow-sm active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" />
                  </div>
                  {ql.badge && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                      {ql.badge}
                    </span>
                  )}
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
                    {ql.title}
                    <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </h4>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ql.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
