"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { Icon } from "@/components/ui/Icon";
import type {
  AuthActionResult,
  AuthUser,
  LoginCredentials,
  SocialAuthProvider,
} from "@/lib/auth/types";
import {
  validateEmailOrMobile,
  validateLoginFields,
  type FieldErrors,
  type LoginField,
} from "@/lib/auth/validation";

export function LoginModal({
  signedInUser,
  onSubmitLogin,
  onSwitchToRegister,
  onOpenForgotPassword,
  onSocialAuth,
  onSignOut,
  onClose,
}: {
  signedInUser: AuthUser | null;
  onSubmitLogin: (creds: LoginCredentials) => Promise<AuthActionResult<AuthUser>>;
  onSwitchToRegister: () => void;
  onOpenForgotPassword: () => void;
  onSocialAuth: (provider: SocialAuthProvider) => Promise<AuthActionResult<null>>;
  onSignOut: () => Promise<void>;
  onClose: () => void;
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<LoginField>>({});
  const [submitted, setSubmitted] = useState(false);
  const [banner, setBanner] = useState<{ kind: "error" | "success" | "info"; text: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  if (signedInUser) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#1b7a3d]/25 bg-[#eef7e8] p-4 text-[#176332]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em]">
            Local Preview Session Active
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-ink">
            {signedInUser.fullName}
          </p>
          <p className="mt-0.5 text-xs text-body">{signedInUser.emailOrMobile}</p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-body">
            Preview sign-in keeps your details ready on this device for quicker order handoff. Connect a
            backend auth service when deploying live accounts.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/profile"
            onClick={onClose}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-saffron px-6 text-sm font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            <span>My Profile</span>
            <Icon name="arrow" className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-sm font-semibold text-brand transition-colors hover:bg-brand/5"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const nextErrors = validateLoginFields(identifier, password);
    setErrors(nextErrors);
    setBanner(null);

    if (nextErrors.identifier || nextErrors.password) {
      const formEl = e.currentTarget;
      requestAnimationFrame(() => {
        formEl.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmitLogin({ identifier: identifier.trim(), password, rememberMe });
      setBanner({
        kind: res.ok ? "success" : "error",
        text: res.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocial = async (provider: SocialAuthProvider) => {
    setBanner(null);
    const res = await onSocialAuth(provider);
    setBanner({
      kind: res.ok ? "success" : "info",
      text: res.message,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {banner && (
        <div
          role={banner.kind === "error" ? "alert" : "status"}
          className={`rounded-xl border px-3.5 py-2.5 text-[12px] font-medium leading-snug ${
            banner.kind === "error"
              ? "border-[#c83e21]/30 bg-[#fdece8] text-[#9b2b14]"
              : banner.kind === "success"
                ? "border-[#1b7a3d]/30 bg-[#eef7e8] text-[#176332]"
                : "border-[#b87b2d]/30 bg-[#fff7de] text-[#6d3b13]"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Email or Mobile Number */}
      <div>
        <label htmlFor="login-identifier" className="visually-hidden">
          Email or Mobile Number
        </label>
        <div className="relative flex items-center">
          <Icon
            name="mail"
            className="pointer-events-none absolute left-3.5 size-4 text-body/70"
          />
          <input
            id="login-identifier"
            name="identifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="none"
            required
            placeholder="Email or Mobile Number"
            value={identifier}
            onChange={(e) => {
              const val = e.target.value;
              setIdentifier(val);
              if (submitted) {
                setErrors((prev) => ({ ...prev, identifier: validateEmailOrMobile(val) }));
              }
            }}
            aria-invalid={Boolean(errors.identifier)}
            aria-describedby={errors.identifier ? "login-identifier-error" : undefined}
            className={`jr-input h-11 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              errors.identifier ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
        </div>
        {errors.identifier && (
          <p id="login-identifier-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
            {errors.identifier}
          </p>
        )}
      </div>

      {/* Password with Show/Hide toggle */}
      <div>
        <label htmlFor="login-password" className="visually-hidden">
          Password
        </label>
        <div className="relative flex items-center">
          <Icon
            name="lock"
            className="pointer-events-none absolute left-3.5 size-4 text-body/70"
          />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => {
              const val = e.target.value;
              setPassword(val);
              if (submitted) {
                setErrors((prev) => ({
                  ...prev,
                  password: !val
                    ? "Enter your password."
                    : val.length < 6
                      ? "Password must be at least 6 characters."
                      : undefined,
                }));
              }
            }}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            className={`jr-input h-11 w-full rounded-xl border bg-white pl-10 pr-11 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              errors.password ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 grid size-8 cursor-pointer place-items-center rounded-lg text-body/75 transition-colors hover:bg-cream hover:text-ink"
          >
            <Icon name={showPassword ? "eye" : "eye-off"} className="size-4" />
          </button>
        </div>
        {errors.password && (
          <p id="login-password-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
            {errors.password}
          </p>
        )}
      </div>

      {/* Remember Me & Forgot Password */}
      <div className="flex items-center justify-between gap-2 pt-0.5 text-[12.5px]">
        <label className="inline-flex cursor-pointer select-none items-center gap-2 font-medium text-body">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="size-4 cursor-pointer rounded border-[#d6c9bc] accent-umber"
          />
          <span>Remember me</span>
        </label>

        <button
          type="button"
          onClick={onOpenForgotPassword}
          className="cursor-pointer font-semibold text-brand underline-offset-2 hover:underline"
        >
          Forgot Password?
        </button>
      </div>

      {/* Primary CTA */}
      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{submitting ? "Signing In..." : "Log In"}</span>
        <Icon name="arrow" className="size-4" />
      </button>

      <SocialAuthButtons dividerLabel="or continue with" onSelectProvider={handleSocial} />

      <p className="pt-2 text-center text-[12.5px] font-medium text-body">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="cursor-pointer font-semibold text-brand underline-offset-2 hover:underline"
        >
          Register Now
        </button>
      </p>
    </form>
  );
}

export function ForgotPasswordView({
  onSubmitReset,
  onBackToLogin,
}: {
  onSubmitReset: (identifier: string) => Promise<AuthActionResult<null>>;
  onBackToLogin: () => void;
}) {
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmailOrMobile(identifier);
    setError(err);
    setStatusMessage(null);
    if (err) return;

    setSubmitting(true);
    try {
      const res = await onSubmitReset(identifier.trim());
      if (res.ok) {
        setStatusMessage(res.message);
      } else {
        setError(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="text-[13px] font-medium leading-relaxed text-body">
        Enter the email address or 10-digit mobile number linked to your Jaipur Rasoi account and
        we&apos;ll email you a link to set a new password.
      </p>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#1b7a3d]/30 bg-[#eef7e8] px-3.5 py-2.5 text-[12px] font-medium leading-snug text-[#176332]"
        >
          {statusMessage}
        </div>
      )}

      <div>
        <label htmlFor="forgot-identifier" className="visually-hidden">
          Registered Email or Mobile Number
        </label>
        <div className="relative flex items-center">
          <Icon
            name="mail"
            className="pointer-events-none absolute left-3.5 size-4 text-body/70"
          />
          <input
            id="forgot-identifier"
            name="recoveryIdentifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            spellCheck={false}
            required
            placeholder="Email or Mobile Number"
            value={identifier}
            onChange={(e) => {
              const val = e.target.value;
              setIdentifier(val);
              if (error) setError(validateEmailOrMobile(val));
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "forgot-identifier-error" : undefined}
            className={`jr-input h-11 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              error ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
        </div>
        {error && (
          <p id="forgot-identifier-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{submitting ? "Sending..." : "Send Reset Link"}</span>
        <Icon name="arrow" className="size-4" />
      </button>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onBackToLogin}
          className="cursor-pointer text-[12.5px] font-semibold text-brand underline-offset-2 hover:underline"
        >
          Back to Login
        </button>
      </div>
    </form>
  );
}
