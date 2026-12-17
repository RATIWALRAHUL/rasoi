import Image from "next/image";
import Link from "next/link";
import { HeaderActions, HeaderNav } from "@/components/layout/HeaderClient";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Container } from "@/components/ui/Container";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-canvas/95 backdrop-blur-md">
      <Container className="relative flex h-[54px] items-center gap-4 xl:h-[72px]">
        <Link href="/" className="shrink-0">
          <Image
            src="/images/brand/logo-v2.webp"
            alt="Jaipur Rasoi — home"
            width={760}
            height={306}
            priority
            sizes="(min-width: 1280px) 160px, 100px"
            className="h-10 w-auto xl:h-[clamp(52px,4.4vw,64px)]"
          />
        </Link>

        <HeaderNav />
        <HeaderActions />
        <MobileNavigation />
      </Container>
    </header>
  );
}
