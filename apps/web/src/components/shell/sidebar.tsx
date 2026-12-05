"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse, Settings, LogOut } from "lucide-react";
import { getNavItemsForRole } from "@/config/nav";
import type { SessionUser } from "@/lib/session";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export interface SidebarProps {
  user?: SessionUser | null;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const role = user?.role || "patient";
  const locale = user?.locale || "bn";
  const navItems = getNavItemsForRole(role);

  const roleLabels: Record<string, { en: string; bn: string }> = {
    patient: { en: "Patient", bn: "রোগী" },
    doctor: { en: "Doctor", bn: "চিকিৎসক" },
    clinic: { en: "Clinic & Lab", bn: "ক্লিনিক ও ল্যাব" },
    admin: { en: "Admin", bn: "অ্যাডমিন" },
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      if (typeof document !== "undefined") {
        document.cookie = "MOCK_USER_ROLE=; path=/; max-age=0";
      }
    } catch {
      // Ignored
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:inset-y-0 fixed z-30 border-r border-border bg-card">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-border">
        <Link
          href={
            role === "admin"
              ? "/admin"
              : role === "doctor"
              ? "/doctor"
              : role === "clinic"
              ? "/clinic"
              : "/patient"
          }
          className="flex items-center gap-2.5"
        >
          <div className="flex size-8.5 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <HeartPulse className="size-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            HealthBridge<span className="text-primary font-extrabold ml-0.5">360</span>
          </span>
        </Link>
      </div>

      {/* Role Pill */}
      <div className="px-5 py-3">
        <div className="flex items-center justify-between rounded-xl bg-muted/60 p-2.5">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-primary" />
            <span className="text-xs font-semibold text-foreground">
              {roleLabels[role]?.[locale] || role}
            </span>
          </div>
          <Badge variant="outline" className="text-[10px] uppercase font-bold py-0 tracking-wider">
            Active
          </Badge>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1.5 px-3 py-2" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/patient" &&
              item.href !== "/doctor" &&
              item.href !== "/clinic" &&
              item.href !== "/admin" &&
              pathname.startsWith(item.href));

          const label = item.labels[locale] || item.labels.en;

          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "group flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/10 text-primary font-semibold shadow-2xs dark:bg-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "size-5 transition-transform group-hover:scale-105",
                  isActive ? "text-primary stroke-[2.2]" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Section */}
      <div className="border-t border-border p-3 space-y-2">
        {user && (
          <div className="flex items-center justify-between rounded-xl p-2 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                fallback={user.fullName || user.email || "HB"}
                className="size-9 ring-1 ring-border shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground truncate">
                  {user.fullName || "User"}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <Link
              href="/settings"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Settings"
            >
              <Settings className="size-4" />
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
        >
          <LogOut className="size-4" />
          <span>{locale === "en" ? "Sign out" : "লগআউট"}</span>
        </button>
      </div>
    </aside>
  );
}
