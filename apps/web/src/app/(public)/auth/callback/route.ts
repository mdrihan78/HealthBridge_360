import { NextResponse, type NextRequest } from "next/server";

// Round 1 Static Prototype Callback: Redirects cleanly inside mocked frontend UI.
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const redirectTo = requestUrl.searchParams.get("redirectTo") || "/patient";
  return NextResponse.redirect(new URL(redirectTo, request.url));
}
