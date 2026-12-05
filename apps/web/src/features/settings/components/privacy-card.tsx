"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ShieldCheck,
  FileText,
  UserCheck,
  Download,
  Trash2,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { exportUserDataJSON, requestAccountDeletion } from "../api/settings-client";

export interface PrivacyCardProps {
  userId: string;
}

export function PrivacyCard({ userId }: PrivacyCardProps) {
  const t = useTranslations("settings.privacy");
  const router = useRouter();

  const [isExporting, setIsExporting] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const data = await exportUserDataJSON(userId);
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(data, null, 2)
      )}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      downloadAnchor.setAttribute(
        "download",
        `healthbridge360-export-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      toast.success("Health data archive exported successfully.");
    } catch {
      toast.error("Failed to export health records.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    const res = await requestAccountDeletion(userId);
    setIsDeleting(false);

    if (res.success) {
      toast.success(t("deleteSuccess"));
      setDeleteDialogOpen(false);
      router.push("/login?deleted=1");
    } else {
      toast.error(res.error || "Failed to process deletion request.");
    }
  };

  return (
    <>
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2 text-primary font-semibold text-sm">
            <ShieldCheck className="size-4" />
            <span>{t("title")}</span>
          </div>
          <CardTitle className="text-xl">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Shortcuts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Access Log Shortcut */}
            <Link
              href="/patient/access-log"
              className="p-4 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors flex flex-col justify-between group"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <FileText className="size-4 text-primary" />
                    <span>{t("accessLogTitle")}</span>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("accessLogDescription")}
                </p>
              </div>
              <span className="text-xs font-semibold text-primary mt-3 inline-block">
                {t("accessLogAction")} &rarr;
              </span>
            </Link>

            {/* Doctors & Consent Shortcut */}
            <Link
              href="/patient/doctors"
              className="p-4 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors flex flex-col justify-between group"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <UserCheck className="size-4 text-primary" />
                    <span>{t("doctorsTitle")}</span>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("doctorsDescription")}
                </p>
              </div>
              <span className="text-xs font-semibold text-primary mt-3 inline-block">
                {t("doctorsAction")} &rarr;
              </span>
            </Link>
          </div>

          {/* Download My Data */}
          <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/30 border border-border/50">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-foreground block">
                {t("downloadDataTitle")}
              </span>
              <p className="text-xs text-muted-foreground max-w-md">
                {t("downloadDataDescription")}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isExporting}
              onClick={handleExportData}
              className="rounded-xl h-10 px-4 gap-2 text-xs font-semibold shrink-0"
            >
              <Download className="size-3.5 text-primary" />
              <span>{isExporting ? t("downloading") : t("downloadDataButton")}</span>
            </Button>
          </div>

          {/* Delete Account */}
          <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-destructive/5 border border-destructive/20">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-destructive block flex items-center gap-1.5">
                <Trash2 className="size-4" />
                <span>{t("deleteTitle")}</span>
              </span>
              <p className="text-xs text-muted-foreground max-w-md">
                {t("deleteDescription")}
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteDialogOpen(true)}
              className="rounded-xl h-10 px-4 gap-1.5 text-xs font-semibold shrink-0"
            >
              <Trash2 className="size-3.5" />
              <span>{t("deleteButton")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Double Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="size-5" />
              <DialogTitle className="text-lg font-bold">
                {t("deleteDialogTitle")}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              {t("deleteDialogDescription")}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteDialogOpen(false)}
              className="rounded-xl h-10 text-xs font-semibold"
            >
              {t("deleteDialogCancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="rounded-xl h-10 text-xs font-semibold gap-1.5"
            >
              <Trash2 className="size-3.5" />
              <span>{isDeleting ? "Processing..." : t("deleteDialogConfirm")}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
