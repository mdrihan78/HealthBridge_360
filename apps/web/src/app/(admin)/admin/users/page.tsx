import * as React from "react";
import { getLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/features/admin/server/admin-guard";
import { getUsers } from "@/features/admin/server/admin-server";
import { UsersClient } from "@/features/admin/components/users-client";

export default async function AdminUsersPage() {
  await requireAdmin();
  const locale = await getLocale();
  const isBn = locale === "bn";

  const users = await getUsers();

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? "ব্যবহারকারী ব্যবস্থাপনা" : "User Management"}
        description={
          isBn
            ? "প্ল্যাটফর্মের সকল রোগী ও চিকিৎসকদের অ্যাকাউন্ট ও স্ট্যাটাস তালিকা।"
            : "Directory of registered patient profiles, doctor records, and system accounts."
        }
      />

      <UsersClient
        initialUsers={users}
        locale={locale}
      />
    </div>
  );
}
