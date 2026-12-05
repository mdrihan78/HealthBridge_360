"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Lock, Upload, LogOut, CheckCircle2, ShieldAlert } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar } from "@/components/ui/avatar";
import {
  profileUpdateSchema,
  passwordChangeSchema,
  type ProfileUpdateFormValues,
  type PasswordChangeFormValues,
} from "../schemas";
import {
  updateProfileName,
  uploadAvatar,
  changeUserPassword,
  signOutUser,
} from "../api/settings-client";
import type { UserSettingsProfile } from "../types";

export interface AccountCardProps {
  initialProfile: UserSettingsProfile;
}

export function AccountCard({ initialProfile }: AccountCardProps) {
  const t = useTranslations("settings.account");
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = React.useState<UserSettingsProfile>(initialProfile);
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false);
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);

  // Profile Name Form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: initialProfile.fullName,
    },
  });

  // Password Change Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onUpdateName = async (values: ProfileUpdateFormValues) => {
    setIsSavingProfile(true);
    const res = await updateProfileName(values.fullName);
    setIsSavingProfile(false);

    if (res.success) {
      setProfile((prev) => ({ ...prev, fullName: values.fullName }));
      toast.success(t("success"));
      router.refresh();
    } else {
      toast.error(res.error || "Failed to update profile name.");
    }
  };

  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 2MB.");
      return;
    }

    setIsUploadingAvatar(true);
    const res = await uploadAvatar(file);
    setIsUploadingAvatar(false);

    if (res.success && res.url) {
      setProfile((prev) => ({ ...prev, avatarUrl: res.url ?? null }));
      toast.success(t("success"));
      router.refresh();
    } else {
      toast.error(res.error || "Failed to upload avatar.");
    }
  };

  const onChangePassword = async (values: PasswordChangeFormValues) => {
    setIsChangingPassword(true);
    const res = await changeUserPassword(values.newPassword);
    setIsChangingPassword(false);

    if (res.success) {
      toast.success(t("passwordSuccess"));
      resetPasswordForm();
    } else {
      toast.error(res.error || "Failed to change password.");
    }
  };

  const handleSignOut = async (scope: "local" | "global") => {
    await signOutUser(scope);
    router.push("/login");
    router.refresh();
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
          <User className="size-4" />
          <span>{t("title")}</span>
        </div>
        <CardTitle className="text-xl">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Avatar Upload */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-xl bg-muted/40 border border-border/60">
          <Avatar
            src={profile.avatarUrl || undefined}
            fallback={profile.fullName || profile.email}
            className="size-16 ring-2 ring-primary/20 text-lg font-bold"
          />
          <div className="space-y-2 text-center sm:text-left flex-1">
            <div>
              <Label className="text-sm font-semibold">{t("avatar")}</Label>
              <p className="text-xs text-muted-foreground mt-0.5">{t("avatarHint")}</p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleAvatarFileSelect}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg h-9 gap-2 text-xs"
              >
                <Upload className="size-3.5" />
                <span>{isUploadingAvatar ? t("uploading") : t("uploadAvatar")}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Name Form */}
        <form onSubmit={handleProfileSubmit(onUpdateName)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-sm font-semibold">
              {t("fullName")}
            </Label>
            <div className="flex gap-2">
              <Input
                id="fullName"
                {...registerProfile("fullName")}
                placeholder={t("fullNamePlaceholder")}
                className="rounded-xl h-10 text-sm"
              />
              <Button
                type="submit"
                disabled={isSavingProfile}
                className="rounded-xl h-10 px-4 shrink-0 text-xs font-semibold"
              >
                {isSavingProfile ? t("saving") : t("saveChanges")}
              </Button>
            </div>
            {profileErrors.fullName && (
              <p className="text-xs text-destructive font-medium">
                {profileErrors.fullName.message}
              </p>
            )}
          </div>

          {/* Email (Read-only) */}
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold flex items-center gap-1.5">
                <Lock className="size-3.5 text-muted-foreground" />
                <span>{t("email")}</span>
              </Label>
            </div>
            <Input
              value={profile.email}
              readOnly
              disabled
              className="rounded-xl h-10 text-sm bg-muted/60 text-muted-foreground cursor-not-allowed"
            />
            <p className="text-[11px] text-muted-foreground">{t("emailReadonly")}</p>
          </div>
        </form>

        {/* Password Management */}
        <div className="pt-4 border-t border-border/60 space-y-3">
          <div className="space-y-0.5">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Lock className="size-4 text-primary" />
              <span>{t("changePassword")}</span>
            </h4>
            <p className="text-xs text-muted-foreground">
              {t("changePasswordDescription")}
            </p>
          </div>

          {profile.isGoogleUser ? (
            <div className="p-3.5 rounded-xl bg-card border border-border/80 flex items-start gap-2.5">
              <ShieldAlert className="size-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground font-medium">
                {t("googleAccountNotice")}
              </p>
            </div>
          ) : (
            <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="newPassword" className="text-xs font-semibold">
                  {t("newPassword")}
                </Label>
                <Input
                  id="newPassword"
                  type="password"
                  {...registerPassword("newPassword")}
                  placeholder={t("newPasswordPlaceholder")}
                  className="rounded-xl h-9 text-xs"
                />
                {passwordErrors.newPassword && (
                  <p className="text-xs text-destructive font-medium">
                    {passwordErrors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-xs font-semibold">
                  {t("confirmPassword")}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  {...registerPassword("confirmPassword")}
                  placeholder={t("confirmPasswordPlaceholder")}
                  className="rounded-xl h-9 text-xs"
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-xs text-destructive font-medium">
                    {passwordErrors.confirmPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={isChangingPassword}
                className="rounded-xl h-9 text-xs font-semibold gap-1.5"
              >
                <CheckCircle2 className="size-3.5" />
                <span>{isChangingPassword ? t("saving") : t("changePassword")}</span>
              </Button>
            </form>
          )}
        </div>

        {/* Sign Out Section */}
        <div className="pt-4 border-t border-border/60 space-y-3">
          <div className="space-y-0.5">
            <h4 className="text-sm font-semibold text-foreground">{t("signOutDescription")}</h4>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSignOut("local")}
              className="rounded-xl h-10 gap-2 text-xs font-semibold text-foreground hover:bg-muted/60"
            >
              <LogOut className="size-4 text-muted-foreground" />
              <span>{t("signOut")}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSignOut("global")}
              className="rounded-xl h-10 gap-2 text-xs font-semibold text-foreground hover:bg-muted/60"
            >
              <LogOut className="size-4 text-muted-foreground" />
              <span>{t("signOutEverywhere")}</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
