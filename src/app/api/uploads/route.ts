import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { storeUploadedFile } from "@/lib/backend/uploads";

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Expected multipart/form-data upload.", 400);
  }

  const file = formData.get("file");
  const kind = formData.get("kind") === "resume" ? "resume" : "image";

  if (!(file instanceof File)) {
    return jsonError("Missing file field in form data.", 400);
  }

  const result = await storeUploadedFile(file, kind);
  if (!result.ok) {
    return jsonError(result.error, result.status);
  }

  return NextResponse.json(
    {
      ok: true,
      url: result.url,
      fileName: result.fileName,
      mimeType: result.mimeType,
      sizeBytes: result.sizeBytes,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
