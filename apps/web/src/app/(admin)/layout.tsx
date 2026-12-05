import * as React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AppShell } from "@/components/shell/app-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirectTo=/admin");
  }

  if (user.role !== "admin") {
    redirect(
      user.role === "doctor"
        ? "/doctor"
        : user.role === "clinic"
        ? "/clinic"
        : "/patient"
    );
  }

  return <AppShell user={user}>{children}</AppShell>;
}
