import { NextResponse, type NextRequest } from "next/server";
import { toPublicUser } from "@/lib/backend/auth";
import { getAuthenticatedUser, NO_STORE_HEADERS } from "@/lib/backend/http";

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  return NextResponse.json(
    {
      ok: true,
      authenticated: Boolean(user),
      user: user ? toPublicUser(user) : null,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
