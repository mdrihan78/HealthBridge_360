import { type NextRequest, NextResponse } from "next/server";

// Round 1 Static Prototype Stub: Cookie-only session handling with zero backend DB calls.
export async function updateSession(request: NextRequest) {
  const supabaseResponse = NextResponse.next({ request });
  const mockRole = request.cookies.get("MOCK_USER_ROLE")?.value || null;
  return {
    supabaseResponse,
    user: null as null | { user_metadata?: { role?: string } },
    role: mockRole,
  };
}
