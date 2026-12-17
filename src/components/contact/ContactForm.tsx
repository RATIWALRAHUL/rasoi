"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { contactPageContent } from "@/data/contact-content";
import {
  CONTACT_SUBJECTS,
  validateContactField,
  validateContactForm,
  type ContactField,
  type ContactFieldErrors,
  type ContactFormValues,
} from "@/lib/contact/schema";

const initialValues: ContactFormValues = {
  fullName: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

type SubmitBanner =
  | { kind: "success"; text: string }
  | { kind: "error"; text: string; mailtoHref?: string };

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [banner, setBanner] = useState<SubmitBanner | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFieldChange = (field: ContactField, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (submitted) {
      const err = validateContactField(field, nextValue);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitted(true);
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    setBanner(null);

    const firstError =
      validationErrors.fullName ??
      validationErrors.phone ??
      validationErrors.email ??
      validationErrors.subject ??
      validationErrors.message;
    if (firstError) {
      const formEl = e.currentTarget;
      requestAnimationFrame(() => {
        formEl.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: ContactFieldErrors;
        mailtoHref?: string;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setBanner({
          kind: "error",
          text: data.error || "Unable to submit your message right now. Please try again.",
          mailtoHref: data.mailtoHref,
        });
        return;
      }

      setValues(initialValues);
      setSubmitted(false);
      setErrors({});
      setBanner({
        kind: "success",
        text: data.message || "Your message has been sent to Jaipur Rasoi.",
      });
    } catch {
      setBanner({
        kind: "error",
        text: "Network error while sending your message. Please try again or call +91 98765 43210.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-200 hover:shadow-card-hover">
      <h2 className="inline-block font-display text-2xl font-bold leading-tight text-brand">
        <span className="relative inline-block pb-2">
          {contactPageContent.form.title}
          <svg
            aria-hidden="true"
            viewBox="0 0 90 10"
            fill="none"
            className="absolute bottom-0 left-0 h-2 w-16 text-saffron"
          >
            <path
              d="M2 7.5C24 2 56 1.5 88 5"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
        {banner && (
          <div
            role={banner.kind === "error" ? "alert" : "status"}
            className={`rounded-2xl border px-4 py-3 text-[13px] font-medium leading-relaxed ${
              banner.kind === "success"
                ? "border-[#1b7a3d]/30 bg-[#eef7e8] text-[#176332]"
                : "border-[#c83e21]/30 bg-[#fdece8] text-[#9b2b14]"
            }`}
          >
            <p>{banner.text}</p>
            {banner.kind === "error" && banner.mailtoHref && (
              <a
                href={banner.mailtoHref}
                className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-cocoa"
              >
                <Icon name="mail" className="size-3.5" />
                <span>Send via Email App (hello@jaipurrasoi.com)</span>
              </a>
            )}
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          {/* Full Name */}
          <div>
            <label htmlFor="contact-fullname" className="visually-hidden">
              Full Name
            </label>
            <input
              id="contact-fullname"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              placeholder="Full Name *"
              value={values.fullName}
              onChange={(e) => handleFieldChange("fullName", e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "contact-fullname-error" : undefined}
              className={`jr-input h-11 w-full rounded-xl border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron ${
                errors.fullName ? "border-[#c83e21]" : "border-border"
              }`}
            />
            {errors.fullName && (
              <p id="contact-fullname-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label htmlFor="contact-phone" className="visually-hidden">
              Phone Number
            </label>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="Phone Number *"
              value={values.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "contact-phone-error" : undefined}
              className={`jr-input h-11 w-full rounded-xl border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron ${
                errors.phone ? "border-[#c83e21]" : "border-border"
              }`}
            />
            {errors.phone && (
              <p id="contact-phone-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="contact-email" className="visually-hidden">
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="Email Address *"
            value={values.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={`jr-input h-11 w-full rounded-xl border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron ${
              errors.email ? "border-[#c83e21]" : "border-border"
            }`}
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
              {errors.email}
            </p>
          )}
        </div>

        {/* Subject */}
        <div>
          <label htmlFor="contact-subject" className="visually-hidden">
            Subject
          </label>
          <div className="relative">
            <select
              id="contact-subject"
              name="subject"
              required
              value={values.subject}
              onChange={(e) => handleFieldChange("subject", e.target.value)}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "contact-subject-error" : undefined}
              className={`jr-input h-11 w-full cursor-pointer appearance-none rounded-xl border bg-surface pl-4 pr-10 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-saffron ${
                values.subject ? "text-brand" : "text-muted/75"
              } ${errors.subject ? "border-[#c83e21]" : "border-border"}`}
            >
              <option value="" disabled>
                Subject *
              </option>
              {CONTACT_SUBJECTS.map((option) => (
                <option key={option} value={option} className="text-brand">
                  {option}
                </option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
          </div>
          {errors.subject && (
            <p id="contact-subject-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
              {errors.subject}
            </p>
          )}
        </div>

        {/* Your Message */}
        <div>
          <label htmlFor="contact-message" className="visually-hidden">
            Your Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            placeholder="Your Message *"
            value={values.message}
            onChange={(e) => handleFieldChange("message", e.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={`jr-input w-full resize-y rounded-xl border bg-surface p-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron ${
              errors.message ? "border-[#c83e21]" : "border-border"
            }`}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1 text-[11.5px] font-medium text-[#b9381c]">
              {errors.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{submitting ? "Sending Message..." : contactPageContent.form.submitLabel}</span>
          <Icon name="arrow" className="size-4" />
        </button>
      </form>
    </div>
  );
}
