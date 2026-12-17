"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { isValidEmail } from "@/lib/auth/validation";
import { normalizePhoneDigits } from "@/lib/contact/schema";

const DEPARTMENTS = [
  "Kitchen & Culinary",
  "Guest Relations & Service",
  "Operations & Management",
  "Logistics & Delivery",
  "General Hospitality",
] as const;

export function OpenApplicationCard() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!normalizePhoneDigits(phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!department) {
      setError("Please choose a preferred department.");
      return;
    }
    if (message.trim().length < 8) {
      setError("Please share a brief note about your experience (at least 8 characters).");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("applicantName", name.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("preferredDepartment", department);
      formData.append("message", message.trim());
      if (resumeFile) {
        formData.append("resume", resumeFile);
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        applicationRef?: string;
      };
      if (!res.ok || !data.applicationRef) {
        setError(data.error ?? "Unable to submit application right now.");
        return;
      }
      setSubmittedRef(data.applicationRef);
    } catch {
      setError("Network error while uploading application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="open-app-heading"
      className="mt-12 rounded-3xl border border-border bg-callout p-6 shadow-card md:mt-16 sm:p-8 lg:p-10"
    >
      <div className="grid items-start gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10">
        <div>
          <h2
            id="open-app-heading"
            className="font-display text-2xl font-bold leading-snug text-brand sm:text-[26px]"
          >
            Can&apos;t see the right role? We&apos;d still love to hear from you!
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-body">
            Send your resume and tell us how you can contribute to Jaipur Rasoi.
          </p>
        </div>

        {submittedRef ? (
          <div
            role="status"
            className="rounded-2xl border border-[#1b7a3d]/30 bg-surface p-6 text-left shadow-card"
          >
            <div className="flex items-center gap-2 text-[#176332]">
              <Icon name="check" className="size-5 shrink-0" />
              <h3 className="font-display text-lg font-semibold">
                Application Submitted ({submittedRef})
              </h3>
            </div>
            <p className="mt-1.5 text-[14px] leading-[1.65] text-body">
              Thank you, <strong>{name}</strong>! Your {department} application{" "}
              {resumeFileName ? `with "${resumeFileName}" ` : ""}has been received by our Jaipur Rasoi hiring team. Questions? Email{" "}
              <a href="mailto:hello@jaipurrasoi.com" className="font-semibold text-brand underline">
                hello@jaipurrasoi.com
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setName("");
                setEmail("");
                setPhone("");
                setDepartment("");
                setResumeFile(null);
                setResumeFileName(null);
                setMessage("");
              }}
              className="mt-4 inline-flex h-11 cursor-pointer items-center rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              Submit Another Application
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3.5 py-2 text-xs font-semibold text-[#9b2b14]"
              >
                {error}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <input
                id="general-app-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                aria-label="Your name"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
              />
              <input
                id="general-app-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Your email address"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
              />
              <input
                id="general-app-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                aria-label="Your phone number"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
              <select
                id="general-app-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                aria-label="Preferred Department"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-[14px] font-medium text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              >
                <option value="">Preferred Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-[13px] font-semibold text-brand transition-colors hover:bg-canvas">
                <Icon name="upload" className="size-4 shrink-0" />
                <span className="truncate">
                  {resumeFileName ?? "Upload Resume (PDF/DOCX)"}
                </span>
                <input
                  id="general-app-resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const selected = e.target.files?.[0] ?? null;
                    setResumeFile(selected);
                    setResumeFileName(selected?.name ?? null);
                  }}
                  className="sr-only"
                />
              </label>
            </div>

            <textarea
              id="general-app-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Brief Message"
              aria-label="Brief message"
              className="w-full rounded-xl border border-border bg-surface p-4 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
            />

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-60"
            >
              <span>{submitting ? "Submitting..." : "Submit Application"}</span>
              <Icon name="arrow" className="size-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
