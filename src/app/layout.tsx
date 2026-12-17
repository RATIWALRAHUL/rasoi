import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Caveat, DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import "./globals.css";

const displayFont = Plus_Jakarta_Sans({
  weight: ["700", "800"],
  subsets: ["latin"],
  variable: "--font-display-face",
});

const bodyFont = DM_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body-face",
});

const scriptFont = Caveat({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-script-face",
});

const title = "Jaipur Rasoi — Authentic Rajasthani Restaurant";
const description =
  "Authentic Rajasthani cuisine and favourite Indian dishes, freshly prepared for every food lover.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Jaipur Rasoi", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${scriptFont.variable}`}>
      {/* Browser extensions inject attributes onto <body> before hydration; ignore that mismatch on this element only. */}
      <body className="flex min-h-dvh flex-col bg-cream antialiased" suppressHydrationWarning>
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-ink"
        >
          Skip to content
        </a>
        <AuthProvider>
          <StoreProvider>
            <StorefrontChrome header={<Header />} footer={<Footer />}>
              {children}
            </StorefrontChrome>
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
