import * as React from "react";
import Link from "next/link";
import { HeartPulse, ShieldCheck, MapPin } from "lucide-react";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { getLocale } from "next-intl/server";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const isBn = locale === "bn";

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Sticky Public Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-card/85 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="flex items-center gap-2 transition-transform active:scale-95"
              aria-label="HealthBridge 360 home"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <HeartPulse className="size-5" />
              </div>
              <span className="text-base font-bold tracking-tight text-foreground sm:text-lg leading-none">
                HealthBridge <span className="text-primary font-extrabold ml-0.5">360</span>
              </span>
            </Link>
            <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline border-l border-border pl-2.5">
              {isBn ? "ডাক্তার-যাচাইকৃত স্বাস্থ্যসেবা" : "Doctor-Validated Care"}
            </span>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-3" aria-label="Public header navigation">
            <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex text-xs">
              <Link href="/hotspots" className="gap-1.5">
                <MapPin className="size-3.5 text-primary" />
                <span>{isBn ? "হটস্পট ম্যাপ" : "Hotspot Map"}</span>
              </Link>
            </Button>

            <LanguageToggle />
            <ThemeToggle />

            <div className="flex items-center gap-2 ml-1">
              <Button variant="ghost" size="sm" asChild className="h-9">
                <Link href="/login">{isBn ? "লগইন" : "Sign in"}</Link>
              </Button>
              <Button size="sm" asChild className="h-9 shadow-xs hidden sm:inline-flex">
                <Link href="/signup">{isBn ? "নিবন্ধন করুন" : "Get Started"}</Link>
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Public Content */}
      <main className="flex-1">{children}</main>

      {/* Public Footer */}
      <footer className="border-t border-border bg-card/50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground text-center md:text-left">
            <ShieldCheck className="size-4 text-primary shrink-0" />
            <span>
              {isBn
                ? "সিদ্ধান্ত সহায়তার জন্য। এটি কোনো রোগ নির্ণয় বা চিকিৎসার বিকল্প নয়।"
                : "Decision support only. Not a diagnosis or replacement for medical care."}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/login" className="hover:underline">
              {isBn ? "লগইন" : "Sign in"}
            </Link>
            <Link href="/signup" className="hover:underline">
              {isBn ? "নিবন্ধন" : "Sign up"}
            </Link>
            <Link href="/hotspots" className="hover:underline">
              {isBn ? "হটস্পট" : "Hotspots"}
            </Link>
            <span>© 2026 HealthBridge 360</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
