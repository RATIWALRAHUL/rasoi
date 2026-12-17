import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { careerDepartmentFilters, type CareerDepartmentId } from "@/data/careers-content";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { mapDbJobToCareerOpening, mutateDatabase } from "@/lib/backend/store";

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

  const updated = await mutateDatabase((draft) => {
    const job = draft.jobs.find((j) => j.id === id);
    if (!job) return null;

    if (typeof body.title === "string" && body.title.trim()) job.title = body.title.trim();
    if (typeof body.description === "string" && body.description.trim()) {
      job.description = body.description.trim();
    }
    if (typeof body.summary === "string" && body.summary.trim()) {
      job.description = body.summary.trim();
    }
    if (typeof body.department === "string" && body.department.trim()) {
      job.department = body.department.trim() as Exclude<CareerDepartmentId, "all">;
      job.departmentLabel =
        careerDepartmentFilters.find((d) => d.id === job.department)?.label ??
        job.departmentLabel;
    }
    if (typeof body.employmentType === "string" && body.employmentType.trim()) {
      job.employmentType = body.employmentType.trim();
    }
    if (typeof body.location === "string" && body.location.trim()) {
      job.location = body.location.trim();
      job.isCityWide = job.location.toLowerCase().includes("jaipur city");
    }
    if (typeof body.experience === "string" && body.experience.trim()) {
      job.experience = body.experience.trim();
    }
    if (typeof body.isOpen === "boolean") job.isOpen = body.isOpen;
    job.updatedAt = new Date().toISOString();
    return job;
  });

  if (!updated) return jsonError("Job opening not found.", 404);

  revalidateTag("jobs", "max");
  revalidatePath("/careers");

  return NextResponse.json(
    { ok: true, dbJob: updated, job: mapDbJobToCareerOpening(updated) },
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
    const idx = draft.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return false;
    draft.jobs.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("Job opening not found.", 404);

  revalidateTag("jobs", "max");
  revalidatePath("/careers");

  return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: NO_STORE_HEADERS });
}
