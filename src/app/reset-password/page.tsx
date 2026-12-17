import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Reset Password | Jaipur Rasoi",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <main id="main-content" className="py-12 md:py-16">
      <Container>
        <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <h1 className="font-display text-2xl font-bold text-brand">Set a new password</h1>
          <p className="mb-5 mt-1 text-[13.5px] text-muted">
            Choose a new password for your Jaipur Rasoi account.
          </p>
          <Suspense fallback={null}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}
