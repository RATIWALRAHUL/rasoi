import { createHash } from "node:crypto";

export const RESET_TTL_MS = 30 * 60 * 1000;
export const RESET_THROTTLE_MS = 60 * 1000;

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
