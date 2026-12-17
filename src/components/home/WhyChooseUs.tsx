import Image from "next/image";
import Link from "next/link";
import { BurstStrokes, Squiggle } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { features } from "@/data/site-content";
import { stagger } from "@/lib/stagger";

const iconBg = ["bg-[#dcf1cf] text-[#5ca632]", "bg-[#fef0c3] text-[#c88c00]", "bg-[#fde0d2] text-[#e85d22]"];

export function WhyChooseUs() {
  return (
    <section id="why" className="py-2 xl:py-10">
      <Reveal className="grid items-center gap-4 md:grid-cols-2 lg:grid-cols-[136px_minmax(0,1.05fr)_200px_258px] xl:grid-cols-[190px_minmax(0,1.1fr)_260px_330px] xl:gap-6">
        <div data-reveal-item="">
          <SectionHeading>
            Why
            <br />
            Jaipur Rasoi
            <br />
            is special?
          </SectionHeading>
          <Squiggle />
        </div>

        <ul className="grid gap-2 lg:border-r lg:border-ink/15 lg:pr-4 xl:gap-5 xl:pr-8">
          {features.map((f, i) => (
            <li
              key={f.title}
              data-reveal-item=""
              style={stagger(i + 1)}
              className="flex items-center gap-2.5 xl:gap-4"
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full xl:size-12 ${iconBg[i]}`}
              >
                <Icon name={f.icon} className="size-4 xl:size-6" filled={i === 2} />
              </span>
              <span className="min-w-0">
                <b className="block text-[11.5px] font-bold leading-tight text-ink xl:text-[17px]">{f.title}</b>
                <span className="block text-[10px] leading-[1.3] text-body xl:mt-0.5 xl:text-[14px] xl:leading-[1.4]">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div
          data-reveal-item=""
          style={stagger(4)}
          className="relative mx-auto mt-2 flex h-[106px] w-full max-w-[220px] xl:h-[170px] xl:max-w-[260px] xl:rounded-[32px] items-end justify-center rounded-[24px] bg-sun-soft"
        >
          <BurstStrokes className="pointer-events-none absolute left-3 top-7 size-6 -scale-x-100 text-accent" />
          <BurstStrokes className="pointer-events-none absolute right-3 top-7 size-6 text-accent" />
          <div className="relative z-10 h-[132px] w-[142px] xl:h-[206px] xl:w-[220px]">
            <Image
              src="/images/restaurant/chef.webp"
              alt="Smiling Indian chef wearing a white toque hat and white double-breasted coat with arms crossed"
              fill
              sizes="150px"
              loading="lazy"
              className="object-contain object-bottom"
            />
          </div>
        </div>

        <div
          data-reveal-item=""
          style={stagger(5)}
          className="relative flex h-[112px] items-center overflow-hidden rounded-[22px] bg-promo px-4 py-2.5 text-white xl:h-[176px] xl:rounded-[28px] xl:px-6"
        >
          <div className="relative z-10 flex flex-col">
            <h3 className="font-display text-[17px] font-extrabold leading-[1.02] xl:text-[23px]">
              Try Our
              <br />
              Rajasthani
              <br />
              Thali
            </h3>
            <span className="mt-1 text-[9.5px] text-white/85 xl:mt-2 xl:text-[13px]">Starting from</span>
            <div className="mt-0.5 flex items-center gap-2.5">
              <span className="font-display text-[22px] font-extrabold leading-none text-sun xl:text-[30px]">
                ₹349
              </span>
              <Link
                href="/#popular"
                aria-label="Explore Rajasthani Thali"
                className="inline-grid size-6 place-items-center rounded-full bg-white text-ink xl:size-9 transition-transform duration-200 hover:scale-110"
              >
                <Icon name="arrow" className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative -mr-3 ml-auto h-[108px] w-[132px] shrink-0 xl:h-[170px] xl:w-[210px]">
            <Image
              src="/images/promotional/rajasthani-thali.webp"
              alt="Compact Rajasthani thali platter with baatis and curries"
              fill
              sizes="150px"
              loading="lazy"
              className="object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
