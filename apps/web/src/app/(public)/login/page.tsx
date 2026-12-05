"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, HeartPulse, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function setMockUserCookie(role: "patient" | "doctor" | "clinic" | "admin") {
  if (typeof document !== "undefined") {
    document.cookie = `MOCK_USER_ROLE=${role}; path=/; max-age=86400; SameSite=Lax`;
    // Ensure demo doctor enters as approved instead of stale pending/rejected cookie
    document.cookie = "MOCK_DOCTOR_STATUS=; path=/; max-age=0; SameSite=Lax";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [oauthLoading, setOauthLoading] = React.useState(false);
  const t = useTranslations("auth");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message || t("alerts.authError"));
        setLoading(false);
        return;
      }

      toast.success("Signed in successfully!");

      // Retrieve user role to redirect
      const user = data.user;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      const role = profile?.role || user.user_metadata?.role || "patient";
      const target =
        redirectTo ||
        (role === "admin"
          ? "/admin"
          : role === "doctor"
          ? "/doctor"
          : role === "clinic"
          ? "/clinic"
          : "/patient");

      router.push(target);
      router.refresh();
    } catch {
      toast.error(t("alerts.authError"));
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setOauthLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback${
            redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ""
          }`,
        },
      });
      if (error) {
        toast.error(error.message);
        setOauthLoading(false);
      }
    } catch {
      toast.error("Google login failed");
      setOauthLoading(false);
    }
  };

  // Mock Login bypass for rapid local development & hackathon demo
  const handleMockLogin = (role: "patient" | "doctor" | "clinic" | "admin") => {
    setMockUserCookie(role);
    toast.success(`Logged in as Demo ${role.toUpperCase()}`);
    const rolePrefix = `/${role}`;
    const target = redirectTo && redirectTo.startsWith(rolePrefix) ? redirectTo : rolePrefix;
    window.location.assign(target);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 sm:p-6 lg:p-8">
      <Card className="w-full max-w-md rounded-3xl border-border bg-card p-2 sm:p-4 shadow-xl">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HeartPulse className="size-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            {t("loginTitle")}
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            {t("loginSubtitle")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>{t("fields.password")}</FormLabel>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {t("links.forgotPassword")}
                      </Link>
                    </div>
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
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                          aria-label={showPassword ? t("buttons.hidePassword") : t("buttons.showPassword")}
                        >
                          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={loading} className="w-full h-11 text-base font-semibold shadow-xs">
                {loading ? <Loader2 className="size-5 animate-spin mr-2" /> : null}
                {t("buttons.signIn")}
              </Button>
            </form>
          </Form>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <span className="relative bg-card px-2 text-xs uppercase text-muted-foreground font-semibold">
              Or
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={oauthLoading}
            onClick={handleGoogleLogin}
            className="w-full h-11 text-sm font-semibold gap-2.5"
          >
            {oauthLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg className="size-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{t("buttons.googleSignIn")}</span>
          </Button>

          {/* Quick Demo Access Buttons for Evaluators / Developers */}
          <div className="rounded-2xl border border-border/80 bg-muted/40 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              <span>Developer / Demo Quick Access:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleMockLogin("patient")}
                className="text-xs h-9"
              >
                {t("buttons.demoPatient")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleMockLogin("doctor")}
                className="text-xs h-9"
              >
                {t("buttons.demoDoctor")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleMockLogin("clinic")}
                className="text-xs h-9 border-teal-500/40 text-teal-800 dark:text-teal-300"
              >
                {t("buttons.demoClinic")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleMockLogin("admin")}
                className="text-xs h-9"
              >
                {t("buttons.demoAdmin")}
              </Button>
            </div>
          </div>

          <p className="text-center text-xs sm:text-sm text-muted-foreground">
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              {t("links.noAccount")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
