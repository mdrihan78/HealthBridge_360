import * as React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AppShell } from "@/components/shell/app-shell";

export default async function SharedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirectTo=/settings");
  }

  return <AppShell user={user}>{children}</AppShell>;
}
