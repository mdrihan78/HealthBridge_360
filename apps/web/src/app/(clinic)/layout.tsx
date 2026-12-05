import * as React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AppShell } from "@/components/shell/app-shell";

export default async function ClinicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirectTo=/clinic");
  }

  if (user.role !== "clinic") {
    redirect(
      user.role === "admin"
        ? "/admin"
        : user.role === "doctor"
        ? "/doctor"
        : "/patient"
    );
  }

  return <AppShell user={user}>{children}</AppShell>;
}
