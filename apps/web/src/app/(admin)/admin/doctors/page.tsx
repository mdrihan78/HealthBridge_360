import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { getDoctors } from "@/features/admin/server/admin-server";
import { DoctorsClient } from "@/features/admin/components/doctors-client";

export default async function AdminDoctorsPage() {
  const user = await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  const doctors = await getDoctors("all");

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "চিকিৎসক অনুমোদন ব্যবস্থাপনা" : "Doctor Verification Approvals"}
        description={
          isBn
            ? "আবেদনকারী চিকিৎসকদের বিএমডিসি সনদ ও এনআইডি পর্যালোচনা ও অনুমোদন।"
            : "Review BMDC registration credentials and verify government-issued NID identification."
        }
      />

      <React.Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">{isBn ? "লোড হচ্ছে..." : "Loading doctor verification records..."}</div>}>
        <DoctorsClient
          initialDoctors={doctors}
          adminId={user.id}
          locale={locale}
        />
      </React.Suspense>
    </div>
  );
}
