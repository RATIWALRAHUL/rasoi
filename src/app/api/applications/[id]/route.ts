import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  buildNotificationEntry,
  dispatchTransactionalAlert,
} from "@/lib/backend/notifications";
import { mutateDatabase } from "@/lib/backend/store";
import type { ApplicationStatus } from "@/lib/backend/types";

const ALLOWED_STATUSES = new Set<ApplicationStatus>([
  "New",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const status =
    typeof body.status === "string" ? (body.status.trim() as ApplicationStatus) : undefined;

  if (!status || !ALLOWED_STATUSES.has(status)) {
    return jsonError("Please provide a valid application status.", 400);
  }

  const res = await mutateDatabase((draft) => {
    const app = draft.applications.find((a) => a.id === id || a.applicationRef === id);
    if (!app) return null;

    app.status = status;
    app.updatedAt = new Date().toISOString();

    const ntf = buildNotificationEntry(
      "application",
      app.email,
      `Application ${app.applicationRef} updated to ${status}`,
      `Hello ${app.applicantName}, your Jaipur Rasoi application${app.jobTitle ? ` for ${app.jobTitle}` : ""} has been updated to ${status}.`,
    );
    draft.notifications.unshift(ntf);
    return { app, ntf };
  });

  if (!res) return jsonError("Application not found.", 404);

  void dispatchTransactionalAlert(res.ntf);

  return NextResponse.json(
    { ok: true, application: res.app },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const deleted = await mutateDatabase((draft) => {
    const idx = draft.applications.findIndex((a) => a.id === id || a.applicationRef === id);
    if (idx === -1) return false;
    draft.applications.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("Application not found.", 404);

  return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: NO_STORE_HEADERS });
}
