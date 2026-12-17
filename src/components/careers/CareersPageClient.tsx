"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  JobApplicationModal,
  TeamStoryModal,
} from "@/components/careers/CareersModals";
import { OpenApplicationCard } from "@/components/careers/OpenApplicationCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import {
  careerDepartmentFilters,
  careerOpenings,
  careerPerks,
  teamTestimonials,
  type CareerDepartmentId,
  type CareerOpening,
} from "@/data/careers-content";

export function CareersPageClient({
  initialOpenings = careerOpenings,
}: {
  initialOpenings?: CareerOpening[];
}) {
  const { user } = useAuth();
  const [selectedDept, setSelectedDept] = useState<CareerDepartmentId>("all");
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [applyModal, setApplyModal] = useState<{
    open: boolean;
    sessionKey: number;
    opening: CareerOpening | null;
  }>({
    open: false,
    sessionKey: 0,
    opening: null,
  });

  const matchingOpenings = useMemo(() => {
    if (selectedDept === "all") return initialOpenings;
    return initialOpenings.filter((role) => role.department === selectedDept);
  }, [initialOpenings, selectedDept]);

  const displayedOpenings =
    selectedDept === "all" && !showAllRoles
      ? matchingOpenings.slice(0, 5)
      : matchingOpenings;

  const openRoleApplication = (opening: CareerOpening) => {
    setApplyModal((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      opening,
    }));
  };

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex justify-center text-[13px] font-medium text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="text-brand/80 transition-colors hover:text-brand hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li aria-current="page" className="font-semibold text-brand">
              Careers
            </li>
          </ol>
        </nav>

        {/* Centered Hero Section */}
        <header className="mx-auto mt-3 max-w-3xl text-center">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
            Join the Royal Family of Jaipur Rasoi
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-[15px] leading-[1.65] text-body sm:text-base">
            Preserving Rajasthan&apos;s rich culinary heritage while crafting unforgettable dining
            experiences. Build your career with Jaipur&apos;s favorite authentic restaurant.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#openings"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              <span>View Open Positions</span>
              <span aria-hidden="true">↓</span>
            </a>

            <button
              type="button"
              onClick={() => setStoryModalOpen(true)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-brand bg-transparent px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5"
            >
              <span>Watch Our Team Story</span>
              <Icon name="play" className="size-3.5" />
            </button>
          </div>
        </header>

        {/* Team Hero Banner Photo */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-tile-sand shadow-card">
          <div className="relative aspect-[16/9] w-full sm:aspect-[2.25/1]">
            <Image
              src="/images/careers/team-banner.webp"
              alt="Smiling Jaipur Rasoi chefs in white coats and Rajasthani safas standing beside hospitality staff inside the heritage dining hall"
              width={1360}
              height={600}
              priority
              sizes="(min-width: 1280px) 1140px, 95vw"
              className="size-full object-cover object-[50%_24%]"
            />
          </div>
        </div>

        {/* Section A: Why You'll Love Working Here */}
        <section aria-labelledby="perks-heading" className="mt-12 md:mt-16">
          <div className="text-center">
            <h2
              id="perks-heading"
              className="font-display text-2xl font-bold text-brand sm:text-3xl"
            >
              Why You&apos;ll Love Working Here
            </h2>
            <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">
              We don&apos;t just serve royal food — we cultivate royal talent.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {careerPerks.map((perk) => (
              <article
                key={perk.id}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-xl border border-saffron-hover/35 bg-callout text-brand"
                >
                  <Icon name={perk.icon} className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-brand">
                  {perk.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-[1.65] text-body">
                  {perk.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section B: Explore Current Openings */}
        <section id="openings" aria-labelledby="openings-heading" className="mt-12 scroll-mt-24 md:mt-16">
          <div className="text-center">
            <h2
              id="openings-heading"
              className="font-display text-2xl font-bold text-brand sm:text-3xl"
            >
              Explore Current Openings
            </h2>
            <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">
              Find your role in kitchen, service, management, or operations
            </p>
          </div>

          {/* Filter Tabs */}
          <div
            role="group"
            aria-label="Filter job openings by department"
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
          >
            {careerDepartmentFilters.map((dept) => {
              const active = selectedDept === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedDept(dept.id);
                    if (dept.id !== "all") setShowAllRoles(false);
                  }}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                    active
                      ? "border-saffron bg-saffron text-brand shadow-card"
                      : "border-border bg-surface text-body hover:border-brand/25 hover:bg-callout/45 hover:text-brand"
                  }`}
                >
                  {dept.id === "all" ? `All Openings (${initialOpenings.length})` : dept.label}
                </button>
              );
            })}
          </div>

          {/* Job Cards Grid (5 horizontal row matching mockup desktop) */}
          <div
            className={`mt-6 grid gap-6 ${
              displayedOpenings.length === 1
                ? "mx-auto max-w-sm grid-cols-1"
                : displayedOpenings.length === 2
                  ? "mx-auto max-w-3xl grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            }`}
          >
            {displayedOpenings.map((job) => (
              <article
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold leading-snug text-brand">
                    {job.title}
                  </h3>

                  <ul className="mt-3 space-y-1.5 text-[12.5px] font-medium text-muted">
                    <li className="flex items-center gap-1.5">
                      <Icon
                        name={job.isCityWide ? "pin" : "clock"}
                        className="size-3.5 shrink-0 text-muted"
                      />
                      <span>
                        {job.isCityWide
                          ? job.location
                          : `${job.employmentType} • ${job.location}`}
                      </span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Icon name="briefcase" className="size-3.5 shrink-0 text-muted" />
                      <span>{job.experience}</span>
                    </li>
                  </ul>

                  <p className="mt-3 text-[13.5px] leading-[1.6] text-body">
                    {job.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openRoleApplication(job)}
                  className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-5 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
                >
                  <span>Apply Now</span>
                  <Icon name="arrow" className="size-3.5" />
                </button>
              </article>
            ))}
          </div>

          {selectedDept === "all" && initialOpenings.length > 5 && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowAllRoles((v) => !v)}
                className="cursor-pointer rounded-full border border-border bg-surface px-4 py-2 text-[13px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
              >
                {showAllRoles
                  ? "Show Top 5 Openings"
                  : `View All ${initialOpenings.length} Openings (+${initialOpenings.length - 5} more)`}
              </button>
            </div>
          )}
        </section>

        {/* Section C: General Application / Resume Drop */}
        <OpenApplicationCard />

        {/* Section D: Hear From Our Team */}
        <section aria-labelledby="team-quotes-heading" className="mt-12 md:mt-16">
          <h2
            id="team-quotes-heading"
            className="text-center font-display text-2xl font-bold text-brand sm:text-3xl"
          >
            Hear From Our Team
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {teamTestimonials.map((member) => (
              <blockquote
                key={member.id}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-200 hover:shadow-card-hover"
              >
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-border bg-canvas">
                    <Image
                      src={member.avatarUrl}
                      alt={member.name}
                      width={48}
                      height={48}
                      className="size-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <cite className="block font-display text-[15px] font-semibold not-italic text-brand">
                      {member.name}
                    </cite>
                    <p className="text-[12px] font-medium text-muted">{member.role}</p>
                  </div>
                </div>

                <p className="mt-3.5 text-[15px] leading-[1.65] text-body">
                  {member.quote}
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      </Container>

      <JobApplicationModal
        open={applyModal.open}
        sessionKey={applyModal.sessionKey}
        opening={applyModal.opening}
        defaultName={user?.fullName ?? ""}
        defaultEmail={user?.email ?? ""}
        defaultPhone={user?.mobile ?? ""}
        onClose={() => setApplyModal((prev) => ({ ...prev, open: false }))}
      />

      <TeamStoryModal
        open={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        onBrowseOpenings={() => {
          setStoryModalOpen(false);
          document.getElementById("openings")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </main>
  );
}
