import * as React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AppShell } from "@/components/shell/app-shell";
import { DisclaimerBanner } from "@/components/ui/disclaimer-banner";

export default async function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirectTo=/doctor");
  }

  if (user.role !== "doctor") {
    redirect(
      user.role === "admin"
        ? "/admin"
        : user.role === "clinic"
        ? "/clinic"
        : "/patient"
    );
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <DisclaimerBanner locale={user.locale} />
        {children}
      </div>
    </AppShell>
  );
}
