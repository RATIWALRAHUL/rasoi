import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminUser } from "@/lib/backend/http";
import { getUploadBaseDir } from "@/lib/backend/uploads";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await context.params;
  if (!Array.isArray(slug) || slug.length !== 2) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [folder, rawFile] = slug;
  if (folder !== "images" && folder !== "resumes") {
    return NextResponse.json({ error: "Invalid folder" }, { status: 404 });
  }

  if (folder === "resumes") {
    const auth = await requireAdminUser(request);
    if (auth.errorResponse) return auth.errorResponse;
  }

  const fileName = path.basename(rawFile);
  if (!fileName || fileName !== rawFile || fileName.includes("..")) {
    return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
  }

  const fullPath = path.join(getUploadBaseDir(), folder, fileName);
  if (!existsSync(fullPath)) {
    return NextResponse.json({ error: "Uploaded file not found" }, { status: 404 });
  }

  const ext = path.extname(fileName).toLowerCase();
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";
  const buffer = readFileSync(fullPath);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control":
        folder === "resumes" ? "private, no-store" : "public, max-age=31536000, immutable",
    },
  });
}
