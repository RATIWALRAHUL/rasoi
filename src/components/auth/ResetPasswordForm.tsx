"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { validatePassword } from "@/lib/auth/validation";

const INPUT =
  "jr-input h-11 w-full rounded-xl border border-[#e6dcd2] bg-white px-3.5 text-[13.5px] font-medium text-ink focus:border-umber focus:outline-none";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const { openLogin } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validatePassword(password, true) ?? (password !== confirm ? "Passwords do not match." : null);
    setError(err ?? null);
    if (err) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (res.ok) setDone(true);
      else setError(data.error ?? "Unable to reset password.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <p role="alert" className="text-[14px] font-medium text-[#b9381c]">
        This reset link is incomplete. Open the link from your email again, or request a new one from
        the login window.
      </p>
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <p role="status" className="rounded-xl border border-[#1b7a3d]/30 bg-[#eef7e8] px-3.5 py-2.5 text-[13px] font-medium text-[#176332]">
          Password updated. You can now log in with your new password.
        </p>
        <button
          type="button"
          onClick={openLogin}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-colors hover:bg-saffron-hover"
        >
          Log In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl bg-[#fdece8] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#9b2b14]">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="new-password" className="mb-1 block text-[12.5px] font-bold text-ink">
          New password
        </label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT}
        />
        <p className="mt-1 text-[11.5px] text-body/70">8+ characters with at least one letter and number</p>
      </div>
      <div>
        <label htmlFor="confirm-password" className="mb-1 block text-[12.5px] font-bold text-ink">
          Confirm new password
        </label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={INPUT}
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-colors hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Updating..." : "Set New Password"}
      </button>
    </form>
  );
}
