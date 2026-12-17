"use client";

import { useState, type FormEvent } from "react";
import { HawaMahalArtwork } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { isValidEmail } from "@/lib/auth/validation";

function MandalaCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      className={className}
    >
      <circle cx="0" cy="0" r="34" />
      <circle cx="0" cy="0" r="54" strokeDasharray="3 3" />
      <circle cx="0" cy="0" r="76" />
      <circle cx="0" cy="0" r="98" strokeDasharray="4 4" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * Math.PI) / 22;
        const x = Math.cos(angle) * 102;
        const y = Math.sin(angle) * 102;
        return <line key={i} x1="0" y1="0" x2={x.toFixed(1)} y2={y.toFixed(1)} />;
      })}
    </svg>
  );
}

export function BlogNewsletterBanner() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !isValidEmail(cleaned)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to subscribe right now.");
        return;
      }
      setSubscribedEmail(cleaned);
      setEmail("");
    } catch {
      setError("Network error subscribing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="newsletter-banner-heading"
      className="relative mt-12 overflow-hidden rounded-3xl bg-brand px-6 py-10 text-center text-white shadow-card md:mt-16 sm:px-10 sm:py-12"
    >
      {/* Decorative Heritage Line-Art */}
      <MandalaCorner className="pointer-events-none absolute left-0 top-0 size-28 text-saffron/25 sm:size-36" />
      <MandalaCorner className="pointer-events-none absolute right-0 top-0 size-28 -scale-x-100 text-saffron/25 sm:size-36" />
      <HawaMahalArtwork className="pointer-events-none absolute -bottom-1 left-2 h-[110px] w-auto text-saffron/25 sm:left-6 sm:h-[155px]" />

      <div className="relative z-10 mx-auto max-w-xl">
        <h2
          id="newsletter-banner-heading"
          className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl"
        >
          Get Royal Recipes &amp; Festive Offers in Your Inbox
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.65] text-white/80">
          Subscribe to our newsletter for traditional Rajasthani cooking tips, secret recipes, and special Jaipur Rasoi event invites.
        </p>

        {subscribedEmail ? (
          <div
            role="status"
            className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-saffron/40 bg-white/10 px-4 py-3 text-xs font-semibold text-callout"
          >
            <Icon name="check" className="size-4 text-saffron" />
            <span>
              Subscribed <strong>{subscribedEmail}</strong> for royal recipes &amp; festive updates.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mx-auto mt-6 max-w-md">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                id="blog-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter your email address"
                aria-label="Email address for recipe newsletter"
                aria-invalid={error ? "true" : "false"}
                className="h-11 min-w-0 flex-1 rounded-full bg-surface px-5 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-60"
              >
                <span>{submitting ? "Subscribing..." : "Subscribe"}</span>
                <Icon name="arrow" className="size-4" />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-xs font-semibold text-[#ffd9d0]">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
