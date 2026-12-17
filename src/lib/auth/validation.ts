export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_DIGITS_RE = /^(?:91|0)?([6-9]\d{9})$/;

export function normalizeMobileDigits(raw: string): string | null {
  const digits = raw.replace(/[\s\-().+]/g, "");
  const match = MOBILE_DIGITS_RE.exec(digits);
  return match ? match[1] : null;
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_RE.test(raw.trim());
}

export function validateEmailOrMobile(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Enter your email address or 10-digit mobile number.";
  }
  if (value.includes("@")) {
    if (!isValidEmail(value)) {
      return "Enter an email address in the format name@example.com.";
    }
    return undefined;
  }
  if (!normalizeMobileDigits(value)) {
    return "Enter a valid email address or 10-digit Indian mobile number.";
  }
  return undefined;
}

export function validateFullName(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Enter your full name.";
  }
  // Allow Unicode letters, spaces, apostrophes, and hyphens across scripts.
  if (trimmed.length < 2 || !/^[\p{L}\s'.-]+$/u.test(trimmed)) {
    return "Name should be at least 2 letters without special symbols.";
  }
  return undefined;
}

export function validateEmail(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Enter your email address.";
  }
  if (!isValidEmail(value)) {
    return "Enter an email address in the format name@example.com.";
  }
  return undefined;
}

export function validateMobile(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Enter your mobile number.";
  }
  if (!normalizeMobileDigits(value)) {
    return "Enter a valid 10-digit Indian mobile number.";
  }
  return undefined;
}

export function validatePassword(raw: string, requireComplexity: boolean): string | undefined {
  if (!raw) {
    return "Enter your password.";
  }
  if (raw.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (requireComplexity && (!/[A-Za-z]/.test(raw) || !/\d/.test(raw))) {
    return "Include at least one letter and one number.";
  }
  return undefined;
}

export type LoginField = "identifier" | "password";

export function validateLoginFields(identifier: string, password: string): FieldErrors<LoginField> {
  const errors: FieldErrors<LoginField> = {};
  const idErr = validateEmailOrMobile(identifier);
  if (idErr) errors.identifier = idErr;
  if (!password) {
    errors.password = "Enter your password.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  return errors;
}

export type RegisterField = "fullName" | "email" | "mobile" | "password" | "agreedToPolicies";

export function validateRegisterFields(values: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  agreedToPolicies: boolean;
}): FieldErrors<RegisterField> {
  const errors: FieldErrors<RegisterField> = {};
  const nameErr = validateFullName(values.fullName);
  if (nameErr) errors.fullName = nameErr;

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  const mobileErr = validateMobile(values.mobile);
  if (mobileErr) errors.mobile = mobileErr;

  const passErr = validatePassword(values.password, true);
  if (passErr) errors.password = passErr;

  if (!values.agreedToPolicies) {
    errors.agreedToPolicies = "Accept the Terms & Conditions and Privacy Policy to continue.";
  }
  return errors;
}

export function deriveDisplayName(identifier: string): string {
  const trimmed = identifier.trim();
  if (trimmed.includes("@")) {
    const local = trimmed.split("@")[0] ?? "Guest";
    const cleaned = local.replace(/[._-]+/g, " ").trim();
    return cleaned ? cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) : "Jaipur Foodie";
  }
  const mobile = normalizeMobileDigits(trimmed);
  return mobile ? `Guest · ${mobile.slice(-4)}` : "Jaipur Foodie";
}
