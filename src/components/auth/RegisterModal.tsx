"use client";

import { useState, type FormEvent } from "react";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { Icon } from "@/components/ui/Icon";
import type {
  AuthActionResult,
  AuthUser,
  LegalDocKind,
  RegisterPayload,
  SocialAuthProvider,
} from "@/lib/auth/types";
import {
  validateEmail,
  validateFullName,
  validateMobile,
  validatePassword,
  validateRegisterFields,
  type FieldErrors,
  type RegisterField,
} from "@/lib/auth/validation";

export function RegisterModal({
  onSubmitRegister,
  onSwitchToLogin,
  onOpenLegalDoc,
  onSocialAuth,
}: {
  onSubmitRegister: (payload: RegisterPayload) => Promise<AuthActionResult<AuthUser>>;
  onSwitchToLogin: () => void;
  onOpenLegalDoc: (doc: LegalDocKind) => void;
  onSocialAuth: (provider: SocialAuthProvider) => Promise<AuthActionResult<null>>;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<RegisterField>>({});
  const [submitted, setSubmitted] = useState(false);
  const [banner, setBanner] = useState<{ kind: "error" | "success" | "info"; text: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const validateSingle = (field: RegisterField, val: string | boolean) => {
    let msg: string | undefined;
    if (field === "fullName") msg = validateFullName(String(val));
    if (field === "email") msg = validateEmail(String(val));
    if (field === "mobile") msg = validateMobile(String(val));
    if (field === "password") msg = validatePassword(String(val), true);
    if (field === "agreedToPolicies") {
      msg = val ? undefined : "Accept the Terms & Conditions and Privacy Policy to continue.";
    }
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const nextErrors = validateRegisterFields({
      fullName,
      email,
      mobile,
      password,
      agreedToPolicies,
    });
    setErrors(nextErrors);
    setBanner(null);

    const firstError =
      nextErrors.fullName ??
      nextErrors.email ??
      nextErrors.mobile ??
      nextErrors.password ??
      nextErrors.agreedToPolicies;
    if (firstError) {
      const formEl = e.currentTarget;
      requestAnimationFrame(() => {
        formEl.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmitRegister({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        agreedToPolicies,
      });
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
    <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
      {banner && (
        <div
          role={banner.kind === "error" ? "alert" : "status"}
          className={`rounded-xl border px-3 py-2 text-[11.5px] font-medium leading-snug ${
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

      {/* Full Name */}
      <div>
        <label htmlFor="register-fullname" className="visually-hidden">
          Full Name
        </label>
        <div className="relative flex items-center">
          <Icon name="user" className="pointer-events-none absolute left-3.5 size-4 text-body/70" />
          <input
            id="register-fullname"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (submitted) validateSingle("fullName", e.target.value);
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "register-fullname-error" : undefined}
            className={`jr-input h-10 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              errors.fullName ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
        </div>
        {errors.fullName && (
          <p id="register-fullname-error" className="mt-0.5 text-[11px] font-medium text-[#b9381c]">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* Email Address */}
      <div>
        <label htmlFor="register-email" className="visually-hidden">
          Email Address
        </label>
        <div className="relative flex items-center">
          <Icon name="mail" className="pointer-events-none absolute left-3.5 size-4 text-body/70" />
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitted) validateSingle("email", e.target.value);
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={`jr-input h-10 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              errors.email ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
        </div>
        {errors.email && (
          <p id="register-email-error" className="mt-0.5 text-[11px] font-medium text-[#b9381c]">
            {errors.email}
          </p>
        )}
      </div>

      {/* Mobile Number */}
      <div>
        <label htmlFor="register-mobile" className="visually-hidden">
          Mobile Number
        </label>
        <div className="relative flex items-center">
          <Icon
            name="phone"
            className="pointer-events-none absolute left-3.5 size-4 text-body/70"
          />
          <input
            id="register-mobile"
            name="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => {
              setMobile(e.target.value);
              if (submitted) validateSingle("mobile", e.target.value);
            }}
            aria-invalid={Boolean(errors.mobile)}
            aria-describedby={errors.mobile ? "register-mobile-error" : undefined}
            className={`jr-input h-10 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
              errors.mobile ? "border-[#c83e21]" : "border-[#e6dcd2]"
            }`}
          />
        </div>
        {errors.mobile && (
          <p id="register-mobile-error" className="mt-0.5 text-[11px] font-medium text-[#b9381c]">
            {errors.mobile}
          </p>
        )}
      </div>

      {/* Password (persistent hint above input prevents focus/blur layout shift & keyboard overlap) */}
      <div>
        <label htmlFor="register-password" className="visually-hidden">
          Password
        </label>
        <p
          id="register-password-hint"
          className={`mb-1 text-[10.5px] font-medium leading-tight ${
            errors.password
              ? "text-[#b9381c]"
              : passwordFocused
                ? "text-ink"
                : "text-body/65"
          }`}
        >
          8+ characters with at least one letter and number
        </p>
        <div className="relative flex items-center">
          <Icon name="lock" className="pointer-events-none absolute left-3.5 size-4 text-body/70" />
          <input
            id="register-password"
            name="newPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            required
            placeholder="Password"
            value={password}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            onChange={(e) => {
              setPassword(e.target.value);
              if (submitted) validateSingle("password", e.target.value);
            }}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              [
                passwordFocused || errors.password ? "register-password-hint" : null,
                errors.password ? "register-password-error" : null,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={`jr-input h-10 w-full rounded-xl border bg-white pl-10 pr-11 text-[13.5px] font-medium text-ink placeholder:text-body/60 focus:border-umber focus:outline-none ${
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
          <p id="register-password-error" className="mt-0.5 text-[11px] font-medium text-[#b9381c]">
            {errors.password}
          </p>
        )}
      </div>

      {/* Terms & Privacy Agreement */}
      <div className="pt-0.5">
        <div className="flex items-start gap-2 text-[11.5px] font-medium leading-snug text-body">
          <input
            id="register-policies"
            name="agreedToPolicies"
            type="checkbox"
            checked={agreedToPolicies}
            onChange={(e) => {
              const checked = e.target.checked;
              setAgreedToPolicies(checked);
              if (submitted) validateSingle("agreedToPolicies", checked);
            }}
            aria-invalid={Boolean(errors.agreedToPolicies)}
            aria-describedby={errors.agreedToPolicies ? "register-policies-error" : undefined}
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-[#d6c9bc] accent-umber"
          />
          <label htmlFor="register-policies" className="cursor-pointer select-none">
            I agree to the{" "}
            <button
              type="button"
              onClick={() => onOpenLegalDoc("terms")}
              className="cursor-pointer font-semibold text-brand underline underline-offset-2 hover:text-body"
            >
              Terms &amp; Conditions
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => onOpenLegalDoc("privacy")}
              className="cursor-pointer font-semibold text-brand underline underline-offset-2 hover:text-body"
            >
              Privacy Policy
            </button>
          </label>
        </div>
        {errors.agreedToPolicies && (
          <p id="register-policies-error" className="mt-0.5 text-[11.5px] font-medium text-[#b9381c]">
            {errors.agreedToPolicies}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{submitting ? "Creating Account..." : "Create Account"}</span>
        <Icon name="arrow" className="size-4" />
      </button>

      <SocialAuthButtons dividerLabel="or sign up with" onSelectProvider={handleSocial} />

      <p className="pt-1.5 text-center text-[12.5px] font-medium text-body">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="cursor-pointer font-semibold text-brand underline-offset-2 hover:underline"
        >
          Log In
        </button>
      </p>
    </form>
  );
}
