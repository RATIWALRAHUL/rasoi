"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import type { CareerOpening } from "@/data/careers-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { isValidEmail } from "@/lib/auth/validation";
import { normalizePhoneDigits } from "@/lib/contact/schema";

function JobApplicationForm({
  opening,
  defaultName,
  defaultEmail,
  defaultPhone,
  onClose,
}: {
  opening: CareerOpening;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [experienceYears, setExperienceYears] = useState(opening.experience);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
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
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("jobId", opening.id);
      formData.append("jobTitle", opening.title);
      formData.append("preferredDepartment", opening.departmentLabel);
      formData.append("applicantName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("experienceSummary", experienceYears.trim());
      formData.append("message", note.trim() || `Interested in ${opening.title}.`);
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
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex items-start justify-between gap-3 border-b border-border bg-callout/45 px-6 py-4">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-saffron px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-brand">
            {opening.departmentLabel}
          </span>
          <h2 id="job-apply-modal-title" className="mt-1 font-display text-lg font-semibold leading-snug text-brand">
            Apply: {opening.title}
          </h2>
          <p className="mt-0.5 text-[12px] font-medium text-muted">
            {opening.employmentType} • {opening.location} • {opening.experience}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close application modal"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {submittedRef ? (
          <div className="space-y-4 py-2 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e6f4e4] text-[#1b6a30]">
              <Icon name="check" className="size-6" />
            </span>
            <div>
              <h3 className="font-display text-lg font-extrabold text-ink">
                Application Submitted ({submittedRef})
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-body">
                Role: <strong>{opening.title}</strong> ({opening.location})
                {resumeName ? ` · Attached: ${resumeName}` : ""}
              </p>
            </div>
            <p className="rounded-2xl border border-border bg-surface p-4 text-left text-[12.5px] text-body shadow-card">
              Your application is saved with our HR team ({submittedRef}). For quick follow-up, email{" "}
              <a href="mailto:hello@jaipurrasoi.com" className="font-semibold text-brand underline">
                hello@jaipurrasoi.com
              </a>{" "}
              or call +91 98765 43210.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 cursor-pointer items-center rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-semibold text-[#9b2b14]"
              >
                {error}
              </p>
            )}

            <div>
              <label htmlFor="job-apply-name" className="mb-1 block text-xs font-bold text-ink">
                Full Name
              </label>
              <input
                id="job-apply-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="job-apply-email" className="mb-1 block text-xs font-bold text-ink">
                  Email Address
                </label>
                <input
                  id="job-apply-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div>
                <label htmlFor="job-apply-phone" className="mb-1 block text-xs font-bold text-ink">
                  Mobile Number
                </label>
                <input
                  id="job-apply-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="job-apply-exp" className="mb-1 block text-xs font-bold text-ink">
                  Relevant Experience
                </label>
                <input
                  id="job-apply-exp"
                  type="text"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold text-ink">Resume (PDF/DOCX)</span>
                <label className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand/25 bg-surface px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-canvas">
                  <Icon name="upload" className="size-3.5 shrink-0" />
                  <span className="truncate">{resumeName ?? "Choose Resume File"}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const f = e.target.files?.[0] ?? null;
                      setResumeFile(f);
                      setResumeName(f?.name ?? null);
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="job-apply-note" className="mb-1 block text-xs font-bold text-brand">
                Why Jaipur Rasoi? (Optional)
              </label>
              <textarea
                id="job-apply-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share your culinary specialties, hospitality background, or preferred shift..."
                className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Application →"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export function JobApplicationModal({
  open,
  sessionKey,
  opening,
  defaultName,
  defaultEmail,
  defaultPhone,
  onClose,
}: {
  open: boolean;
  sessionKey: number;
  opening: CareerOpening | null;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open && opening !== null);

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="job-apply-modal-title"
      onClose={onClose}
      className="jr-modal mb-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[88dvh] sm:w-[min(94vw,540px)] sm:rounded-3xl"
    >
      {open && opening && (
        <JobApplicationForm
          key={`${opening.id}-${sessionKey}`}
          opening={opening}
          defaultName={defaultName}
          defaultEmail={defaultEmail}
          defaultPhone={defaultPhone}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

export function TeamStoryModal({
  open,
  onClose,
  onBrowseOpenings,
}: {
  open: boolean;
  onClose: () => void;
  onBrowseOpenings: () => void;
}) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="team-story-modal-title"
      onClose={onClose}
      className="jr-modal m-auto max-h-[90dvh] w-[min(94vw,580px)] flex-col overflow-hidden rounded-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border bg-callout/45 px-6 py-4">
        <div>
          <span className="inline-block rounded-full bg-saffron px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-brand">
            Life at Jaipur Rasoi
          </span>
          <h2 id="team-story-modal-title" className="mt-1 font-display text-lg font-semibold text-brand">
            Behind the Kitchens &amp; Courtyard Hospitality
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close team story modal"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto px-6 py-5 text-[15px] leading-[1.65] text-body">
        <p>
          Every morning at 7:00 AM inside our Malviya Nagar and Vaishali Nagar kitchens, senior cooks roast whole Mathania chillies and coriander in cast-iron kadhais while younger commis apprentices learn traditional ember baking for Dal Baati.
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <p className="font-display text-sm font-semibold text-brand">100+ Family Staff</p>
            <p className="mt-1 text-xs text-muted">Across kitchen, halwai sweets, floor, and city delivery.</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <p className="font-display text-sm font-semibold text-brand">Grow From Within</p>
            <p className="mt-1 text-xs text-muted">Over 65% of station leads started as trainees with us.</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <p className="font-display text-sm font-semibold text-brand">Festive Bonuses</p>
            <p className="mt-1 text-xs text-muted">Teej, Diwali &amp; family meal perks across all shifts.</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
          >
            Close Preview
          </button>
          <button
            type="button"
            onClick={onBrowseOpenings}
            className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            Explore Open Roles ↓
          </button>
        </div>
      </div>
    </dialog>
  );
}
