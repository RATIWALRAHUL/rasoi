"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  careerDepartmentFilters,
  type CareerDepartmentId,
} from "@/data/careers-content";
import type { ApplicationStatus, DbApplication, DbJob } from "@/lib/backend/types";

const APP_STATUSES: ApplicationStatus[] = [
  "New",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
];

export function CareersCmsPanel({
  jobs,
  applications,
  onRefresh,
}: {
  jobs: DbJob[];
  applications: DbApplication[];
  onRefresh: () => Promise<void>;
}) {
  const [newJobOpen, setNewJobOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] =
    useState<Exclude<CareerDepartmentId, "all">>("kitchen-culinary");
  const [location, setLocation] = useState("Malviya Nagar");
  const [experience, setExperience] = useState("2–4 yrs exp");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const createJob = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          department,
          location: location.trim(),
          experience: experience.trim(),
          description: description.trim(),
        }),
      });
      if (res.ok) {
        setFeedback(`Posted opening: "${title.trim()}".`);
        setTitle("");
        setDescription("");
        setNewJobOpen(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleJobOpen = async (job: DbJob) => {
    const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: !job.isOpen }),
    });
    if (res.ok) {
      setFeedback(`Job "${job.title}" ${!job.isOpen ? "reopened" : "paused"}.`);
      await onRefresh();
    }
  };

  const deleteJob = async (job: DbJob) => {
    const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback(`Removed opening "${job.title}".`);
      await onRefresh();
    }
  };

  const updateApplicationStatus = async (
    app: DbApplication,
    status: ApplicationStatus,
  ) => {
    const res = await fetch(`/api/applications/${encodeURIComponent(app.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`${app.applicantName} marked "${status}".`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <p
          role="status"
          className="inline-block rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12.5px] font-semibold text-[#1d6b34]"
        >
          {feedback}
        </p>
      )}

      {/* Job Openings Manager */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-brand">
              Open Positions ({jobs.length})
            </h2>
            <p className="text-[13px] text-muted">
              Manage active roles published on /careers
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewJobOpen((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand hover:bg-saffron-hover"
          >
            <Icon name="plus" className="size-4" />
            <span>Post New Opening</span>
          </button>
        </div>

        {newJobOpen && (
          <form
            onSubmit={createJob}
            className="space-y-3 rounded-2xl border border-saffron-hover/50 bg-callout/45 p-5 shadow-card"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Role Title (e.g. Halwai Master)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
              <select
                value={department}
                onChange={(e) =>
                  setDepartment(e.target.value as Exclude<CareerDepartmentId, "all">)
                }
                className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
              >
                {careerDepartmentFilters
                  .filter((d) => d.id !== "all")
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
              </select>
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
              <input
                type="text"
                placeholder="Experience (e.g. 2–4 yrs)"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                required
                placeholder="Short role summary..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-11 min-w-[240px] flex-1 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
              <button
                type="submit"
                disabled={saving}
                className="h-11 cursor-pointer rounded-full bg-brand px-6 text-xs font-semibold text-white hover:bg-cocoa"
              >
                {saving ? "Posting..." : "Publish Role"}
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[15.5px] font-semibold text-brand">
                    {job.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      job.isOpen
                        ? "bg-[#e7f4e9] text-[#1d6b34]"
                        : "bg-canvas text-muted"
                    }`}
                  >
                    {job.isOpen ? "Open" : "Paused"}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted">
                  {job.departmentLabel} · {job.location} · {job.experience}
                </p>
                <p className="mt-2 text-[12.5px] text-body">{job.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => void toggleJobOpen(job)}
                  className="h-8 cursor-pointer rounded-full border border-border bg-canvas px-3 text-[11.5px] font-semibold text-brand hover:bg-callout"
                >
                  {job.isOpen ? "Pause Role" : "Reopen Role"}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteJob(job)}
                  aria-label={`Delete ${job.title}`}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#c83e21]/25 text-[#9b2b14] hover:bg-[#fdece8]"
                >
                  <Icon name="trash" className="size-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Candidate Applications & Uploaded Resumes */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-brand">
            Candidate Applications &amp; Resumes ({applications.length})
          </h2>
          <p className="text-[13px] text-muted">
            Review applicants, download PDF/DOCX resumes, and advance hiring stages
          </p>
        </div>

        <div className="space-y-4">
          {applications.map((app) => (
            <article
              key={app.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div className="min-w-[min(100%,16rem)] flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-callout px-2.5 py-0.5 text-[11px] font-bold text-brand">
                    {app.applicationRef}
                  </span>
                  <h3 className="font-display text-[16px] font-semibold text-brand">
                    {app.applicantName}
                  </h3>
                  <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    {app.jobTitle || app.preferredDepartment}
                  </span>
                </div>
                <p className="text-[12.5px] text-muted">
                  {app.email} · {app.phone}
                  {app.experienceSummary ? ` · ${app.experienceSummary}` : ""}
                </p>
                <p className="text-[13px] text-body">{app.message}</p>
                {app.resumeFileName && (
                  <div className="pt-1">
                    {app.resumeUrl ? (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-callout px-3 py-1 text-[12px] font-semibold text-brand hover:bg-saffron"
                      >
                        <Icon name="upload" className="size-3.5" />
                        <span>Download Resume: {app.resumeFileName}</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-3 py-1 text-[12px] font-medium text-muted">
                        Resume on file: {app.resumeFileName}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`status-${app.id}`}>
                  Application status for {app.applicantName}
                </label>
                <select
                  id={`status-${app.id}`}
                  value={app.status}
                  onChange={(e) =>
                    void updateApplicationStatus(
                      app,
                      e.target.value as ApplicationStatus,
                    )
                  }
                  className="h-10 cursor-pointer rounded-full border border-border bg-callout px-4 text-[12.5px] font-bold text-brand"
                >
                  {APP_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
