import { NextResponse, type NextRequest } from "next/server";
import { isStaffOrAdmin } from "@/lib/backend/auth";
import { jsonError, NO_STORE_HEADERS, requireAuthenticatedUser } from "@/lib/backend/http";
import { readDatabase } from "@/lib/backend/store";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const normalized = decodeURIComponent(id).replace(/^#/, "").trim().toLowerCase();

  const db = await readDatabase();
  const order = db.orders.find(
    (o) =>
      o.id.toLowerCase() === normalized ||
      o.orderNumber.replace(/^#/, "").toLowerCase() === normalized,
  );

  // 404 (not 403) for other people's orders so order numbers cannot be probed.
  if (!order || (!isStaffOrAdmin(auth.user.role) && order.userId !== auth.user.id)) {
    return jsonError(`Order ${id} not found.`, 404);
  }

  return NextResponse.json(
    { ok: true, order },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
