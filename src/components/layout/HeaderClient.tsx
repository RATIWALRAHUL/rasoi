"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { Icon } from "@/components/ui/Icon";
import { navLinks } from "@/data/navigation";

export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="ml-5 hidden items-center gap-1 text-[11.5px] font-semibold lg:flex xl:ml-[clamp(12px,2.8vw,40px)] xl:gap-1 xl:text-[clamp(13px,1.05vw,15px)]"
    >
      {navLinks.map((l) => {
        const isActive = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.label}
            href={l.href}
            aria-current={isActive ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors duration-200 xl:px-4 xl:py-2 ${
              isActive ? "bg-saffron font-bold text-brand" : "text-brand/85 hover:bg-saffron/25"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function HeaderActions() {
  const pathname = usePathname();
  const { cart, wishlistIds, openCart, openWishlist, openSearch } = useStore();
  const { user, openLogin } = useAuth();

  const cartBadgeCount = cart.totalQuantity;

  const showProfilePill = user !== null || pathname.startsWith("/profile");
  const profilePillName = user?.fullName ?? "Rahul Kumawat";

  return (
    <div className="ml-auto hidden items-center gap-1.5 lg:flex xl:gap-[clamp(6px,0.8vw,12px)]">
      <button
        type="button"
        aria-disabled="true"
        aria-label="Location: Jaipur (selector coming soon)"
        className="flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink shadow-[0_2px_8px_rgb(42_15_12/0.07)] xl:gap-2 xl:px-[clamp(12px,1.2vw,20px)] xl:py-2.5 xl:text-[clamp(13px,1vw,14px)]"
      >
        <Icon name="pin" className="size-3.5 text-accent xl:size-[18px]" />
        <span>Jaipur</span>
        <Icon name="chevron-down" className="size-3 text-ink/70 xl:size-4" />
      </button>

      <button
        type="button"
        onClick={openSearch}
        aria-label="Search menu"
        title="Search menu (Ctrl+K)"
        className="relative grid size-7 cursor-pointer place-items-center text-ink transition-transform duration-200 hover:scale-110 xl:size-[clamp(32px,2.8vw,40px)]"
      >
        <Icon name="search" className="size-[17px] xl:size-[22px]" />
      </button>

      <button
        type="button"
        onClick={openWishlist}
        aria-label={`Wishlist (${wishlistIds.size} saved dishes)`}
        className="relative grid size-7 cursor-pointer place-items-center text-ink transition-transform duration-200 hover:scale-110 xl:size-[clamp(32px,2.8vw,40px)]"
      >
        <Icon name="heart" className="size-[17px] xl:size-[22px]" filled={wishlistIds.size > 0} />
        {wishlistIds.size > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 grid size-3.5 place-items-center rounded-full bg-accent text-[8.5px] font-bold leading-none text-white xl:size-[18px] xl:text-[10px]"
          >
            {wishlistIds.size}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={openCart}
        aria-label={`Cart (${cartBadgeCount} item${cartBadgeCount === 1 ? "" : "s"})`}
        className="relative grid size-7 cursor-pointer place-items-center text-ink transition-transform duration-200 hover:scale-110 xl:size-[clamp(32px,2.8vw,40px)]"
      >
        <Icon name="cart" className="size-[17px] xl:size-[22px]" />
        {cartBadgeCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 grid size-3.5 place-items-center rounded-full bg-accent text-[8.5px] font-bold leading-none text-white xl:size-[18px] xl:text-[10px]"
          >
            {cartBadgeCount}
          </span>
        )}
      </button>

      {showProfilePill ? (
        pathname.startsWith("/profile") ? (
          <button
            type="button"
            onClick={openLogin}
            aria-label={`Account options for ${profilePillName}`}
            title={profilePillName}
            className="ml-1 block size-8 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron p-0 shadow-[0_3px_10px_rgb(253_200_29/0.35)] ring-2 ring-saffron/35 transition-transform duration-200 hover:scale-105 xl:ml-2 xl:size-10"
          >
            <Image
              src="/images/avatars/rahul-gold.webp"
              alt={profilePillName}
              width={40}
              height={40}
              className="size-full object-cover"
            />
          </button>
        ) : (
          <Link
            href="/profile"
            aria-label={`Open profile dashboard for ${profilePillName}`}
            title={profilePillName}
            className="ml-1 block size-8 shrink-0 overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron shadow-[0_3px_10px_rgb(253_200_29/0.35)] ring-2 ring-saffron/35 transition-transform duration-200 hover:scale-105 xl:ml-2 xl:size-10"
          >
            <Image
              src="/images/avatars/rahul-gold.webp"
              alt={profilePillName}
              width={40}
              height={40}
              className="size-full object-cover"
            />
          </Link>
        )
      ) : (
        <button
          type="button"
          onClick={openLogin}
          aria-label="Sign in to Jaipur Rasoi"
          className="ml-1 flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-4 text-[11px] font-semibold text-white transition-colors duration-200 hover:bg-cocoa xl:ml-2 xl:h-11 xl:gap-2 xl:px-6 xl:text-[14px]"
        >
          <Icon name="user" className="size-3.5 xl:size-[18px]" />
          <span>Sign In</span>
        </button>
      )}
    </div>
  );
}
