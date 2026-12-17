"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { Icon } from "@/components/ui/Icon";
import { navLinks } from "@/data/navigation";

export function MobileNavigation() {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const { cart, wishlistIds, openCart, openWishlist, openSearch } = useStore();
  const { user, openLogin } = useAuth();
  const cartCount = cart.totalQuantity;
  const showAvatar = user !== null || pathname.startsWith("/profile");
  const avatarLabel = user?.fullName ?? "Rahul Kumawat";

  const closeMenu = () => {
    detailsRef.current?.removeAttribute("open");
  };

  const renderAvatarControl = (sizeClass: string, imgSize: number, closeDrawer: boolean) =>
    pathname.startsWith("/profile") ? (
      <button
        type="button"
        onClick={(e) => {
          if (closeDrawer) e.currentTarget.closest("details")?.removeAttribute("open");
          openLogin();
        }}
        aria-label={`Account options for ${avatarLabel}`}
        title={avatarLabel}
        className={`block ${sizeClass} shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron p-0 shadow-[0_3px_10px_rgb(253_200_29/0.35)] ring-2 ring-saffron/35 transition-transform hover:scale-105`}
      >
        <Image
          src="/images/avatars/rahul-gold.webp"
          alt={avatarLabel}
          width={imgSize}
          height={imgSize}
          className="size-full object-cover"
        />
      </button>
    ) : (
      <Link
        href="/profile"
        onClick={(e) => {
          if (closeDrawer) e.currentTarget.closest("details")?.removeAttribute("open");
        }}
        aria-label={`Open profile dashboard for ${avatarLabel}`}
        title={avatarLabel}
        className={`block ${sizeClass} shrink-0 overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron shadow-[0_3px_10px_rgb(253_200_29/0.35)] ring-2 ring-saffron/35 transition-transform hover:scale-105`}
      >
        <Image
          src="/images/avatars/rahul-gold.webp"
          alt={avatarLabel}
          width={imgSize}
          height={imgSize}
          className="size-full object-cover"
        />
      </Link>
    );

  return (
    <div className="ml-auto flex items-center gap-1.5 lg:hidden">
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search menu"
        className="grid size-9 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-sun/30"
      >
        <Icon name="search" className="size-[18px]" />
      </button>

      {showAvatar && renderAvatarControl("size-8", 32, false)}

      <details ref={detailsRef}>
        <summary className="grid size-11 cursor-pointer list-none place-items-center text-2xl" aria-label="Menu">
          ☰
        </summary>
        <nav
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-30 flex flex-col gap-1 border-b border-border bg-canvas px-4 pb-4 shadow-card sm:px-6"
        >
          {navLinks.map((l) => {
            const isActive = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.label}
                href={l.href}
                onClick={closeMenu}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-full px-4 py-2.5 text-base font-semibold ${
                  isActive ? "bg-saffron font-bold text-brand" : "text-brand/85 hover:bg-saffron/25"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <div className="mt-2 flex items-center gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openWishlist();
              }}
              className="h-11 flex-1 cursor-pointer whitespace-nowrap rounded-full border border-border bg-surface text-xs font-semibold text-brand shadow-card"
            >
              Wishlist{wishlistIds.size > 0 ? ` (${wishlistIds.size})` : ""}
            </button>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openCart();
              }}
              className="h-11 flex-1 cursor-pointer whitespace-nowrap rounded-full bg-saffron text-xs font-semibold text-brand shadow-card hover:bg-saffron-hover"
            >
              Cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </button>
            {showAvatar ? (
              renderAvatarControl("size-10", 40, true)
            ) : (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  openLogin();
                }}
                className="h-11 flex-1 cursor-pointer whitespace-nowrap rounded-full bg-brand text-xs font-semibold text-white shadow-card hover:bg-cocoa"
              >
                Sign In
              </button>
            )}
          </div>
        </nav>
      </details>
    </div>
  );
}
