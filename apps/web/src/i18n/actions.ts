"use server";

import { cookies } from "next/headers";
import { LOCALE_COOKIE_NAME, type Locale } from "./request";
import { createClient } from "@/lib/supabase/server";

export async function setLocale(locale: Locale) {
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: 31536000, // 1 year
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.id) {
      await supabase
        .from("profiles")
        .update({ preferred_language: locale })
        .eq("id", user.id);
    }
  } catch {
    // Graceful fallback for mock / offline mode
  }

  return { success: true, locale };
}
