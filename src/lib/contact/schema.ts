export const CONTACT_SUBJECTS = [
  "General Enquiry",
  "Food & Menu Enquiry",
  "Order Related",
  "Delivery Related",
  "Feedback",
  "Partnership",
  "Other",
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export type ContactFormValues = {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactField = keyof ContactFormValues;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:91|0)?([6-9]\d{9})$/;

export function normalizePhoneDigits(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-().+]/g, "");
  const match = PHONE_RE.exec(cleaned);
  return match ? match[1] : null;
}

export function validateContactField(field: ContactField, value: string): string | undefined {
  const trimmed = value.trim();

  switch (field) {
    case "fullName": {
      if (!trimmed) return "Enter your full name.";
      if (trimmed.length < 2 || !/^[\p{L}\s'.-]+$/u.test(trimmed)) {
        return "Name should be at least 2 letters.";
      }
      return undefined;
    }
    case "phone": {
      if (!trimmed) return "Enter your phone number.";
      if (!normalizePhoneDigits(trimmed)) {
        return "Enter a valid 10-digit Indian phone number.";
      }
      return undefined;
    }
    case "email": {
      if (!trimmed) return "Enter your email address.";
      if (!EMAIL_RE.test(trimmed)) {
        return "Enter an email address in the format name@example.com.";
      }
      return undefined;
    }
    case "subject": {
      if (!CONTACT_SUBJECTS.includes(trimmed as ContactSubject)) {
        return "Select a valid enquiry subject.";
      }
      return undefined;
    }
    case "message": {
      if (!trimmed) return "Enter your message.";
      if (trimmed.length < 10) {
        return "Please enter at least 10 characters so our team can assist you.";
      }
      if (trimmed.length > 2000) {
        return "Please keep your message under 2,000 characters.";
      }
      return undefined;
    }
  }
}

export function validateContactForm(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  (Object.keys(values) as ContactField[]).forEach((field) => {
    const err = validateContactField(field, values[field]);
    if (err) errors[field] = err;
  });
  return errors;
}

export function buildMailtoHref(
  recipientEmail: string,
  values: Partial<ContactFormValues>,
): string {
  const subject = `[Jaipur Rasoi Contact] ${values.subject || "General Enquiry"}`;
  const lines = [
    `Name: ${values.fullName || ""}`,
    `Phone: ${values.phone || ""}`,
    `Email: ${values.email || ""}`,
    "",
    values.message || "",
  ];
  const params = new URLSearchParams({
    subject,
    body: lines.join("\n"),
  });
  return `mailto:${recipientEmail}?${params.toString()}`;
}
