import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const LOCALES = ["bn", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "bn";
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: Locale = rawLocale === "en" ? "en" : "bn";

  const [
    common,
    auth,
    landing,
    nav,
    patient,
    interview,
    doctor,
    admin,
    treeEditor,
    hotspots,
    settings,
    notifications,
    followups,
  ] = await Promise.all([
    import(`@/messages/${locale}/common.json`).then((m) => m.default),
    import(`@/messages/${locale}/auth.json`).then((m) => m.default),
    import(`@/messages/${locale}/landing.json`).then((m) => m.default),
    import(`@/messages/${locale}/nav.json`).then((m) => m.default),
    import(`@/messages/${locale}/patient.json`).then((m) => m.default),
    import(`@/messages/${locale}/interview.json`).then((m) => m.default),
    import(`@/messages/${locale}/doctor.json`).then((m) => m.default),
    import(`@/messages/${locale}/admin.json`).then((m) => m.default),
    import(`@/messages/${locale}/treeEditor.json`).then((m) => m.default),
    import(`@/messages/${locale}/hotspots.json`).then((m) => m.default),
    import(`@/messages/${locale}/settings.json`).then((m) => m.default),
    import(`@/messages/${locale}/notifications.json`).then((m) => m.default),
    import(`@/messages/${locale}/followups.json`).then((m) => m.default),
  ]);

  return {
    locale,
    messages: {
      common,
      auth,
      landing,
      nav,
      patient,
      interview,
      doctor,
      admin,
      treeEditor,
      hotspots,
      settings,
      notifications,
      followups,
    },
  };
});
