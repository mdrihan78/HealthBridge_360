export const BANGLA_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

export const ENGLISH_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

/**
 * Converts English numeric digits in a number or string into Bengali digits (০-৯).
 */
export function formatBanglaDigits(val: number | string | null | undefined): string {
  if (val === null || val === undefined) return "";
  return String(val).replace(/[0-9]/g, (digit) => BANGLA_DIGITS[digit] ?? digit);
}

/**
 * Formats a number according to the active locale.
 */
export function localizeNumber(val: number | string | null | undefined, locale: string = "bn"): string {
  if (val === null || val === undefined) return "";
  if (locale === "bn") {
    return formatBanglaDigits(val);
  }
  return String(val);
}

/**
 * Robust multilingual picker for catalog objects, DB rows, and bilingual JSON payloads.
 * Supports:
 * - name_bn / name_en
 * - title_bn / title_en
 * - text_bn / text_en
 * - nested { bn: "...", en: "..." }
 * - custom key patterns
 */
export function pickLang<T extends Record<string, unknown>>(
  obj: T | null | undefined,
  locale: string = "bn",
  fallbackKey?: string
): string {
  if (!obj || typeof obj !== "object") return "";

  const isBn = locale === "bn";

  // Check direct key if passed or matching locale
  if (typeof obj[locale] === "string" && (obj[locale] as string).trim().length > 0) {
    return (obj[locale] as string).trim();
  }

  // Name fields (symptoms, diseases, areas)
  if ("name_bn" in obj || "name_en" in obj) {
    const bn = typeof obj.name_bn === "string" ? obj.name_bn : "";
    const en = typeof obj.name_en === "string" ? obj.name_en : "";
    return (isBn ? bn || en : en || bn).trim();
  }

  // Title fields
  if ("title_bn" in obj || "title_en" in obj) {
    const bn = typeof obj.title_bn === "string" ? obj.title_bn : "";
    const en = typeof obj.title_en === "string" ? obj.title_en : "";
    return (isBn ? bn || en : en || bn).trim();
  }

  // Text fields (question tree, alerts)
  if ("text_bn" in obj || "text_en" in obj) {
    const bn = typeof obj.text_bn === "string" ? obj.text_bn : "";
    const en = typeof obj.text_en === "string" ? obj.text_en : "";
    return (isBn ? bn || en : en || bn).trim();
  }

  // Nested bilingual object { bn: "...", en: "..." }
  if (typeof obj.bn === "string" || typeof obj.en === "string") {
    const bn = typeof obj.bn === "string" ? obj.bn : "";
    const en = typeof obj.en === "string" ? obj.en : "";
    return (isBn ? bn || en : en || bn).trim();
  }

  // Fallback key if provided
  if (fallbackKey && typeof obj[fallbackKey] === "string") {
    return (obj[fallbackKey] as string).trim();
  }

  return "";
}
