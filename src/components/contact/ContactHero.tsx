import Image from "next/image";
import Link from "next/link";
import { BurstStrokes, HawaMahalArtwork, HeroYellowShape } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { contactPageContent } from "@/data/contact-content";

export function ContactHero() {
  const { hero } = contactPageContent;

  return (
    <section className="overflow-x-clip pb-2 pt-3 md:pb-4 md:pt-5 xl:pb-6 xl:pt-8">
      <Container>
        <div className="grid items-center gap-5 md:grid-cols-[44fr_56fr] xl:grid-cols-[42fr_58fr] xl:gap-8">
          {/* Left column: breadcrumb, display headline with yellow stroke, and description */}
          <div className="relative z-10">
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
                  Contact
                </li>
              </ol>
            </nav>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
              {hero.headingTop}{" "}
              <br />
              <span className="relative inline-block pb-2">
                {hero.headingBottom}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 110 12"
                  fill="none"
                  className="absolute bottom-0 left-0 h-2.5 w-20 text-saffron xl:w-28"
                >
                  <path
                    d="M2 8.5C28 2 68 2 108 6.5"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              {hero.headingEnd}
            </h1>

            <p className="mt-2.5 max-w-md text-[15px] leading-[1.65] text-body sm:text-base xl:mt-3.5">
              {hero.description}
            </p>
          </div>

          {/* Right column: Hawa Mahal line art + yellow oval shape + curry bowl + orange strokes */}
          <div className="relative mx-auto flex h-[220px] w-full max-w-[540px] items-center justify-end md:mx-0 md:h-[238px] md:max-w-none lg:h-[250px] xl:h-[310px]">
            {/* Hawa Mahal heritage sketch anchored softly to left behind food platter */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-0 z-0 w-[230px] opacity-35 sm:w-[270px] lg:left-[2%] lg:w-[280px] xl:w-[350px]"
            >
              <HawaMahalArtwork className="h-auto w-full text-[#9c724d]" />
            </div>

            {/* Yellow organic platform tucked cleanly beneath the hero curry bowl */}
            <div className="pointer-events-none relative z-10 ml-auto flex h-full w-[76%] items-center justify-center sm:w-[70%] lg:w-[68%]">
              <div className="pointer-events-none absolute bottom-1 left-[4%] right-[2%] top-[24%] rotate-[3deg]">
                <HeroYellowShape className="size-full text-saffron" />
              </div>

              <BurstStrokes className="pointer-events-none absolute right-[4%] top-[8%] z-20 size-6 text-accent sm:size-7 xl:size-8" />

              <div className="relative z-10 h-[92%] w-[88%]">
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  priority
                  sizes="(min-width: 1280px) 440px, (min-width: 768px) 340px, 75vw"
                  className="object-contain drop-shadow-[0_14px_24px_rgba(42,15,12,0.22)]"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
