export type AuthModalMode = "login" | "register" | "forgot" | "terms" | "privacy" | null;

export type LegalDocKind = "terms" | "privacy";

export type SocialAuthProvider = "google" | "apple";

export type AuthUser = {
  id: string;
  fullName: string;
  emailOrMobile: string;
  email?: string;
  mobile?: string;
  sessionKind: "local-preview";
  rememberMe: boolean;
  signedInAt: string;
};

export type LoginCredentials = {
  identifier: string;
  password: string;
  rememberMe: boolean;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  agreedToPolicies: boolean;
};

export type AuthActionResult<T = AuthUser> = {
  ok: boolean;
  message: string;
  data?: T;
  isPreviewSession?: boolean;
};

/**
 * Integration contract for connecting Jaipur Rasoi's UI to a real backend auth
 * API or NextAuth / OAuth service without changing modal components.
 */
export interface AuthIntegrationAdapter {
  signIn: (credentials: LoginCredentials) => Promise<AuthActionResult<AuthUser>>;
  register: (payload: RegisterPayload) => Promise<AuthActionResult<AuthUser>>;
  requestPasswordReset: (identifier: string) => Promise<AuthActionResult<null>>;
  signInWithSocial: (provider: SocialAuthProvider) => Promise<AuthActionResult<null>>;
  signOut: () => Promise<void>;
}
