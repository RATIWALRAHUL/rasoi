import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { careerDepartmentFilters, type CareerDepartmentId } from "@/data/careers-content";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAdminUser,
  slugify,
} from "@/lib/backend/http";
import {
  mapDbJobToCareerOpening,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbJob } from "@/lib/backend/types";

const ALLOWED_DEPTS = new Set<Exclude<CareerDepartmentId, "all">>([
  "kitchen-culinary",
  "guest-relations",
  "operations-management",
  "logistics-delivery",
]);

export async function GET(request: NextRequest) {
  const department = request.nextUrl.searchParams.get("department")?.trim() || "all";
  const includeClosed = request.nextUrl.searchParams.get("includeClosed") === "true";

  const db = await readDatabase();
  const dbJobs = db.jobs.filter((j) => {
    if (!includeClosed && !j.isOpen) return false;
    if (department !== "all" && j.department !== department) return false;
    return true;
  });

  return NextResponse.json(
    {
      ok: true,
      jobs: dbJobs.map(mapDbJobToCareerOpening),
      dbJobs,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string"
      ? body.description.trim()
      : typeof body.summary === "string"
        ? body.summary.trim()
        : "";
  const deptRaw =
    typeof body.department === "string" ? body.department.trim() : "kitchen-culinary";
  const department: Exclude<CareerDepartmentId, "all"> = ALLOWED_DEPTS.has(
    deptRaw as Exclude<CareerDepartmentId, "all">,
  )
    ? (deptRaw as Exclude<CareerDepartmentId, "all">)
    : "kitchen-culinary";

  if (title.length < 3 || description.length < 6) {
    return jsonError("Role title and job description are required.", 400);
  }

  const deptLabel =
    careerDepartmentFilters.find((d) => d.id === department)?.label ??
    "Kitchen & Culinary";
  const location =
    typeof body.location === "string" && body.location.trim()
      ? body.location.trim()
      : "Malviya Nagar";
  const baseId = slugify(title);
  const now = new Date().toISOString();

  const created = await mutateDatabase((draft) => {
    const id = draft.jobs.some((j) => j.id === baseId)
      ? `${baseId}-${randomBytes(2).toString("hex")}`
      : baseId;

    const job: DbJob = {
      id,
      title,
      department,
      departmentLabel: deptLabel,
      employmentType:
        typeof body.employmentType === "string" && body.employmentType.trim()
          ? body.employmentType.trim()
          : "Full-time",
      location,
      isCityWide: location.toLowerCase().includes("jaipur city"),
      experience:
        typeof body.experience === "string" && body.experience.trim()
          ? body.experience.trim()
          : "1–3 yrs exp",
      description,
      isOpen: typeof body.isOpen === "boolean" ? body.isOpen : true,
      createdAt: now,
      updatedAt: now,
    };

    draft.jobs.unshift(job);
    return job;
  });

  revalidateTag("jobs", "max");
  revalidatePath("/careers");

  return NextResponse.json(
    { ok: true, dbJob: created, job: mapDbJobToCareerOpening(created) },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
