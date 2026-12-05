import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { LOCALE_COOKIE_NAME, DEFAULT_LOCALE } from "@/i18n/request";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/auth/callback",
  "/hotspots",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Ignore static assets and internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname.startsWith("/icons")
  ) {
    return NextResponse.next();
  }

  // Refresh Supabase auth session
  const { supabaseResponse, user, role } = await updateSession(request);

  // Ensure default locale cookie is set to 'bn' if missing
  const localeCookie = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  if (!localeCookie) {
    supabaseResponse.cookies.set(LOCALE_COOKIE_NAME, DEFAULT_LOCALE, {
      path: "/",
      maxAge: 31536000,
      sameSite: "lax",
    });
  }

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith("/auth/")
  );

  // Check for mock user role override during local development
  const mockRole = request.cookies.get("MOCK_USER_ROLE")?.value;
  const effectiveRole =
    mockRole ||
    role ||
    (user?.user_metadata?.role as string | undefined) ||
    (user ? "patient" : null);

  // If visiting login or signup while authenticated, redirect to role home
  if (user && (pathname === "/login" || pathname === "/signup")) {
    const target =
      effectiveRole === "admin"
        ? "/admin"
        : effectiveRole === "doctor"
        ? "/doctor"
        : effectiveRole === "clinic"
        ? "/clinic"
        : "/patient";
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (isPublic) {
    return supabaseResponse;
  }

  // Protected paths check
  const isProtected =
    pathname.startsWith("/patient") ||
    pathname.startsWith("/doctor") ||
    pathname.startsWith("/clinic") ||
    pathname.startsWith("/admin") ||
    pathname === "/settings" ||
    pathname === "/notifications";

  if (!isProtected) {
    return supabaseResponse;
  }

  // Not authenticated -> redirect to login
  if (!user && !mockRole) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const getRoleHome = (r: string | null) =>
    r === "admin" ? "/admin" : r === "doctor" ? "/doctor" : r === "clinic" ? "/clinic" : "/patient";

  // Role-based route guard
  if (pathname.startsWith("/patient") && effectiveRole && effectiveRole !== "patient") {
    return NextResponse.redirect(new URL(getRoleHome(effectiveRole), request.url));
  }

  if (pathname.startsWith("/doctor") && effectiveRole && effectiveRole !== "doctor") {
    return NextResponse.redirect(new URL(getRoleHome(effectiveRole), request.url));
  }

  if (pathname.startsWith("/clinic") && effectiveRole && effectiveRole !== "clinic") {
    return NextResponse.redirect(new URL(getRoleHome(effectiveRole), request.url));
  }

  if (pathname.startsWith("/admin") && effectiveRole !== "admin") {
    return NextResponse.redirect(new URL(getRoleHome(effectiveRole), request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
