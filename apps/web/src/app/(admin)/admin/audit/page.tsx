import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { getAuditLogs } from "@/features/admin/server/admin-server";
import { AuditClient } from "@/features/admin/components/audit-client";

export default async function AdminAuditPage() {
  await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  const { logs } = await getAuditLogs({ limit: 50 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "প্ল্যাটফর্ম অডিট লগ" : "Security & Audit Logs"}
        description={
          isBn
            ? "প্রশাসনিক ক্রিয়াকলাপ, সম্মতি পরিবর্তন এবং তথ্যের সুরক্ষা অডিট।"
            : "Immutable record of administrative actions, role updates, and medical access logs."
        }
      />

      <AuditClient
        initialLogs={logs}
        locale={locale}
      />
    </div>
  );
}
