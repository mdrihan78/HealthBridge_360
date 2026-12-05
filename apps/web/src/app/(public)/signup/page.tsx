"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Activity,
  Award,
  Eye,
  EyeOff,
  HeartPulse,
  Info,
  Loader2,
  Lock,
  Mail,
  User,
  FlaskConical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const signupSchema = z
  .object({
    role: z.enum(["patient", "doctor", "clinic"]),
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
    bmdcNumber: z.string().optional(),
    clinicLicense: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
    consent: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and privacy policy",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => {
      if (data.role === "doctor") {
        return !!data.bmdcNumber && data.bmdcNumber.trim().length > 0;
      }
      return true;
    },
    {
      message: "BMDC registration number is required for doctors",
      path: ["bmdcNumber"],
    }
  );

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState<"patient" | "doctor" | "clinic">("patient");
  const t = useTranslations("auth");

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: "patient",
      fullName: "",
      email: "",
      bmdcNumber: "",
      clinicLicense: "",
      password: "",
      confirmPassword: "",
      consent: false,
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName,
            role: values.role,
            bmdc_number: values.bmdcNumber || null,
            clinic_license: values.clinicLicense || null,
          },
        },
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      toast.success(t("alerts.checkEmail"));

      if (data.session) {
        // Immediate session without email confirmation required in local/dev
        const target =
          values.role === "doctor"
            ? "/doctor/pending"
            : values.role === "clinic"
            ? "/clinic"
            : "/patient/onboarding";
        router.push(target);
      } else {
        router.push("/login");
      }
    } catch {
      toast.error(t("alerts.authError"));
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 sm:p-6 lg:p-8">
      <Card className="w-full max-w-lg rounded-3xl border-border bg-card p-2 sm:p-4 shadow-xl">
        <CardHeader className="text-center space-y-2 pb-2">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HeartPulse className="size-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            {t("signupTitle")}
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            {t("signupSubtitle")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Role Selection Tabs */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("rolePrompt")}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      form.setValue("role", "patient");
                      setSelectedRole("patient");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border-2 transition-all cursor-pointer select-none",
                      selectedRole === "patient"
                        ? "border-primary bg-primary/10 text-foreground font-semibold shadow-2xs"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <Activity className={cn("size-5", selectedRole === "patient" && "text-primary")} />
                    <span className="text-xs sm:text-sm text-center">{t("roles.patient")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      form.setValue("role", "doctor");
                      setSelectedRole("doctor");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border-2 transition-all cursor-pointer select-none",
                      selectedRole === "doctor"
                        ? "border-primary bg-primary/10 text-foreground font-semibold shadow-2xs"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <Award className={cn("size-5", selectedRole === "doctor" && "text-primary")} />
                    <span className="text-xs sm:text-sm text-center">{t("roles.doctor")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      form.setValue("role", "clinic");
                      setSelectedRole("clinic");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border-2 transition-all cursor-pointer select-none",
                      selectedRole === "clinic"
                        ? "border-primary bg-primary/10 text-foreground font-semibold shadow-2xs"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <FlaskConical className={cn("size-5", selectedRole === "clinic" && "text-primary")} />
                    <span className="text-xs sm:text-sm text-center">{t("roles.clinic")}</span>
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.fullName")}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                          placeholder={t("fields.fullNamePlaceholder")}
                          className="pl-10"
                          disabled={loading}
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.email")}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder={t("fields.emailPlaceholder")}
                          className="pl-10"
                          disabled={loading}
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* BMDC Number if Doctor */}
              {selectedRole === "doctor" && (
                <FormField
                  control={form.control}
                  name="bmdcNumber"
                  render={({ field }) => (
                    <FormItem className="animate-in fade-in-50 duration-200">
                      <FormLabel>{t("fields.bmdcNumber")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Award className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            placeholder={t("fields.bmdcPlaceholder")}
                            className="pl-10"
                            disabled={loading}
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.password")}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={t("fields.passwordPlaceholder")}
                          className="pl-10 pr-10"
                          disabled={loading}
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? t("buttons.hidePassword") : t("buttons.showPassword")}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Confirm Password */}
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.confirmPassword")}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={t("fields.confirmPasswordPlaceholder")}
                          className="pl-10"
                          disabled={loading}
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Consent Checkbox */}
              <FormField
                control={form.control}
                name="consent"
                render={({ field }) => (
                  <FormItem className="space-y-1 pt-1">
                    <div className="flex items-start gap-3">
                      <FormControl>
                        <Checkbox
                          id="consent-checkbox"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={loading}
                          aria-label={t("consent.agree")}
                          className="mt-0.5"
                        />
                      </FormControl>
                      <label
                        htmlFor="consent-checkbox"
                        className="text-xs text-muted-foreground leading-relaxed select-none cursor-pointer"
                      >
                        {t("consent.agree")}
                      </label>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedRole === "doctor" && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-300">
                  <Info className="size-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{t("consent.doctorNotice")}</span>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full h-11 text-base font-semibold shadow-xs">
                {loading ? <Loader2 className="size-5 animate-spin mr-2" /> : null}
                {t("buttons.signUp")}
              </Button>
            </form>
          </Form>

          <p className="text-center text-xs sm:text-sm text-muted-foreground">
            <Link href="/login" className="font-semibold text-primary hover:underline">
              {t("links.hasAccount")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
