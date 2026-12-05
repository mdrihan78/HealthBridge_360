import * as React from "react";
import { TopBar } from "./top-bar";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import type { SessionUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export interface AppShellProps {
  children: React.ReactNode;
  user?: SessionUser | null;
  unreadNotificationsCount?: number;
  hideNav?: boolean;
}

export function AppShell({
  children,
  user,
  unreadNotificationsCount = 0,
  hideNav = false,
}: AppShellProps) {
  const showNav = !!user && !hideNav;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      {/* Desktop Sidebar */}
      {showNav && <Sidebar user={user} />}

      <div
        className={cn(
          "flex flex-1 flex-col min-h-screen transition-all",
          showNav ? "md:pl-64" : ""
        )}
      >
        {/* Sticky Top Bar */}
        <TopBar
          user={user}
          unreadNotificationsCount={unreadNotificationsCount}
        />

        {/* Main Content Area */}
        <main
          className={cn(
            "flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in-50 duration-200",
            showNav ? "pb-24 md:pb-8" : "pb-8"
          )}
        >
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        {showNav && <BottomNav role={user.role} locale={user.locale} />}
      </div>
    </div>
  );
}
