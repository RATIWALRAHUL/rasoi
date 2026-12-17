import type { Metadata } from "next";
import { ContactCards } from "@/components/contact/ContactCards";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactMapCard } from "@/components/contact/ContactMapCard";
import { HawaMahalArtwork } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";

const title = "Contact Jaipur Rasoi | Get in Touch & Restaurant Enquiries";
const description =
  "Have a question, feedback, or dining request? Contact Jaipur Rasoi by phone, email, or message us directly.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/contact",
    siteName: "Jaipur Rasoi",
  },
};

export default function ContactPage() {
  return (
    <main id="main-content" className="relative overflow-x-clip pb-8 xl:pb-10">
      <ContactHero />

      <section aria-label="Contact options and enquiry form" className="relative py-6 md:py-10">
        <Container className="relative z-10">
          <div className="grid items-stretch gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col gap-5">
              <ContactCards />
              <ContactMapCard />
            </div>
            <ContactForm />
          </div>
        </Container>

        {/* Subtle Jaipur palace line-art corners resting gently above the footer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 left-0 hidden w-[190px] opacity-20 lg:block xl:-bottom-10 xl:w-[230px]"
        >
          <HawaMahalArtwork className="h-auto w-full text-[#9c724d]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-0 hidden w-[190px] -scale-x-100 opacity-20 lg:block xl:-bottom-10 xl:w-[230px]"
        >
          <HawaMahalArtwork className="h-auto w-full text-[#9c724d]" />
        </div>
      </section>
    </main>
  );
}
