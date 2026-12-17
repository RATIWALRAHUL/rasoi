import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  buildNotificationEntry,
  dispatchTransactionalAlert,
} from "@/lib/backend/notifications";
import { mutateDatabase, readDatabase } from "@/lib/backend/store";
import type { DbApplication } from "@/lib/backend/types";
import { storeUploadedFile } from "@/lib/backend/uploads";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const statusParam = request.nextUrl.searchParams.get("status")?.trim() || "";
  const db = await readDatabase();

  const applications = db.applications
    .filter((a) => (!statusParam || statusParam === "all" ? true : a.status === statusParam))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ ok: true, applications }, { headers: NO_STORE_HEADERS });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  let applicantName = "";
  let email = "";
  let phone = "";
  let preferredDepartment = "Kitchen & Culinary";
  let jobId: string | null = null;
  let jobTitle: string | undefined;
  let experienceSummary: string | undefined;
  let message = "";
  let resumeUrl: string | undefined;
  let resumeFileName: string | undefined;

  if (contentType.includes("multipart/form-data")) {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return jsonError("Invalid multipart form data.", 400);
    }

    applicantName = String(formData.get("applicantName") ?? formData.get("name") ?? "").trim();
    email = String(formData.get("email") ?? "").trim().toLowerCase();
    phone = String(formData.get("phone") ?? "").trim();
    preferredDepartment =
      String(formData.get("preferredDepartment") ?? formData.get("department") ?? "").trim() ||
      "Kitchen & Culinary";
    const jobIdRaw = String(formData.get("jobId") ?? "").trim();
    jobId = jobIdRaw || null;
    const jobTitleRaw = String(formData.get("jobTitle") ?? "").trim();
    jobTitle = jobTitleRaw || undefined;
    const expRaw = String(formData.get("experienceSummary") ?? formData.get("experience") ?? "").trim();
    experienceSummary = expRaw || undefined;
    message = String(formData.get("message") ?? "").trim();
    const resumeNameRaw = String(formData.get("resumeFileName") ?? "").trim();
    if (resumeNameRaw) resumeFileName = resumeNameRaw;

    const uploaded = formData.get("resume") ?? formData.get("file");
    if (uploaded instanceof File && uploaded.size > 0) {
      const stored = await storeUploadedFile(uploaded, "resume");
      if (!stored.ok) {
        return jsonError(stored.error, stored.status);
      }
      resumeUrl = stored.url;
      resumeFileName = stored.fileName;
    }
  } else {
    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return jsonError("Invalid JSON request body.", 400);
    }
    const body = (raw ?? {}) as Record<string, unknown>;
    applicantName =
      typeof body.applicantName === "string"
        ? body.applicantName.trim()
        : typeof body.name === "string"
          ? body.name.trim()
          : "";
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    phone = typeof body.phone === "string" ? body.phone.trim() : "";
    preferredDepartment =
      typeof body.preferredDepartment === "string" && body.preferredDepartment.trim()
        ? body.preferredDepartment.trim()
        : typeof body.department === "string" && body.department.trim()
          ? body.department.trim()
          : "Kitchen & Culinary";
    jobId = typeof body.jobId === "string" && body.jobId.trim() ? body.jobId.trim() : null;
    jobTitle = typeof body.jobTitle === "string" && body.jobTitle.trim() ? body.jobTitle.trim() : undefined;
    experienceSummary =
      typeof body.experienceSummary === "string" && body.experienceSummary.trim()
        ? body.experienceSummary.trim()
        : undefined;
    message = typeof body.message === "string" ? body.message.trim() : "";
    resumeUrl = typeof body.resumeUrl === "string" && body.resumeUrl.trim() ? body.resumeUrl.trim() : undefined;
    resumeFileName =
      typeof body.resumeFileName === "string" && body.resumeFileName.trim()
        ? body.resumeFileName.trim()
        : undefined;
  }

  if (applicantName.length < 2) {
    return jsonError("Applicant full name is required.", 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return jsonError("Please provide a valid email address.", 400);
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return jsonError("Please enter a valid 10-digit mobile number.", 400);
  }

  const applicationRef = `#JR-APP-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const { application, notification } = await mutateDatabase((draft) => {
    const matchedJob = jobId ? draft.jobs.find((j) => j.id === jobId) : undefined;
    const entry: DbApplication = {
      id: `app-${Date.now()}`,
      applicationRef,
      jobId: matchedJob?.id ?? jobId,
      jobTitle: jobTitle ?? matchedJob?.title,
      preferredDepartment: matchedJob?.departmentLabel ?? preferredDepartment,
      applicantName,
      email,
      phone,
      experienceSummary,
      resumeUrl,
      resumeFileName,
      message: message || "Interested in joining Jaipur Rasoi.",
      status: "New",
      createdAt: now,
      updatedAt: now,
    };
    draft.applications.unshift(entry);

    const ntf = buildNotificationEntry(
      "application",
      email,
      `Application Received ${applicationRef}`,
      `Thank you ${applicantName} — your application${entry.jobTitle ? ` for ${entry.jobTitle}` : ""} has been received by Jaipur Rasoi HR.`,
    );
    draft.notifications.unshift(ntf);

    return { application: entry, notification: ntf };
  });

  void dispatchTransactionalAlert(notification);

  return NextResponse.json(
    {
      ok: true,
      application,
      applicationRef: application.applicationRef,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
