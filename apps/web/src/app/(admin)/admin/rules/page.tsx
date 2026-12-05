import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { getAdminRules } from "@/features/admin/api/admin-client";
import { RulesClient } from "@/features/admin/components/rules-client";

export default async function AdminRulesPage() {
  await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  const rules = await getAdminRules();

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "রেড-ফ্ল্যাগ জরুরি রুলস" : "Red-Flag Emergency Rules"}
        description={
          isBn
            ? "রোগীর লক্ষণের তীব্রতা অনুযায়ী লাল ও হলুদ ট্রায়াজ সতর্কতার নিয়মাবলী।"
            : "Review clinical conditions triggering emergency red alerts and urgent consultations."
        }
      />

      <RulesClient
        initialRules={rules}
        locale={locale}
      />
    </div>
  );
}
