"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { getNavItemsForRole } from "@/config/nav";
import type { UserRole } from "@/lib/session";
import { cn } from "@/lib/utils";

export interface BottomNavProps {
  role?: UserRole;
  locale?: "bn" | "en";
}

export function BottomNav({ role = "patient", locale = "bn" }: BottomNavProps) {
  const pathname = usePathname();
  const navItems = getNavItemsForRole(role);

  const handleTabPress = () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // Guarded against unsupported browsers
      }
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-lg md:hidden pb-safe touch-manipulation"
    >
      <div className="flex h-16 items-center justify-around px-2">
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
              onClick={handleTabPress}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group relative flex min-w-[56px] min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1 transition-all select-none active:scale-95",
                isActive
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground active:text-foreground"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="active-bottom-tab-indicator"
                  className="absolute top-1 h-1 w-6 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <div
                className={cn(
                  "relative flex size-7 items-center justify-center rounded-lg transition-transform",
                  isActive && "bg-primary/10"
                )}
              >
                <Icon className={cn("size-5 transition-transform", isActive ? "stroke-[2.2] scale-105" : "stroke-[1.8]")} />
              </div>
              <span className="text-[11px] leading-tight tracking-tight text-center truncate max-w-[68px]">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
