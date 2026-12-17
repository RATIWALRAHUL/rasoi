"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { AuthModalShell } from "@/components/auth/AuthModalShell";
import { ForgotPasswordView, LoginModal } from "@/components/auth/LoginModal";
import { RegisterModal } from "@/components/auth/RegisterModal";
import type {
  AuthIntegrationAdapter,
  AuthModalMode,
  AuthUser,
  LegalDocKind,
  LoginCredentials,
  RegisterPayload,
  SocialAuthProvider,
} from "@/lib/auth/types";
import { deriveDisplayName } from "@/lib/auth/validation";

const SESSION_KEY = "jr_auth_preview_v1";
const AUTH_EVENT = "jr-auth-session-change";

let lastRawSession: string | null = null;
let lastParsedSession: AuthUser | null = null;

function readStoredUserSnapshot(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
    if (raw === lastRawSession) return lastParsedSession;
    lastRawSession = raw;
    lastParsedSession = raw ? (JSON.parse(raw) as AuthUser) : null;
    return lastParsedSession;
  } catch {
    return null;
  }
}

function subscribeAuthSession(callback: () => void) {
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getServerAuthSnapshot(): AuthUser | null {
  return null;
}

/**
 * Local preview adapter implementing AuthIntegrationAdapter until connected to a
 * live authentication backend or NextAuth/OAuth provider.
 */
const previewAuthAdapter: AuthIntegrationAdapter = {
  async signIn(credentials) {
    const user: AuthUser = {
      id: "preview-guest",
      fullName: deriveDisplayName(credentials.identifier),
      emailOrMobile: credentials.identifier,
      sessionKind: "local-preview",
      rememberMe: credentials.rememberMe,
      signedInAt: new Date().toISOString(),
    };
    return {
      ok: true,
      isPreviewSession: true,
      data: user,
      message: `Preview sign-in verified for ${user.fullName}. Full account login connects when the backend auth API is enabled.`,
    };
  },
  async register(payload) {
    const user: AuthUser = {
      id: "preview-member",
      fullName: payload.fullName,
      emailOrMobile: payload.email,
      email: payload.email,
      mobile: payload.mobile,
      sessionKind: "local-preview",
      rememberMe: true,
      signedInAt: new Date().toISOString(),
    };
    return {
      ok: true,
      isPreviewSession: true,
      data: user,
      message: `Preview profile prepared for ${payload.fullName}. Connect the backend auth service to persist new accounts permanently.`,
    };
  },
  async requestPasswordReset(identifier) {
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      return res.ok
        ? { ok: true, data: null, message: data.message ?? "Reset link sent." }
        : { ok: false, data: null, message: data.error ?? "Unable to start password recovery." };
    } catch {
      return { ok: false, data: null, message: "Network error. Please try again." };
    }
  },
  async signInWithSocial(provider) {
    const name = provider === "google" ? "Google" : "Apple";
    return {
      ok: false,
      data: null,
      message: `${name} OAuth sign-in requires configuring your ${name} client credentials on the backend.`,
    };
  },
  async signOut() {
    // Preview cleanup handled by provider state/storage.
  },
};

type AuthContextValue = {
  user: AuthUser | null;
  modalMode: AuthModalMode;
  openLogin: () => void;
  openRegister: () => void;
  openForgotPassword: () => void;
  openLegalDoc: (kind: LegalDocKind) => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function LegalDocumentPanel({
  kind,
  onBackToRegister,
}: {
  kind: LegalDocKind;
  onBackToRegister: () => void;
}) {
  const isTerms = kind === "terms";
  return (
    <div className="space-y-3.5 text-[12.5px] leading-relaxed text-body">
      <div className="max-h-[260px] space-y-2.5 overflow-y-auto rounded-2xl border border-ink/10 bg-[#faf6ef] p-3.5 pr-3">
        {isTerms ? (
          <>
            <p className="font-bold text-ink">Jaipur Rasoi Guest Ordering Terms</p>
            <p>
              Orders placed through Jaipur Rasoi apply to pure vegetarian dishes prepared fresh at our
              Jaipur kitchens. Menu availability and final pricing for seasonal or on-request items are
              confirmed prior to preparation.
            </p>
            <p>
              Please verify delivery address, allergies, and contact phone number before confirming
              an order with our restaurant team (+91 98765 43210).
            </p>
          </>
        ) : (
          <>
            <p className="font-bold text-ink">Jaipur Rasoi Privacy Notice</p>
            <p>
              Your name, email address, and mobile number are used solely to coordinate meal orders,
              save favourite dishes, and share requested order updates.
            </p>
            <p>
              This frontend preview keeps your bag and favourites in browser cookies/storage and never
              shares personal details with external advertisers.
            </p>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onBackToRegister}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-colors hover:bg-saffron-hover"
      >
        <span>Back to Registration</span>
      </button>
    </div>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    subscribeAuthSession,
    readStoredUserSnapshot,
    getServerAuthSnapshot,
  );
  const [modalMode, setModalMode] = useState<AuthModalMode>(null);

  const persistUser = useCallback((nextUser: AuthUser | null) => {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
      if (nextUser) {
        const serialized = JSON.stringify(nextUser);
        if (nextUser.rememberMe) {
          window.localStorage.setItem(SESSION_KEY, serialized);
        } else {
          window.sessionStorage.setItem(SESSION_KEY, serialized);
        }
      }
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage write failure
    }
  }, []);

  const handleLogin = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: credentials.identifier,
            password: credentials.password,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          error?: string;
          user?: {
            id: string;
            name: string;
            email: string;
            phone: string;
            role?: string;
            createdAt: string;
          };
        };

        if (!res.ok || !data.user) {
          return {
            ok: false,
            message: data.error || "Invalid email/mobile number or password.",
          };
        }

        const authUser = {
          id: data.user.id,
          fullName: data.user.name,
          email: data.user.email,
          mobile: data.user.phone,
          emailOrMobile: data.user.email,
          rememberMe: Boolean(credentials.rememberMe),
          sessionKind: "local-preview" as const,
          signedInAt: new Date().toISOString(),
        };
        try {
          if (data.user.role) {
            window.localStorage.setItem("jr_auth_role", data.user.role);
          }
        } catch {}
        persistUser(authUser);
        return {
          ok: true,
          message: data.message || `Signed in as ${data.user.name}.`,
          data: authUser,
        };
      } catch {
        return {
          ok: false,
          message: "Network error while signing in. Please try again.",
        };
      }
    },
    [persistUser],
  );

  const handleRegister = useCallback(
    async (payload: RegisterPayload) => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: payload.fullName,
            email: payload.email,
            mobile: payload.mobile,
            password: payload.password,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          error?: string;
          user?: {
            id: string;
            name: string;
            email: string;
            phone: string;
            role?: string;
            createdAt: string;
          };
        };

        if (!res.ok || !data.user) {
          return {
            ok: false,
            message: data.error || "Unable to create account right now.",
          };
        }

        const authUser = {
          id: data.user.id,
          fullName: data.user.name,
          email: data.user.email,
          mobile: data.user.phone,
          emailOrMobile: data.user.email,
          rememberMe: true,
          sessionKind: "local-preview" as const,
          signedInAt: new Date().toISOString(),
        };
        try {
          window.localStorage.setItem("jr_auth_role", data.user.role || "customer");
        } catch {}
        persistUser(authUser);
        return {
          ok: true,
          message: data.message || `Welcome to Jaipur Rasoi, ${data.user.name}!`,
          data: authUser,
        };
      } catch {
        return {
          ok: false,
          message: "Network error while creating account. Please try again.",
        };
      }
    },
    [persistUser],
  );

  const handleReset = useCallback(async (identifier: string) => {
    return previewAuthAdapter.requestPasswordReset(identifier);
  }, []);

  const handleSocial = useCallback(async (provider: SocialAuthProvider) => {
    return previewAuthAdapter.signInWithSocial(provider);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session regardless
    }
    try {
      window.localStorage.removeItem("jr_auth_role");
    } catch {}
    persistUser(null);
  }, [persistUser]);

  const shellMeta =
    modalMode === "register"
      ? {
          brandHeading: "Create Your Account",
          brandDescription: "Join Jaipur Rasoi and explore authentic Rajasthani flavours.",
          formHeading: "Register",
          visual: "register" as const,
        }
      : modalMode === "forgot"
        ? {
            brandHeading: "Recover Access",
            brandDescription: "We'll help you get back to your saved dishes and favourite thalis.",
            formHeading: "Forgot Password",
            visual: "login" as const,
          }
        : modalMode === "terms"
          ? {
              brandHeading: "Create Your Account",
              brandDescription: "Review our guest ordering terms before finishing registration.",
              formHeading: "Terms & Conditions",
              visual: "register" as const,
            }
          : modalMode === "privacy"
            ? {
                brandHeading: "Create Your Account",
                brandDescription: "Learn how Jaipur Rasoi protects your guest ordering details.",
                formHeading: "Privacy Policy",
                visual: "register" as const,
              }
            : {
                brandHeading: "Welcome Back!",
                brandDescription: "Log in to order your favourite Rajasthani dishes.",
                formHeading: user ? "Your Account" : "Login",
                visual: "login" as const,
              };

  return (
    <AuthContext.Provider
      value={{
        user,
        modalMode,
        openLogin: () => setModalMode("login"),
        openRegister: () => setModalMode("register"),
        openForgotPassword: () => setModalMode("forgot"),
        openLegalDoc: (doc) => setModalMode(doc),
        closeAuthModal: () => setModalMode(null),
        signOut,
      }}
    >
      {children}

      <AuthModalShell
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        titleId="auth-modal-heading"
        brandHeading={shellMeta.brandHeading}
        brandDescription={shellMeta.brandDescription}
        formHeading={shellMeta.formHeading}
        visual={shellMeta.visual}
      >
        {modalMode === "login" && (
          <LoginModal
            signedInUser={user}
            onSubmitLogin={handleLogin}
            onSwitchToRegister={() => setModalMode("register")}
            onOpenForgotPassword={() => setModalMode("forgot")}
            onSocialAuth={handleSocial}
            onSignOut={signOut}
            onClose={() => setModalMode(null)}
          />
        )}

        {modalMode === "register" && (
          <RegisterModal
            onSubmitRegister={handleRegister}
            onSwitchToLogin={() => setModalMode("login")}
            onOpenLegalDoc={(kind) => setModalMode(kind)}
            onSocialAuth={handleSocial}
          />
        )}

        {modalMode === "forgot" && (
          <ForgotPasswordView
            onSubmitReset={handleReset}
            onBackToLogin={() => setModalMode("login")}
          />
        )}

        {(modalMode === "terms" || modalMode === "privacy") && (
          <LegalDocumentPanel
            kind={modalMode}
            onBackToRegister={() => setModalMode("register")}
          />
        )}
      </AuthModalShell>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
