import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";

const socials: { label: string; icon: IconName }[] = [
  { label: "Instagram", icon: "instagram" },
  { label: "Facebook", icon: "facebook" },
  { label: "YouTube", icon: "youtube" },
  { label: "Pinterest", icon: "pinterest" },
];

type FooterItem = { label: string; href?: string };

const columns: { title: string; items: FooterItem[] }[] = [
  {
    title: "Home",
    items: [
      { label: "Menu", href: "/menu" },
      { label: "Stores", href: "/stores" },
    ],
  },
  {
    title: "About Us",
    items: [
      { label: "Our Story", href: "/about" },
      { label: "Careers", href: "/careers" },
    ],
  },
  {
    title: "Help",
    items: [
      { label: "FAQ", href: "/faq" },
      { label: "Delivery & Returns", href: "/faq?category=payments-refunds" },
    ],
  },
];

export function Footer() {
  return (
    <footer id="contact" className="mt-auto bg-umber py-4 text-white xl:py-12">
      <Container className="grid gap-5 sm:grid-cols-2 md:grid-cols-[1.5fr_0.7fr_0.85fr_1fr_1.2fr_1fr] md:items-start xl:gap-10">
        <div>
          <Image
            src="/images/brand/logo-light-v2.webp"
            alt="Jaipur Rasoi"
            width={760}
            height={306}
            sizes="(min-width: 1280px) 200px, 130px"
            className="h-12 w-auto xl:h-20"
          />
          <p className="mt-1.5 text-[10.5px] text-white/80 xl:mt-3 xl:text-[14px]">Authentic Rajasthani Restaurant</p>
        </div>

        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="text-[11px] font-bold text-white xl:text-[16px]">{c.title}</h2>
            <ul className="mt-1 grid gap-0.5 text-[10.5px] text-white/80 xl:mt-3 xl:gap-2 xl:text-[14px]">
              {c.items.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <Link href={item.href} className="hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    item.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="text-[11px] font-bold text-white xl:text-[16px]">Contact</h2>
          <p className="mt-1 text-[10.5px] text-white/80 xl:mt-3 xl:text-[14px]">+91 98765 43210</p>
          <p className="mt-0.5 text-[10.5px] text-white/80 xl:mt-2 xl:text-[14px]">hello@jaipurrasoi.com</p>
        </div>

        <div>
          <h2 className="text-[11px] font-bold text-white xl:text-[16px]">Follow Us</h2>
          <ul className="mt-1.5 flex items-center gap-2 xl:mt-3 xl:gap-3">
            {socials.map((s) => (
              <li
                key={s.label}
                className="grid size-[22px] place-items-center rounded-full bg-[#e9ded6] text-umber xl:size-10"
                aria-label={s.label}
              >
                <Icon name={s.icon} className="size-3.5 xl:size-5" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
