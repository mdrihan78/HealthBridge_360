import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Shield,
  Stethoscope,
  User,
  AlertOctagon,
  AlertTriangle,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusBadgeType =
  | "pending"
  | "approved"
  | "rejected"
  | "doctor"
  | "patient"
  | "admin"
  | "red"
  | "yellow"
  | "green";

interface StatusBadgeProps {
  status: StatusBadgeType | string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const norm = (status || "").toLowerCase();

  switch (norm) {
    case "approved":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 font-medium gap-1.5",
            className
          )}
        >
          <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{label || "Approved"}</span>
        </Badge>
      );

    case "pending":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 font-medium gap-1.5",
            className
          )}
        >
          <Clock className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{label || "Pending"}</span>
        </Badge>
      );

    case "rejected":
      return (
        <Badge
          variant="destructive"
          className={cn("font-medium gap-1.5", className)}
        >
          <XCircle className="size-3.5 shrink-0" />
          <span>{label || "Rejected"}</span>
        </Badge>
      );

    case "doctor":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800 font-medium gap-1.5",
            className
          )}
        >
          <Stethoscope className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
          <span>{label || "Doctor"}</span>
        </Badge>
      );

    case "patient":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800 font-medium gap-1.5",
            className
          )}
        >
          <User className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
          <span>{label || "Patient"}</span>
        </Badge>
      );

    case "admin":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-slate-900 text-slate-100 border-slate-700 dark:bg-slate-800 dark:text-slate-100 font-semibold gap-1.5",
            className
          )}
        >
          <Shield className="size-3.5 shrink-0 text-teal-400" />
          <span>{label || "Admin"}</span>
        </Badge>
      );

    case "red":
      return (
        <Badge
          variant="destructive"
          className={cn("font-semibold gap-1.5 shadow-xs", className)}
        >
          <AlertOctagon className="size-3.5 shrink-0" />
          <span>{label || "Emergency Red"}</span>
        </Badge>
      );

    case "yellow":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700 font-semibold gap-1.5",
            className
          )}
        >
          <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{label || "Urgent Yellow"}</span>
        </Badge>
      );

    case "green":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 font-medium gap-1.5",
            className
          )}
        >
          <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{label || "Routine Green"}</span>
        </Badge>
      );

    default:
      return (
        <Badge variant="outline" className={cn("gap-1.5", className)}>
          <Info className="size-3.5 shrink-0 text-muted-foreground" />
          <span>{label || status}</span>
        </Badge>
      );
  }
}
