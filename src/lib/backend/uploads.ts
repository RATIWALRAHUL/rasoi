import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_RESUME_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/octet-stream", // some browsers send generic mime for .docx
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_BYTES = 8 * 1024 * 1024;

export function getUploadBaseDir(): string {
  const configured = process.env.UPLOAD_LOCAL_DIR?.trim();
  if (!configured) return path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "uploads");
  return path.isAbsolute(configured) ? configured : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function sanitizeBaseName(name: string): string {
  const base = path.basename(name, path.extname(name));
  const clean = base.toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");
  return clean.slice(0, 40) || "file";
}

export type StoredUploadResult = {
  ok: true;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

export type StoredUploadError = {
  ok: false;
  error: string;
  status: number;
};

/**
 * Validates and persists an uploaded image or applicant resume onto local disk (`public/uploads/...`)
 * with pluggable S3 / Cloudinary env configuration hook for production scaling.
 */
export async function storeUploadedFile(
  file: File,
  kind: "image" | "resume",
): Promise<StoredUploadResult | StoredUploadError> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, error: "No valid file received.", status: 400 };
  }

  const ext = path.extname(file.name).toLowerCase();
  const mime = (file.type || "").toLowerCase();

  if (kind === "image") {
    if (!ALLOWED_IMAGE_MIME.has(mime) && ![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
      return {
        ok: false,
        error: "Unsupported image format. Upload PNG, JPG, or WebP.",
        status: 400,
      };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image must be under 5 MB.", status: 400 };
    }
  } else {
    const validExt = [".pdf", ".doc", ".docx"].includes(ext);
    if (!validExt && !ALLOWED_RESUME_MIME.has(mime)) {
      return {
        ok: false,
        error: "Unsupported resume format. Please upload PDF or DOCX.",
        status: 400,
      };
    }
    if (file.size > MAX_RESUME_BYTES) {
      return { ok: false, error: "Resume file must be under 8 MB.", status: 400 };
    }
  }

  const subDir = kind === "image" ? "images" : "resumes";
  const targetDir = path.join(getUploadBaseDir(), subDir);
  mkdirSync(targetDir, { recursive: true });

  const safeExt =
    kind === "image"
      ? ext && [".jpg", ".jpeg", ".png", ".webp"].includes(ext)
        ? ext
        : ".webp"
      : ext && [".pdf", ".doc", ".docx"].includes(ext)
        ? ext
        : ".pdf";

  const uniqueName = `${sanitizeBaseName(file.name)}-${Date.now()}-${randomBytes(3).toString("hex")}${safeExt}`;
  const fullPath = path.join(targetDir, uniqueName);
  const bytes = Buffer.from(await file.arrayBuffer());
  writeFileSync(fullPath, bytes);

  return {
    ok: true,
    url: `/uploads/${subDir}/${uniqueName}`,
    fileName: file.name,
    mimeType: mime || "application/octet-stream",
    sizeBytes: file.size,
  };
}
