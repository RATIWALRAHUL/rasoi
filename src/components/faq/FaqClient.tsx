"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { HawaMahalArtwork } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import {
  faqCategoryFilters,
  faqItems,
  type FaqCategoryId,
  type FaqItem,
} from "@/data/faq-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";

function FloralCornerMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 110"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      className={className}
    >
      <path d="M8 8c18 2 34 12 46 26M8 8c2 18 12 34 26 46" />
      <path d="M22 8c14 14 28 20 44 20M8 22c14 14 20 28 20 44" />
      <circle cx="24" cy="24" r="7" />
      <circle cx="46" cy="20" r="4" />
      <circle cx="20" cy="46" r="4" />
      <circle cx="58" cy="42" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="42" cy="58" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

const quickChatPrompts = [
  "Check order delivery status",
  "Book banquet or family table",
  "Jain / No-onion no-garlic request",
  "Wedding or corporate catering",
];

function SupportChatModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open);
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [sentNote, setSentNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      setError("Please describe your question (at least 5 characters).");
      return;
    }
    setError(null);
    setSentNote(
      `Thanks! Support note prepared${topic ? ` (${topic})` : ""}. Live chat agents connect once messaging webhooks are enabled — reach our Jaipur desk anytime at +91 98765 43210 or hello@jaipurrasoi.com.`,
    );
    setMessage("");
  };

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="support-chat-title"
      onClose={onClose}
      className="jr-modal mb-0 mt-auto max-h-[90dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[86dvh] sm:w-[min(94vw,480px)] sm:rounded-3xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border bg-callout/45 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-saffron text-brand">
            <Icon name="message-circle" className="size-4.5" />
          </span>
          <div>
            <h2 id="support-chat-title" className="font-display text-lg font-semibold text-brand">
              Jaipur Rasoi Guest Support
            </h2>
            <p className="text-[11.5px] font-medium text-muted">
              10:00 AM – 11:00 PM · Malviya Nagar &amp; Vaishali Nagar Desk
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close support chat modal"
          className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto px-6 py-5">
        <div className="rounded-2xl border border-border bg-surface p-4 text-[13.5px] leading-relaxed text-body shadow-card">
          Khamma Ghani! Pick a common topic below or send your question for instant assistance.
        </div>

        <div className="flex flex-wrap gap-2">
          {quickChatPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setTopic(prompt);
                setMessage(prompt);
                setError(null);
              }}
              className="cursor-pointer rounded-full border border-border bg-surface px-3.5 py-1.5 text-[11.5px] font-semibold text-brand transition-colors hover:bg-callout/70"
            >
              {prompt}
            </button>
          ))}
        </div>

        {sentNote ? (
          <div role="status" className="rounded-2xl border border-[#1b7a3d]/30 bg-[#eef7e8] p-4 text-xs leading-relaxed text-[#176332]">
            <p className="font-bold">{sentNote}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="tel:+919876543210"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand px-5 text-xs font-semibold text-white"
              >
                <Icon name="phone" className="size-3.5" />
                <span>Call +91 98765 43210</span>
              </a>
              <Link
                href="/contact"
                onClick={onClose}
                className="inline-flex h-11 items-center rounded-full border border-brand bg-surface px-5 text-xs font-semibold text-brand"
              >
                Full Contact Form
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {error && (
              <p role="alert" className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-semibold text-[#9b2b14]">
                {error}
              </p>
            )}
            <textarea
              id="support-chat-input"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question about delivery, reservations, menu, or catering..."
              aria-label="Your support question"
              className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
            />
            <div className="flex items-center justify-between gap-2">
              <a
                href="tel:+919876543210"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Call Desk Instead
              </a>
              <button
                type="submit"
                className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                Send Question →
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

export function FaqClient({
  initialCategory,
  initialFaqs = faqItems,
}: {
  initialCategory: FaqCategoryId;
  initialFaqs?: FaqItem[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>(initialCategory);
  const [openIds, setOpenIds] = useState<Set<string>>(() =>
    initialFaqs[0] ? new Set([initialFaqs[0].id]) : new Set(),
  );
  const [chatOpen, setChatOpen] = useState(false);

  const visibleFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialFaqs.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${item.question} ${item.answer} ${item.keywords.join(" ")}`.toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [activeCategory, initialFaqs, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCategorySelect = (catId: FaqCategoryId) => {
    setActiveCategory(catId);
    const firstMatch = initialFaqs.find((item) => catId === "all" || item.category === catId);
    if (firstMatch) {
      setOpenIds(new Set([firstMatch.id]));
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (visibleFaqs[0]) {
      setOpenIds(new Set([visibleFaqs[0].id]));
    }
  };

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-[13px] font-medium text-muted">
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
              Help &amp; FAQ
            </li>
          </ol>
        </nav>

        {/* Page Header */}
        <div className="mt-3 max-w-2xl">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-body sm:text-base">
            Find quick answers about orders, delivery, dining reservations, catering, and our
            pure-veg kitchen
          </p>
        </div>

        {/* Large Rounded Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search frequently asked questions"
          className="mt-6 flex h-12 items-center gap-2 rounded-full border border-border bg-surface p-1 shadow-card transition-all duration-200 focus-within:ring-2 focus-within:ring-saffron"
        >
          <Icon name="search" className="ml-3.5 size-4.5 shrink-0 text-muted" />
          <input
            id="faq-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your question, e.g., delivery time, refund, thali..."
            aria-label="Search FAQ questions"
            className="min-w-0 flex-1 bg-transparent px-1 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear FAQ search"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-brand"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            Search
          </button>
        </form>

        {/* Horizontal Filter Pills */}
        <div
          role="group"
          aria-label="Filter questions by topic"
          className="mt-5 flex items-center gap-2.5 overflow-x-auto pb-1 sm:flex-wrap"
        >
          {faqCategoryFilters.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategorySelect(cat.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? "border-saffron bg-saffron text-brand shadow-card"
                    : "border-border bg-surface text-body hover:border-brand/25 hover:bg-callout/45 hover:text-brand"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Stacked FAQ Accordion List */}
        <section aria-label="FAQ items" className="mt-8 space-y-4">
          {visibleFaqs.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
              <p className="font-display text-lg font-semibold text-brand">
                No answers matched &ldquo;{searchQuery.trim()}&rdquo;
              </p>
              <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">
                Try keywords like delivery, pure veg, Jain, banquet, refund, or reset filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleCategorySelect("all");
                }}
                className="mt-4 inline-flex h-11 cursor-pointer items-center rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                Show All Questions
              </button>
            </div>
          ) : (
            visibleFaqs.map((item) => {
              const isOpen = openIds.has(item.id);
              const panelId = `${item.id}-panel`;
              const headingId = `${item.id}-button`;

              return (
                <article
                  key={item.id}
                  id={item.id}
                  className="scroll-mt-24 rounded-2xl border border-border bg-surface shadow-card transition-all duration-200 hover:shadow-card-hover"
                >
                  <h3>
                    <button
                      id={headingId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 p-6 text-left"
                    >
                      <span className="font-display text-lg font-semibold leading-snug text-brand">
                        {item.question}
                      </span>

                      <span className="flex shrink-0 items-center gap-2 text-saffron-hover">
                        {!isOpen && <Icon name="plus" className="size-4" />}
                        <Icon
                          name="chevron-down"
                          className={`size-4.5 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-saffron-hover" : "text-muted"
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={headingId}
                      className="border-t border-border px-6 pb-6 pt-4 text-[15px] leading-[1.65] text-body"
                    >
                      {item.answer}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>

        {/* Still Need Help? Support Callout Banner */}
        <section
          aria-labelledby="support-banner-heading"
          className="relative mt-12 overflow-hidden rounded-3xl bg-brand px-6 py-9 text-white shadow-card md:mt-16 sm:px-9 sm:py-11"
        >
          {/* Delicate Gold Heritage Artwork */}
          <FloralCornerMotif className="pointer-events-none absolute left-2 top-2 size-24 text-saffron/30 sm:size-28" />
          <FloralCornerMotif className="pointer-events-none absolute right-2 top-2 size-24 -scale-x-100 text-saffron/30 sm:size-28" />
          <HawaMahalArtwork className="pointer-events-none absolute -bottom-2 left-3 h-[110px] w-auto text-saffron/20 sm:left-8 sm:h-[145px]" />
          <HawaMahalArtwork className="pointer-events-none absolute -bottom-2 right-3 h-[110px] w-auto -scale-x-100 text-saffron/20 sm:right-8 sm:h-[145px]" />

          <div className="relative z-10 text-center">
            <h2
              id="support-banner-heading"
              className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl"
            >
              Still Need Help? Our Team Is Here for You
            </h2>
            <p className="mx-auto mt-2.5 max-w-lg text-[15px] leading-[1.65] text-white/80">
              Can&apos;t find the answer you&apos;re looking for? Reach out directly to our guest support team.
            </p>

            {/* 3 Quick Contact Action Cards */}
            <div className="mt-7 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-3">
              <a
                href="tel:+919876543210"
                className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-5 text-brand shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-canvas text-brand">
                  <Icon name="phone" className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[14px] font-semibold text-brand">
                    Call Us: +91 98765 43210
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-muted">
                    Available 10 AM – 11 PM
                  </p>
                </div>
              </a>

              <a
                href="mailto:hello@jaipurrasoi.com"
                className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-5 text-brand shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-canvas text-brand">
                  <Icon name="mail" className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="break-all font-display text-[14px] font-semibold text-brand">
                    Email: hello@jaipurrasoi.com
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-muted">
                    Response within 2 hours
                  </p>
                </div>
              </a>

              <div className="flex items-center rounded-2xl border border-border bg-surface p-5 shadow-card sm:col-span-2 lg:col-span-1">
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
                >
                  <Icon name="message-circle" className="size-4 shrink-0" />
                  <span>Chat with Support</span>
                  <Icon name="arrow" className="size-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </Container>

      <SupportChatModal open={chatOpen} onClose={() => setChatOpen(false)} />
    </main>
  );
}
