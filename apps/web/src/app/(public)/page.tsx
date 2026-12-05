import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLocale, getMessages } from "next-intl/server";
import { PhoneMockup } from "@/features/landing/components/phone-mockup";
import { FaqSection } from "@/features/landing/components/faq-section";

export default async function LandingPage() {
  const locale = await getLocale();
  const messages = await getMessages();
  const m = messages as Record<string, unknown>;
  const isBn = locale === "bn";

  // Safe navigation helper
  const getNested = (obj: unknown, path: string[]): string | undefined => {
    let curr: unknown = obj;
    for (const key of path) {
      if (!curr || typeof curr !== "object") return undefined;
      curr = (curr as Record<string, unknown>)[key];
    }
    return typeof curr === "string" ? curr : undefined;
  };

  const heroBadge =
    getNested(m, ["landing", "hero", "badge"]) ||
    (isBn ? "ডাক্তার-যাচাইকৃত স্বাস্থ্যসেবা" : "Doctor-Verified Healthcare");
  const heroTitle =
    getNested(m, ["landing", "hero", "title"]) ||
    (isBn ? "সহজ স্বাস্থ্যসেবা, সরাসরি ডাক্তারের পরামর্শ" : "Simple healthcare, verified by real doctors");
  const heroSubtitle =
    getNested(m, ["landing", "hero", "subtitle"]) ||
    (isBn
      ? "লক্ষণ জানান, রিপোর্ট সংরক্ষণ করুন এবং অভিজ্ঞ ডাক্তারের পরামর্শ নিন — সহজে ও নিরাপদে।"
      : "Check symptoms in minutes, keep your medical records safe, and get care from licensed doctors — easily and securely.");
  const heroCtaPrimary =
    getNested(m, ["landing", "hero", "ctaPrimary"]) ||
    (isBn ? "লক্ষণ পরীক্ষা করুন" : "Check Symptoms");
  const heroCtaSecondary =
    getNested(m, ["landing", "hero", "ctaSecondary"]) ||
    (isBn ? "লগইন করুন" : "Sign In");

  const mockupQuestion =
    getNested(m, ["landing", "hero", "mockupQuestion"]) ||
    (isBn ? "আপনার কি কয়েকদিন ধরে তীব্র জ্বর রয়েছে?" : "Are you experiencing a persistent fever?");
  const mockupYes =
    getNested(m, ["landing", "hero", "mockupYes"]) || (isBn ? "হ্যাঁ, তীব্র জ্বর" : "Yes, high fever");
  const mockupNo =
    getNested(m, ["landing", "hero", "mockupNo"]) || (isBn ? "জ্বর নেই" : "No fever");
  const mockupNotSure =
    getNested(m, ["landing", "hero", "mockupNotSure"]) || (isBn ? "নিশ্চিত নই" : "Not sure");

  // Step texts
  const step1Title =
    getNested(m, ["landing", "howItWorks", "step1Title"]) ||
    (isBn ? "১. লক্ষণ জানান" : "1. Share Symptoms");
  const step1Desc =
    getNested(m, ["landing", "howItWorks", "step1Desc"]) ||
    (isBn ? "বাংলা বা ইংরেজিতে সহজ কিছু প্রশ্নের উত্তর দিন।" : "Answer a few simple questions in Bangla or English.");

  const step2Title =
    getNested(m, ["landing", "howItWorks", "step2Title"]) ||
    (isBn ? "২. ডাক্তার যাচাই" : "2. Doctor Review");
  const step2Desc =
    getNested(m, ["landing", "howItWorks", "step2Desc"]) ||
    (isBn ? "অভিজ্ঞ চিকিৎসক আপনার লক্ষণ ও পূর্বের রেকর্ড পর্যালোচনা করবেন।" : "A licensed doctor reviews your symptoms and past history.");

  const step3Title =
    getNested(m, ["landing", "howItWorks", "step3Title"]) ||
    (isBn ? "৩. প্রেসক্রিপশন ও পরামর্শ" : "3. Get Care & Advice");
  const step3Desc =
    getNested(m, ["landing", "howItWorks", "step3Desc"]) ||
    (isBn ? "সরাসরি প্রেসক্রিপশন ও পরবর্তী দিকনির্দেশনা পাবেন।" : "Receive verified digital prescriptions and follow-up guidance.");

  // Role cards
  const patientTitle =
    getNested(m, ["landing", "features", "patientCard", "title"]) ||
    (isBn ? "রোগীদের জন্য" : "For Patients");
  const patientDesc =
    getNested(m, ["landing", "features", "patientCard", "desc"]) ||
    (isBn
      ? "কয়েক মিনিটে লক্ষণ পরীক্ষা, আজীবনের স্বাস্থ্য রেকর্ড সংরক্ষণ এবং সরাসরি ডাক্তারের প্রেসক্রিপশন।"
      : "Quick symptom checks, lifetime health records, and direct digital prescriptions.");

  const doctorTitle =
    getNested(m, ["landing", "features", "doctorCard", "title"]) ||
    (isBn ? "চিকিৎসকদের জন্য" : "For Doctors");
  const doctorDesc =
    getNested(m, ["landing", "features", "doctorCard", "desc"]) ||
    (isBn
      ? "জরুরি অগ্রাধিকার তালিকা, রোগীর সম্পূর্ণ পূর্ববর্তী ইতিহাস ও দ্রুত ডিজিটাল প্রেসক্রিপশন।"
      : "Prioritized queue, lifetime patient history overview, and fast digital prescribing.");

  const commTitle =
    getNested(m, ["landing", "features", "communityCard", "title"]) ||
    (isBn ? "এলাকাভিত্তিক সতর্কতা" : "Community Alerts");
  const commDesc =
    getNested(m, ["landing", "features", "communityCard", "desc"]) ||
    (isBn
      ? "আপনার এলাকার ডেঙ্গু ও অন্যান্য সংক্রামক রোগের লাইভ প্রাদুর্ভাব মানচিত্র ও আপডেট।"
      : "Live district-level outbreak map for dengue and seasonal health trends.");

  // Trust items
  const trustItem1Title =
    getNested(m, ["landing", "trust", "item1Title"]) ||
    (isBn ? "কোনো স্বয়ংক্রিয় রোগ নির্ণয় নয়" : "Zero Automated Diagnoses");
  const trustItem1Desc =
    getNested(m, ["landing", "trust", "item1Desc"]) ||
    (isBn
      ? "রোগীকে কখনো সম্ভাব্য রোগের নাম বলা হয় না। চূড়ান্ত সিদ্ধান্ত ও প্রেসক্রিপশন সবসময় একজন নিবন্ধিত ডাক্তারের মাধ্যমে হয়।"
      : "Patients never see raw disease names. Final decisions and prescriptions are strictly made by licensed human doctors.");

  const trustItem2Title =
    getNested(m, ["landing", "trust", "item2Title"]) ||
    (isBn ? "আপনার তথ্যের সম্পূর্ণ নিয়ন্ত্রণ" : "Total Privacy & Control");
  const trustItem2Desc =
    getNested(m, ["landing", "trust", "item2Desc"]) ||
    (isBn
      ? "আপনার স্বাস্থ্য তথ্য ও টেস্ট রিপোর্ট সম্পূর্ণ ব্যক্তিগত। আপনার স্পষ্ট সম্মতি ছাড়া কোনো ডাক্তার আপনার রেকর্ড দেখতে পারবেন না।"
      : "Your medical records belong solely to you. Doctors can only view them when you grant explicit consent.");

  const trustItem3Title =
    getNested(m, ["landing", "trust", "item3Title"]) ||
    (isBn ? "জরুরি বিপদ সংকেত" : "Emergency Red Flags");
  const trustItem3Desc =
    getNested(m, ["landing", "trust", "item3Desc"]) ||
    (isBn
      ? "মারাত্মক কোনো লক্ষণ দেখা দিলে তাৎক্ষণিক নিকটস্থ জরুরি বিভাগ ও ৯৯৯ নম্বরে যোগাযোগের স্পষ্ট নির্দেশ দেওয়া হয়।"
      : "Critical symptoms immediately trigger urgent guidance to proceed to the nearest hospital and dial 999.");

  // FAQ items
  const faqBadge =
    getNested(m, ["landing", "faq", "badge"]) || (isBn ? "প্রশ্ন ও উত্তর" : "FAQ");
  const faqTitle =
    getNested(m, ["landing", "faq", "title"]) ||
    (isBn ? "সাধারণ জিজ্ঞাসা" : "Frequently Asked Questions");
  const faqItems = [
    {
      id: "faq-1",
      question:
        getNested(m, ["landing", "faq", "q1"]) ||
        (isBn ? "হেলথব্রিজ ৩৬০ কি স্বয়ংক্রিয়ভাবে রোগ নির্ণয় করে?" : "Does HealthBridge 360 diagnose illnesses automatically?"),
      answer:
        getNested(m, ["landing", "faq", "a1"]) ||
        (isBn
          ? "না। এটি রোগীকে সরাসরি কোনো রোগের নাম বলে না। শুধুমাত্র নিবন্ধিত ডাক্তার আপনার তথ্য দেখে রোগ নির্ণয় ও প্রেসক্রিপশন দেন।"
          : "No. Patients never receive automated diagnosis labels. Only licensed physicians review your case and prescribe formal care."),
    },
    {
      id: "faq-2",
      question:
        getNested(m, ["landing", "faq", "q2"]) ||
        (isBn ? "আমার ব্যক্তিগত চিকিৎসা তথ্য কি নিরাপদ?" : "Are my health records kept private?"),
      answer:
        getNested(m, ["landing", "faq", "a2"]) ||
        (isBn
          ? "হ্যাঁ, সম্পূর্ণ নিরাপদ। আপনার স্পষ্ট অনুমতি ছাড়া কোনো ডাক্তার বা অন্য কেউ আপনার তথ্য দেখতে পারবেন না।"
          : "Yes, absolutely. Your records are encrypted and only accessible to doctors you explicitly grant permission to."),
    },
    {
      id: "faq-3",
      question:
        getNested(m, ["landing", "faq", "q3"]) ||
        (isBn ? "লক্ষণ পরীক্ষা কীভাবে কাজ করে?" : "How does the symptom check work?"),
      answer:
        getNested(m, ["landing", "faq", "a3"]) ||
        (isBn
          ? "বাংলা বা ইংরেজিতে কয়েকটি সহজ প্রশ্নের উত্তর দিন। এর মাধ্যমে ডাক্তার আপনার অবস্থা দ্রুত বুঝতে পারেন।"
          : "Answer a few easy questions in Bangla or English so your consulting doctor can understand your symptoms before you connect."),
    },
    {
      id: "faq-4",
      question:
        getNested(m, ["landing", "faq", "q4"]) ||
        (isBn ? "জরুরি পরিস্থিতিতে কী করব?" : "What should I do during an emergency?"),
      answer:
        getNested(m, ["landing", "faq", "a4"]) ||
        (isBn
          ? "জরুরি শারীরিক সমস্যায় অপেক্ষা না করে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান অথবা ৯৯৯ নম্বরে কল করুন।"
          : "In an acute medical emergency, do not wait online. Proceed immediately to the nearest hospital emergency room or dial 999."),
    },
  ];

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24 bg-gradient-to-b from-brand-50/70 via-background to-background dark:from-brand-950/20 dark:via-background dark:to-background">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Headline and CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/90 px-3.5 py-1 text-xs font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                <Sparkles className="size-3.5 text-primary" />
                <span>{heroBadge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-[1.2]">
                {heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Button size="lg" asChild className="w-full sm:w-auto h-12 px-7 text-base shadow-sm gap-2 font-semibold">
                  <Link href="/signup">
                    <span>{heroCtaPrimary}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>

                <Button variant="outline" size="lg" asChild className="w-full sm:w-auto h-12 px-6 text-base font-medium">
                  <Link href="/login">
                    {heroCtaSecondary}
                  </Link>
                </Button>
              </div>

              {/* Clean Trust Indicators */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-muted-foreground font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-primary shrink-0" />
                  <span>{isBn ? "১০০% ডাক্তার-যাচাইকৃত" : "100% Doctor-Verified"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="size-4 text-primary shrink-0" />
                  <span>{isBn ? "সম্পূর্ণ গোপনীয়" : "Private & Secure"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-primary shrink-0" />
                  <span>{isBn ? "কোনো স্ব-চিকিৎসা নয়" : "Zero Self-Medication"}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Phone Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <PhoneMockup
                isBn={isBn}
                question={mockupQuestion}
                yesOption={mockupYes}
                noOption={mockupNo}
                notSureOption={mockupNotSure}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Simple Steps: How it works */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-t border-border bg-card/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <Badge variant="teal">
              {isBn ? "সহজ ৩টি ধাপ" : "3 Simple Steps"}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {isBn ? "কীভাবে সেবা পাবেন?" : "How does it work?"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-2xs text-center sm:text-left">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-base">
                1
              </span>
              <h3 className="text-lg font-bold text-foreground">
                {step1Title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-2xs text-center sm:text-left">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-base">
                2
              </span>
              <h3 className="text-lg font-bold text-foreground">
                {step2Title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-2xs text-center sm:text-left">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-base">
                3
              </span>
              <h3 className="text-lg font-bold text-foreground">
                {step3Title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Simplified Role Cards */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <Badge variant="teal">
              {isBn ? "সবার জন্য সেবা" : "Solutions"}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {isBn ? "সহজ ও নির্ভরযোগ্য স্বাস্থ্য সমাধান" : "Built for Patients & Doctors"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Patient Card */}
            <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardContent className="p-0 space-y-4">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Activity className="size-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {patientTitle}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {patientDesc}
                </p>
              </CardContent>
              <div className="pt-4">
                <Button variant="link" asChild className="p-0 text-primary font-semibold text-sm">
                  <Link href="/signup">
                    <span>{isBn ? "শুরু করুন" : "Get Started"}</span>
                    <ArrowRight className="size-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </Card>

            {/* Doctor Card */}
            <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardContent className="p-0 space-y-4">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Stethoscope className="size-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {doctorTitle}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {doctorDesc}
                </p>
              </CardContent>
              <div className="pt-4">
                <Button variant="link" asChild className="p-0 text-primary font-semibold text-sm">
                  <Link href="/signup">
                    <span>{isBn ? "ডাক্তার পোর্টাল" : "Doctor Portal"}</span>
                    <ArrowRight className="size-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </Card>

            {/* Community Card */}
            <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardContent className="p-0 space-y-4">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="size-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {commTitle}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {commDesc}
                </p>
              </CardContent>
              <div className="pt-4">
                <Button variant="link" asChild className="p-0 text-primary font-semibold text-sm">
                  <Link href="/hotspots">
                    <span>{isBn ? "ম্যাপ দেখুন" : "View Outbreak Map"}</span>
                    <ArrowRight className="size-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Safety & Trust Section (Clean & punchy) */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-t border-border bg-brand-50/30 dark:bg-brand-950/20">
        <div className="mx-auto max-w-5xl">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <Badge variant="teal">
              <ShieldCheck className="size-3.5 mr-1" />
              {isBn ? "আস্থা ও নিরাপত্তা" : "Trust & Safety"}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {isBn ? "নিরাপদ চিকিৎসার নিশ্চয়তা" : "Our Clinical Safety Promise"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs space-y-2.5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldAlert className="size-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {trustItem1Title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {trustItem1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs space-y-2.5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lock className="size-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {trustItem2Title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {trustItem2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs space-y-2.5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Activity className="size-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {trustItem3Title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {trustItem3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Outbreak Teaser Banner */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 border-y border-border bg-card/60">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div className="space-y-1">
            <Badge variant="amber" className="mb-1">
              {isBn ? "লাইভ সতর্কতা" : "Live Outbreak Updates"}
            </Badge>
            <h3 className="text-lg sm:text-xl font-bold text-foreground">
              {isBn ? "আপনার এলাকার ডেঙ্গু ও সংক্রামক রোগের তথ্য জানুন" : "Stay informed on local disease clusters"}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isBn
                ? "জেলা ও উপজেলাভিত্তিক যাচাইকৃত স্বাস্থ্য তথ্য ও প্রাদুর্ভাব মানচিত্র।"
                : "Real-time, anonymized district-level disease map for Bangladesh."}
            </p>
          </div>
          <Button asChild className="shrink-0 h-10 px-5 shadow-xs">
            <Link href="/hotspots" className="gap-2">
              <MapPin className="size-4" />
              <span>{isBn ? "হটস্পট ম্যাপ দেখুন" : "View Outbreak Map"}</span>
            </Link>
          </Button>
        </div>
      </section>

      {/* FAQ Section */}
      <FaqSection
        badge={faqBadge}
        title={faqTitle}
        items={faqItems}
      />
    </div>
  );
}
