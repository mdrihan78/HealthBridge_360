"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, HeartPulse, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

const forgotSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const t = useTranslations("auth");

  const form = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      setSent(true);
      toast.success(t("alerts.resetSent"));
    } catch {
      toast.error(t("alerts.authError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 sm:p-6 lg:p-8">
      <Card className="w-full max-w-md rounded-3xl border-border bg-card p-2 sm:p-4 shadow-xl">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HeartPulse className="size-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            {t("forgotTitle")}
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            {t("forgotSubtitle")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {sent ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-3">
              <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">
                {t("alerts.resetSent")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t("alerts.checkEmail")}
              </p>
              <Button asChild variant="outline" className="mt-2 w-full">
                <Link href="/login">{t("links.backToLogin")}</Link>
              </Button>
            </div>
          ) : (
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

                <Button type="submit" disabled={loading} className="w-full h-11 text-base font-semibold shadow-xs">
                  {loading ? <Loader2 className="size-5 animate-spin mr-2" /> : null}
                  {t("buttons.sendResetLink")}
                </Button>
              </form>
            </Form>
          )}

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              <span>{t("links.backToLogin")}</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
