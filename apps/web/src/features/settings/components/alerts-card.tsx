"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import { BellRing, MapPin, Mail, Smartphone, ShieldCheck, Check } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { pickLang } from "@/lib/i18n";
import type { AlertSubscriptionData, AreaItem } from "../types";
import { MOCK_POPULAR_DISEASES } from "../mocks/mock-settings";
import { saveUserAlertSubscriptions } from "../api/settings-client";
import { unsubscribeFromEmailAction } from "../api/actions";

export interface AlertsCardProps {
  userId: string;
  initialSubscription: AlertSubscriptionData;
  areas: AreaItem[];
}

export function AlertsCard({ userId, initialSubscription, areas }: AlertsCardProps) {
  const t = useTranslations("settings.alerts");
  const locale = useLocale();
  const searchParams = useSearchParams();

  const hasUnsubParam = Boolean(searchParams.get("unsubscribe"));
  const [subscription, setSubscription] = React.useState<AlertSubscriptionData>(() => {
    if (hasUnsubParam) {
      return { ...initialSubscription, email: false };
    }
    return initialSubscription;
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [unsubscribeNotice] = React.useState(hasUnsubParam);

  // Filter districts and upazilas from catalog
  const districts = React.useMemo(
    () => areas.filter((a) => a.level === "district"),
    [areas]
  );

  // Find initial district code based on areaCode
  const currentArea = areas.find((a) => a.code === subscription.areaCode);
  const initialDistrictCode =
    currentArea?.level === "district"
      ? currentArea.code
      : currentArea?.parent_code || districts[0]?.code || "BD13";

  const [selectedDistrictCode, setSelectedDistrictCode] = React.useState<string>(initialDistrictCode);

  const availableUpazilas = React.useMemo(() => {
    return areas.filter(
      (a) => a.level === "upazila" && a.parent_code === selectedDistrictCode
    );
  }, [areas, selectedDistrictCode]);

  // Handle URL ?unsubscribe=<token> or ?unsubscribe=1
  React.useEffect(() => {
    const unsubParam = searchParams.get("unsubscribe");
    if (unsubParam) {
      unsubscribeFromEmailAction(unsubParam).then((res) => {
        if (res.success) {
          toast.success(t("unsubscribeSuccess"));
        }
      });
    }
  }, [searchParams, t]);

  const handleDistrictChange = (distCode: string) => {
    setSelectedDistrictCode(distCode);
    const firstUpazila = areas.find(
      (a) => a.level === "upazila" && a.parent_code === distCode
    );
    const newAreaCode = firstUpazila?.code || distCode;
    setSubscription((prev) => ({ ...prev, areaCode: newAreaCode }));
  };

  const handleUpazilaChange = (upazilaCode: string) => {
    setSubscription((prev) => ({ ...prev, areaCode: upazilaCode }));
  };

  const handleDiseaseOptOutToggle = (diseaseSlug: string, checked: boolean) => {
    setSubscription((prev) => {
      const current = prev.optOutDiseases || [];
      const updated = checked
        ? current.filter((s) => s !== diseaseSlug)
        : [...current, diseaseSlug];
      return { ...prev, optOutDiseases: updated };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    const res = await saveUserAlertSubscriptions({
      ...subscription,
      userId,
    });
    setIsSaving(false);

    if (res.success) {
      toast.success(t("savedSuccess"));
    } else {
      toast.error(res.error || "Failed to update alert preferences.");
    }
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
          <BellRing className="size-4" />
          <span>{t("title")}</span>
        </div>
        <CardTitle className="text-xl">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {unsubscribeNotice && (
          <div className="p-3.5 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-start gap-2.5">
            <ShieldCheck className="size-5 text-primary shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-foreground block">
                {t("unsubscribeSuccess")}
              </span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {t("channelEmailDescription")}
              </p>
            </div>
          </div>
        )}

        {/* Monitored Region Selector */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" />
            <Label className="text-sm font-semibold">{t("homeArea")}</Label>
          </div>
          <p className="text-xs text-muted-foreground">{t("homeAreaDescription")}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* District select */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("district")}
              </Label>
              <select
                value={selectedDistrictCode}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-border bg-card text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {districts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {pickLang(d, locale)}
                  </option>
                ))}
              </select>
            </div>

            {/* Upazila select */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">
                {t("upazila")}
              </Label>
              <select
                value={subscription.areaCode}
                onChange={(e) => handleUpazilaChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-border bg-card text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {availableUpazilas.length > 0 ? (
                  availableUpazilas.map((u) => (
                    <option key={u.code} value={u.code}>
                      {pickLang(u, locale)}
                    </option>
                  ))
                ) : (
                  <option value={selectedDistrictCode}>
                    {t("selectUpazila")}
                  </option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Channels */}
        <div className="pt-4 border-t border-border/60 space-y-4">
          <Label className="text-sm font-semibold block">{t("channels")}</Label>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-card border border-border/60">
            <div className="flex items-start gap-3">
              <Smartphone className="size-4.5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground block">
                  {t("channelInApp")}
                </span>
                <p className="text-[11px] text-muted-foreground">
                  {t("channelInAppDescription")}
                </p>
              </div>
            </div>
            <Switch
              checked={subscription.inApp}
              onCheckedChange={(checked) =>
                setSubscription((prev) => ({ ...prev, inApp: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-card border border-border/60">
            <div className="flex items-start gap-3">
              <Mail className="size-4.5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground block">
                  {t("channelEmail")}
                </span>
                <p className="text-[11px] text-muted-foreground">
                  {t("channelEmailDescription")}
                </p>
              </div>
            </div>
            <Switch
              checked={subscription.email}
              onCheckedChange={(checked) =>
                setSubscription((prev) => ({ ...prev, email: checked }))
              }
            />
          </div>
        </div>

        {/* Per-disease Opt-outs */}
        <div className="pt-4 border-t border-border/60 space-y-3">
          <div className="space-y-0.5">
            <Label className="text-sm font-semibold">{t("diseaseOptOutTitle")}</Label>
            <p className="text-xs text-muted-foreground">{t("diseaseOptOutDescription")}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {MOCK_POPULAR_DISEASES.map((d) => {
              const isEnabled = !(subscription.optOutDiseases || []).includes(d.slug);
              return (
                <div
                  key={d.slug}
                  className="flex items-center space-x-2.5 p-2.5 rounded-xl border border-border/60 bg-muted/30"
                >
                  <Checkbox
                    id={`opt-out-${d.slug}`}
                    checked={isEnabled}
                    onCheckedChange={(checked) =>
                      handleDiseaseOptOutToggle(d.slug, !!checked)
                    }
                  />
                  <Label
                    htmlFor={`opt-out-${d.slug}`}
                    className="text-xs font-medium cursor-pointer flex-1"
                  >
                    {pickLang(d, locale)}
                  </Label>
                  {isEnabled && (
                    <Badge variant="teal" className="text-[10px] py-0 px-1.5 h-4 font-normal">
                      Active
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Save CTA */}
        <div className="pt-4 border-t border-border/60 flex justify-end">
          <Button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="rounded-xl h-10 px-5 gap-2 text-xs font-semibold"
          >
            <Check className="size-4" />
            <span>{isSaving ? "Saving..." : t("saveSubscriptions")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
