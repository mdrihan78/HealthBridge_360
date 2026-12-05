import { notFound } from "next/navigation";
import { getSessionUser, type SessionUser } from "@/lib/session";

/**
 * Defensive server check for admin pages.
 * If user is not authenticated or does not have role="admin",
 * this triggers a 404 (Not Found) rather than a 403 status/hint.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();

  if (!user || user.role !== "admin") {
    notFound();
  }

  return user;
}
