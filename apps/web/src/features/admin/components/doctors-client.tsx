"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Stethoscope,
  Lock,
  RotateCcw,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { DataTable, type DataTableColumn } from "./data-table";
import { StatusBadge } from "./status-badge";
import { ConfirmDialog } from "./confirm-dialog";
import {
  approveDoctor,
  rejectDoctor,
  revokeDoctor,
  getDoctorNidUrl,
} from "../api/admin-client";
import type { DoctorApprovalItem } from "../types";

interface DoctorsClientProps {
  initialDoctors: DoctorApprovalItem[];
  adminId: string;
  locale: string;
}

export function DoctorsClient({
  initialDoctors,
  adminId,
  locale,
}: DoctorsClientProps) {
  const t = useTranslations("admin.doctors");
  const isBn = locale === "bn";
  const searchParams = useSearchParams();

  const [doctors, setDoctors] = React.useState<DoctorApprovalItem[]>(initialDoctors);
  const [selectedTab, setSelectedTab] = React.useState<string>(
    searchParams.get("status") || "pending"
  );
  const [searchQuery, setSearchQuery] = React.useState("");

  const urlDoctorId = searchParams.get("id");
  const initialSelected = React.useMemo(() => {
    if (!urlDoctorId) return null;
    return initialDoctors.find((d) => d.id === urlDoctorId) || null;
  }, [urlDoctorId, initialDoctors]);

  // Drawer state
  const [selectedDoctor, setSelectedDoctor] = React.useState<DoctorApprovalItem | null>(initialSelected);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(!!initialSelected);
  const [nidUrl, setNidUrl] = React.useState<string | null>(initialSelected?.nidPhotoUrl || null);
  const [isNidBlurred, setIsNidBlurred] = React.useState(true);

  // Verification Checklist State
  const [isBmdcVerified, setIsBmdcVerified] = React.useState(initialSelected?.status === "approved");
  const [isNidVerified, setIsNidVerified] = React.useState(initialSelected?.status === "approved");

  // Dialog states
  const [actionLoading, setActionLoading] = React.useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = React.useState(false);
  const [rejectionReason, setRejectionReason] = React.useState("");
  const [rejectError, setRejectError] = React.useState("");

  const [revokeDialogOpen, setRevokeDialogOpen] = React.useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = React.useState(false);

  const handleOpenReview = (doc: DoctorApprovalItem) => {
    setSelectedDoctor(doc);
    setIsNidBlurred(true);
    setIsBmdcVerified(doc.status === "approved");
    setIsNidVerified(doc.status === "approved");
    setIsDrawerOpen(true);

    if (doc.nidPhotoPath && !doc.nidPhotoUrl) {
      void getDoctorNidUrl(doc.nidPhotoPath).then((url) => {
        setNidUrl(url || doc.nidPhotoUrl || null);
      });
    } else {
      setNidUrl(doc.nidPhotoUrl || null);
    }
  };

  const handleApprove = async () => {
    if (!selectedDoctor) return;
    try {
      setActionLoading(true);
      const res = await approveDoctor(selectedDoctor.id, adminId);
      if (res.success) {
        const updated = doctors.map((d) =>
          d.id === selectedDoctor.id
            ? { ...d, status: "approved" as const, reviewedBy: adminId, reviewedAt: new Date().toISOString() }
            : d
        );
        setDoctors(updated);
        setSelectedDoctor((prev) => (prev ? { ...prev, status: "approved" } : null));
        setApproveDialogOpen(false);
        setIsDrawerOpen(false);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedDoctor) return;
    if (!rejectionReason.trim()) {
      setRejectError(isBn ? "বাতিলের কারণ উল্লেখ করা আবশ্যক" : "Rejection reason is required");
      return;
    }

    try {
      setActionLoading(true);
      const res = await rejectDoctor(selectedDoctor.id, adminId, rejectionReason);
      if (res.success) {
        const updated = doctors.map((d) =>
          d.id === selectedDoctor.id
            ? {
                ...d,
                status: "rejected" as const,
                rejectionReason,
                reviewedBy: adminId,
                reviewedAt: new Date().toISOString(),
              }
            : d
        );
        setDoctors(updated);
        setSelectedDoctor((prev) =>
          prev ? { ...prev, status: "rejected", rejectionReason } : null
        );
        setRejectDialogOpen(false);
        setIsDrawerOpen(false);
        setRejectionReason("");
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevoke = async () => {
    if (!selectedDoctor) return;
    try {
      setActionLoading(true);
      const res = await revokeDoctor(selectedDoctor.id, adminId);
      if (res.success) {
        const updated = doctors.map((d) =>
          d.id === selectedDoctor.id
            ? { ...d, status: "rejected" as const, reviewedBy: adminId, reviewedAt: new Date().toISOString() }
            : d
        );
        setDoctors(updated);
        setSelectedDoctor((prev) => (prev ? { ...prev, status: "rejected" } : null));
        setRevokeDialogOpen(false);
        setIsDrawerOpen(false);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered doctors
  const filteredDoctors = React.useMemo(() => {
    return doctors.filter((doc) => {
      const matchesTab =
        selectedTab === "all" ? true : doc.status === selectedTab;

      if (!matchesTab) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        doc.fullName.toLowerCase().includes(q) ||
        doc.bmdcNumber.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.hospital.toLowerCase().includes(q)
      );
    });
  }, [doctors, selectedTab, searchQuery]);

  // Desktop Table Columns
  const columns: DataTableColumn<DoctorApprovalItem>[] = [
    {
      key: "fullName",
      header: t("table.doctor"),
      sortable: true,
      cell: (doc) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">{doc.fullName}</p>
          <p className="text-xs text-muted-foreground">{doc.email}</p>
        </div>
      ),
    },
    {
      key: "bmdcNumber",
      header: t("table.bmdc"),
      sortable: true,
      cell: (doc) => (
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-foreground">
          {doc.bmdcNumber || "—"}
        </span>
      ),
    },
    {
      key: "specialty",
      header: t("table.specialtyHospital"),
      sortable: true,
      cell: (doc) => (
        <div className="space-y-0.5 max-w-[260px]">
          <p className="font-medium text-foreground truncate">{doc.specialty}</p>
          <p className="text-xs text-muted-foreground truncate">{doc.hospital}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: t("table.status"),
      sortable: true,
      cell: (doc) => (
        <StatusBadge
          status={doc.status}
          label={
            doc.status === "approved"
              ? isBn
                ? "অনুমোদিত"
                : "Approved"
              : doc.status === "pending"
              ? isBn
                ? "অপেক্ষমাণ"
                : "Pending"
              : isBn
              ? "বাতিল"
              : "Rejected"
          }
        />
      ),
    },
    {
      key: "createdAt",
      header: t("table.submitted"),
      sortable: true,
      cell: (doc) => (
        <span className="text-xs text-muted-foreground">
          {new Date(doc.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "actions",
      header: t("table.actions"),
      className: "text-right",
      cell: (doc) => (
        <Button
          size="sm"
          variant="outline"
          className="min-h-[36px] text-xs font-medium"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenReview(doc);
          }}
        >
          {t("actions.review")}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Filters & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid grid-cols-4 w-full sm:w-auto h-11">
            <TabsTrigger value="pending" className="text-xs">
              {t("tabs.pending")}
            </TabsTrigger>
            <TabsTrigger value="approved" className="text-xs">
              {t("tabs.approved")}
            </TabsTrigger>
            <TabsTrigger value="rejected" className="text-xs">
              {t("tabs.rejected")}
            </TabsTrigger>
            <TabsTrigger value="all" className="text-xs">
              {t("tabs.all")}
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

      {/* Main Table / Mobile Cards */}
      <DataTable
        data={filteredDoctors}
        columns={columns}
        pageSize={8}
        onRowClick={(doc) => handleOpenReview(doc)}
        mobileCardRender={(doc) => (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold text-sm text-foreground">{doc.fullName}</h4>
                <p className="text-xs text-muted-foreground">{doc.email}</p>
              </div>
              <StatusBadge
                status={doc.status}
                label={
                  doc.status === "approved"
                    ? isBn
                      ? "অনুমোদিত"
                      : "Approved"
                    : doc.status === "pending"
                    ? isBn
                      ? "অপেক্ষমাণ"
                      : "Pending"
                    : isBn
                    ? "বাতিল"
                    : "Rejected"
                }
              />
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">BMDC:</strong> {doc.bmdcNumber}
              </p>
              <p className="truncate">
                <strong className="text-foreground">{doc.specialty}</strong> · {doc.hospital}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-border/50">
              <span className="text-[11px] text-muted-foreground">
                {new Date(doc.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <Button
                size="sm"
                variant="outline"
                className="min-h-[40px] text-xs font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenReview(doc);
                }}
              >
                {t("actions.review")}
              </Button>
            </div>
          </div>
        )}
      />

      {/* Detail Drawer (Sheet) */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl overflow-y-auto p-6 space-y-6"
        >
          {selectedDoctor && (
            <>
              <SheetHeader className="text-left border-b border-border pb-4">
                <div className="flex items-center justify-between gap-2">
                  <SheetTitle className="text-lg sm:text-xl font-bold">
                    {selectedDoctor.fullName}
                  </SheetTitle>
                  <StatusBadge
                    status={selectedDoctor.status}
                    label={
                      selectedDoctor.status === "approved"
                        ? isBn
                          ? "অনুমোদিত"
                          : "Approved"
                        : selectedDoctor.status === "pending"
                        ? isBn
                          ? "অপেক্ষমাণ"
                          : "Pending"
                        : isBn
                        ? "বাতিল"
                        : "Rejected"
                    }
                  />
                </div>
                <SheetDescription className="text-xs text-muted-foreground">
                  {t("drawer.subtitle")}
                </SheetDescription>
              </SheetHeader>

              {/* Doctor Details Grid */}
              <div className="space-y-4 text-xs sm:text-sm">
                <h4 className="font-bold text-foreground flex items-center gap-2">
                  <Stethoscope className="size-4 text-primary" />
                  {t("drawer.personal")}
                </h4>
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 border border-border">
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      {t("drawer.email")}
                    </span>
                    <span className="font-medium text-foreground break-all">
                      {selectedDoctor.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      BMDC Number
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {selectedDoctor.bmdcNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      {t("drawer.specialty")}
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedDoctor.specialty}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      {t("drawer.gender")}
                    </span>
                    <span className="capitalize font-medium text-foreground">
                      {selectedDoctor.gender || "—"}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground block text-[11px]">
                      {t("drawer.hospital")}
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedDoctor.hospital}
                    </span>
                  </div>
                  {selectedDoctor.chamberAddress && (
                    <div className="col-span-2">
                      <span className="text-muted-foreground block text-[11px]">
                        {t("drawer.chamber")}
                      </span>
                      <span className="text-foreground">
                        {selectedDoctor.chamberAddress}
                      </span>
                    </div>
                  )}
                  {selectedDoctor.bio && (
                    <div className="col-span-2">
                      <span className="text-muted-foreground block text-[11px]">
                        {t("drawer.bio")}
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {selectedDoctor.bio}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Rejection Reason if already rejected */}
              {selectedDoctor.status === "rejected" && selectedDoctor.rejectionReason && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-xs space-y-1">
                  <p className="font-bold text-destructive flex items-center gap-1.5">
                    <XCircle className="size-4" />
                    {isBn ? "বাতিলের কারণ:" : "Rejection Reason:"}
                  </p>
                  <p className="text-foreground/90">{selectedDoctor.rejectionReason}</p>
                </div>
              )}

              {/* NID Photo with "Blur until clicked" Privacy Overlay */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs sm:text-sm text-foreground flex items-center gap-2">
                    <Lock className="size-4 text-primary" />
                    {t("drawer.nidTitle")}
                  </h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsNidBlurred(!isNidBlurred)}
                    className="text-xs h-8 gap-1.5"
                  >
                    {isNidBlurred ? (
                      <>
                        <Eye className="size-3.5" />
                        <span>{isBn ? "স্পষ্ট করুন" : "Unblur"}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-3.5" />
                        <span>{isBn ? "ব্লার করুন" : "Blur"}</span>
                      </>
                    )}
                  </Button>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-border bg-muted/60 min-h-[220px] flex items-center justify-center">
                  {nidUrl ? (
                    <div className="w-full flex justify-center p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={nidUrl}
                        alt="Doctor National ID"
                        className="max-h-56 rounded-lg object-contain transition-all duration-300"
                        style={{
                          filter: isNidBlurred ? "blur(12px)" : "none",
                        }}
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground p-6 text-center">
                      {isBn ? "কোনো এনআইডি ছবি আপলোড করা হয়নি" : "No NID document attached"}
                    </p>
                  )}

                  {isNidBlurred && nidUrl && (
                    <button
                      type="button"
                      onClick={() => setIsNidBlurred(false)}
                      className="absolute inset-0 bg-background/50 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-opacity hover:bg-background/40"
                    >
                      <div className="rounded-full bg-primary/10 p-3 text-primary mb-2 shadow-xs">
                        <Lock className="size-6" />
                      </div>
                      <span className="text-xs font-bold text-foreground">
                        {t("drawer.nidBlurNotice")}
                      </span>
                      <span className="text-[11px] text-muted-foreground mt-0.5">
                        {t("drawer.nidClickToView")}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* BMDC External Search Link & Verification Checklist */}
              <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/50 p-4 dark:border-teal-900/60 dark:bg-teal-950/20">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs sm:text-sm text-foreground flex items-center gap-1.5">
                    <ShieldCheck className="size-4 text-teal-600 dark:text-teal-400" />
                    {isBn ? "সনদ যাচাই চেকলিস্ট" : "Verification Checklist"}
                  </h4>
                  <a
                    href="https://bmdc.org.bd/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline min-h-[36px]"
                  >
                    <span>{t("drawer.bmdcSearchLink")}</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="bmdc-check"
                      checked={isBmdcVerified}
                      onCheckedChange={(c) => setIsBmdcVerified(!!c)}
                    />
                    <Label
                      htmlFor="bmdc-check"
                      className="text-xs font-medium cursor-pointer"
                    >
                      {t("drawer.bmdcCheck")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="nid-check"
                      checked={isNidVerified}
                      onCheckedChange={(c) => setIsNidVerified(!!c)}
                    />
                    <Label
                      htmlFor="nid-check"
                      className="text-xs font-medium cursor-pointer"
                    >
                      {t("drawer.nidCheck")}
                    </Label>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-border flex flex-col sm:flex-row gap-2">
                {selectedDoctor.status === "pending" && (
                  <>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setRejectDialogOpen(true)}
                      className="w-full sm:w-auto min-h-[44px]"
                    >
                      <XCircle className="mr-1.5 size-4" />
                      {t("actions.reject")}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setApproveDialogOpen(true)}
                      disabled={!isBmdcVerified || !isNidVerified}
                      className="w-full sm:flex-1 min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <CheckCircle2 className="mr-1.5 size-4" />
                      {t("actions.approve")}
                    </Button>
                  </>
                )}

                {selectedDoctor.status === "approved" && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setRevokeDialogOpen(true)}
                    className="w-full min-h-[44px]"
                  >
                    <RotateCcw className="mr-1.5 size-4" />
                    {t("actions.revoke")}
                  </Button>
                )}

                {selectedDoctor.status === "rejected" && (
                  <Button
                    type="button"
                    onClick={() => setApproveDialogOpen(true)}
                    disabled={!isBmdcVerified || !isNidVerified}
                    className="w-full min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <CheckCircle2 className="mr-1.5 size-4" />
                    {t("actions.approve")}
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Approve Confirmation Dialog */}
      <ConfirmDialog
        open={approveDialogOpen}
        onOpenChange={setApproveDialogOpen}
        title={t("actions.approvePromptTitle")}
        description={t("actions.approvePromptDesc")}
        confirmText={t("actions.approve")}
        cancelText={isBn ? "বাতিল" : "Cancel"}
        isLoading={actionLoading}
        onConfirm={handleApprove}
      />

      {/* Reject Dialog with required reason */}
      <ConfirmDialog
        open={rejectDialogOpen}
        onOpenChange={(open) => {
          setRejectDialogOpen(open);
          if (!open) setRejectError("");
        }}
        title={t("actions.rejectPromptTitle")}
        description={t("actions.rejectPromptDesc")}
        confirmText={t("actions.reject")}
        cancelText={isBn ? "বাতিল" : "Cancel"}
        variant="destructive"
        isLoading={actionLoading}
        onConfirm={handleReject}
      >
        <div className="space-y-2 pt-2">
          <Label htmlFor="rejection-reason" className="text-xs font-semibold">
            {isBn ? "প্রত্যাখ্যানের কারণ *" : "Reason for Rejection *"}
          </Label>
          <Textarea
            id="rejection-reason"
            value={rejectionReason}
            onChange={(e) => {
              setRejectionReason(e.target.value);
              if (e.target.value.trim()) setRejectError("");
            }}
            placeholder={t("actions.rejectReasonPlaceholder")}
            rows={3}
            className="text-xs sm:text-sm resize-none"
          />
          {rejectError && (
            <p className="text-xs font-medium text-destructive">{rejectError}</p>
          )}
        </div>
      </ConfirmDialog>

      {/* Revoke Confirmation Dialog */}
      <ConfirmDialog
        open={revokeDialogOpen}
        onOpenChange={setRevokeDialogOpen}
        title={t("actions.revokePromptTitle")}
        description={t("actions.revokePromptDesc")}
        confirmText={t("actions.revoke")}
        cancelText={isBn ? "বাতিল" : "Cancel"}
        variant="destructive"
        isLoading={actionLoading}
        onConfirm={handleRevoke}
      />
    </div>
  );
}
