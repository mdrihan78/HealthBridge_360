import { env, isMockMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string = "UNKNOWN_ERROR", status: number = 500) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export interface ApiFetchOptions extends RequestInit {
  token?: string;
  useMocks?: boolean;
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { token, useMocks = isMockMode(), headers, ...customConfig } = options;

  // If mock mode is explicitly active and mock fixtures should be used, downstream features handle their fixtures
  if (useMocks) {
    // Allows features to inspect mock mode
  }

  let authToken = token;
  if (!authToken && typeof window !== "undefined") {
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      authToken = session?.access_token;
    } catch {
      // Supabase not ready or mock mode
    }
  }

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (authToken) {
    defaultHeaders["Authorization"] = `Bearer ${authToken}`;
  }

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${env.NEXT_PUBLIC_API_URL}${cleanEndpoint}`;

  try {
    const res = await fetch(url, {
      ...customConfig,
      headers: {
        ...defaultHeaders,
        ...headers,
      },
    });

    if (!res.ok) {
      let rawData: Record<string, unknown> = {};
      try {
        rawData = (await res.json()) as Record<string, unknown>;
      } catch {
        rawData = { error: { code: "HTTP_ERROR", message: res.statusText } };
      }

      const nestedError = rawData?.error as { code?: string; message?: string } | undefined;
      let message = nestedError?.message;
      const code = nestedError?.code || (res.status === 422 ? "VALIDATION_ERROR" : "SERVER_ERROR");

      if (!message && rawData?.detail) {
        if (Array.isArray(rawData.detail)) {
          message = (rawData.detail as Array<{ loc?: string[]; msg?: string }>)
            .map((d) => (d.loc ? `${d.loc.slice(1).join(".")}: ${d.msg}` : d.msg || ""))
            .filter(Boolean)
            .join("; ");
        } else if (typeof rawData.detail === "string") {
          message = rawData.detail;
        }
      }

      throw new ApiError(
        message || res.statusText || "Server responded with an error",
        code,
        res.status
      );
    }

    // Handle empty response (204)
    if (res.status === 204) {
      return {} as T;
    }

    return (await res.json()) as T;
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : "Network connection failure";
    throw new ApiError(message, "NETWORK_ERROR", 0);
  }
}
