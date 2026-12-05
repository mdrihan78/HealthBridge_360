import * as React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AppShell } from "@/components/shell/app-shell";

export default async function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirectTo=/patient");
  }

  if (user.role !== "patient") {
    redirect(
      user.role === "admin"
        ? "/admin"
        : user.role === "doctor"
        ? "/doctor"
        : "/clinic"
    );
  }

  return <AppShell user={user}>{children}</AppShell>;
}
