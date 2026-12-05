"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, HeartPulse, LogOut, Settings, User } from "lucide-react";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SessionUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/client";
import { formatBanglaDigits } from "@/lib/i18n";

export interface TopBarProps {
  user?: SessionUser | null;
  unreadNotificationsCount?: number;
}

export function TopBar({
  user,
  unreadNotificationsCount = 0,
}: TopBarProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      // Clear any mock cookie
      if (typeof document !== "undefined") {
        document.cookie = "MOCK_USER_ROLE=; path=/; max-age=0";
      }
    } catch {
      // Ignored
    }
    router.push("/login");
    router.refresh();
  };

  const role = user?.role || "patient";
  const homeHref = user
    ? role === "admin"
      ? "/admin"
      : role === "doctor"
      ? "/doctor"
      : role === "clinic"
      ? "/clinic"
      : "/patient"
    : "/";

  const roleLabels: Record<string, { en: string; bn: string }> = {
    patient: { en: "Patient", bn: "রোগী" },
    doctor: { en: "Doctor", bn: "চিকিৎসক" },
    clinic: { en: "Clinic & Lab", bn: "ক্লিনিক ও ল্যাব" },
    admin: { en: "Admin", bn: "অ্যাডমিন" },
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-card/85 backdrop-blur-md pt-safe">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 transition-transform active:scale-95"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <HeartPulse className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground sm:text-lg leading-none">
                HealthBridge <span className="text-primary font-extrabold ml-0.5">360</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline">
                {user?.locale === "en" ? "Doctor-Validated Care" : "ডাক্তার-যাচাইকৃত সেবা"}
              </span>
            </div>
          </Link>

          {user && (
            <Badge
              variant="teal"
              className="hidden sm:inline-flex text-[11px] font-semibold py-0.5"
            >
              {roleLabels[role]?.[user.locale || "bn"] || role}
            </Badge>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <LanguageToggle currentLocale={user?.locale} />

          <ThemeToggle />

          {user ? (
            <>
              {/* Notification Bell */}
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="relative size-9 rounded-full text-muted-foreground hover:text-foreground"
              >
                <Link
                  href="/notifications"
                  aria-label={user?.locale === "bn" ? "বিজ্ঞপ্তি" : "Notifications"}
                >
                  <Bell className="size-4.5" />
                  <span className="sr-only">
                    {user?.locale === "bn" ? "বিজ্ঞপ্তি" : "Notifications"}
                  </span>
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-xs">
                      {user?.locale === "bn"
                        ? formatBanglaDigits(unreadNotificationsCount)
                        : unreadNotificationsCount}
                    </span>
                  )}
                </Link>
              </Button>

              {/* User Profile Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full p-0.5 ring-offset-background transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                  >
                    <span className="sr-only">
                      {user.locale === "bn" ? "ব্যবহারকারীর মেনু" : "User menu"}
                    </span>
                    <Avatar
                      fallback={user.fullName || user.email || "HB"}
                      className="size-8.5 ring-1 ring-border"
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-1.5">
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="font-semibold text-sm text-foreground truncate">
                      {user.fullName || "User"}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </span>
                    <span className="text-[11px] text-primary font-medium capitalize mt-0.5">
                      {roleLabels[role]?.[user.locale || "bn"] || role}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2">
                      <Settings className="size-4" />
                      <span>{user.locale === "en" ? "Settings" : "সেটিংস"}</span>
                    </Link>
                  </DropdownMenuItem>
                  {role === "doctor" && (
                    <DropdownMenuItem asChild>
                      <Link href="/doctor/profile" className="flex items-center gap-2">
                        <User className="size-4" />
                        <span>{user.locale === "en" ? "Doctor Profile" : "প্রোফাইল"}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="flex items-center gap-2 text-rose-600 dark:text-rose-400 focus:bg-rose-50 dark:focus:bg-rose-950/50"
                  >
                    <LogOut className="size-4" />
                    <span>{user.locale === "en" ? "Sign out" : "লগআউট"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">
                  লগইন
                </Link>
              </Button>
              <Button size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/signup">
                  নিবন্ধন করুন
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
