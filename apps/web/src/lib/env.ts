import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().default("https://placeholder.supabase.co"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional().default("placeholder-anon-key"),
  NEXT_PUBLIC_API_URL: z.string().url().optional().default("http://localhost:8000"),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional().default("http://localhost:3002"),
  NEXT_PUBLIC_USE_MOCKS: z
    .string()
    .optional()
    .default("true")
    .transform((val) => val === "true" || val === "1"),
});

export type Env = z.infer<typeof envSchema>;

export function getClientEnv() {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_USE_MOCKS: process.env.NEXT_PUBLIC_USE_MOCKS,
  });

  if (!parsed.success) {
    console.warn("Client env validation warning:", parsed.error.format());
    return {
      NEXT_PUBLIC_SUPABASE_URL: "https://placeholder.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "placeholder-anon-key",
      NEXT_PUBLIC_API_URL: "http://localhost:8000",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3002",
      NEXT_PUBLIC_USE_MOCKS: true,
    };
  }

  return parsed.data;
}

export const env = getClientEnv();

export const isMockMode = (): boolean => {
  if (typeof window !== "undefined") {
    return (
      process.env.NEXT_PUBLIC_USE_MOCKS === "true" ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")
    );
  }
  return (
    process.env.NEXT_PUBLIC_USE_MOCKS === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")
  );
};
