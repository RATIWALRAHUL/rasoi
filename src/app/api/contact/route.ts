import { NextResponse, type NextRequest } from "next/server";
import { contactPageContent } from "@/data/contact-content";
import {
  buildMailtoHref,
  validateContactForm,
  type ContactFormValues,
} from "@/lib/contact/schema";

const noStoreHeaders = { "Cache-Control": "no-store" };

function parseBody(raw: unknown): ContactFormValues | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (
    typeof r.fullName !== "string" ||
    typeof r.phone !== "string" ||
    typeof r.email !== "string" ||
    typeof r.subject !== "string" ||
    typeof r.message !== "string"
  ) {
    return null;
  }
  return {
    fullName: r.fullName.trim(),
    phone: r.phone.trim(),
    email: r.email.trim(),
    subject: r.subject.trim(),
    message: r.message.trim(),
  };
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const values = parseBody(raw);
  if (!values) {
    return NextResponse.json(
      { ok: false, error: "Missing required contact fields." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const fieldErrors = validateContactForm(values);
  if (Object.keys(fieldErrors).length > 0) {
    const firstMsg = Object.values(fieldErrors)[0] ?? "Please review the highlighted fields.";
    return NextResponse.json(
      { ok: false, error: firstMsg, fieldErrors },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipientEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || contactPageContent.cards.email.address;

  // Dispatch through configured webhook endpoint if provided.
  if (webhookUrl) {
    try {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "jaipur-rasoi-contact",
          submittedAt: new Date().toISOString(),
          ...values,
        }),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Unable to reach our enquiry service right now. Please try again or call +91 98765 43210.",
          },
          { status: 502, headers: noStoreHeaders },
        );
      }
      return NextResponse.json(
        {
          ok: true,
          message: "Thank you for contacting Jaipur Rasoi! Our team will respond within 24 hours.",
        },
        { status: 200, headers: noStoreHeaders },
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Network error delivering your message. Please try again or reach us at hello@jaipurrasoi.com.",
        },
        { status: 502, headers: noStoreHeaders },
      );
    }
  }

  // Dispatch through Resend email API if configured in environment.
  if (resendKey) {
    try {
      const upstream = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL?.trim() || "Jaipur Rasoi <onboarding@resend.dev>",
          to: [recipientEmail],
          reply_to: values.email,
          subject: `[Contact] ${values.subject} — ${values.fullName}`,
          text: [
            `Name: ${values.fullName}`,
            `Phone: ${values.phone}`,
            `Email: ${values.email}`,
            `Subject: ${values.subject}`,
            "",
            values.message,
          ].join("\n"),
        }),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Our email relay returned an error. Please email hello@jaipurrasoi.com directly.",
          },
          { status: 502, headers: noStoreHeaders },
        );
      }
      return NextResponse.json(
        {
          ok: true,
          message: "Thank you! Your message has been sent to Jaipur Rasoi.",
        },
        { status: 200, headers: noStoreHeaders },
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Network error sending email. Please reach us directly at hello@jaipurrasoi.com.",
        },
        { status: 502, headers: noStoreHeaders },
      );
    }
  }

  // Transparently report when no external mail/webhook provider is configured yet (never fake success).
  return NextResponse.json(
    {
      ok: false,
      code: "SERVICE_UNCONFIGURED",
      error:
        "Online contact delivery requires configuring CONTACT_WEBHOOK_URL or RESEND_API_KEY on the server. Send your validated message via your email app or call +91 98765 43210 so nothing is lost.",
      mailtoHref: buildMailtoHref(recipientEmail, values),
    },
    { status: 503, headers: noStoreHeaders },
  );
}
