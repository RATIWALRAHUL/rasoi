import Image from "next/image";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { ProfileTabId } from "@/data/profile-content";

const navItems: { id: ProfileTabId; label: string; mobileLabel: string; icon: IconName }[] = [
  { id: "profile", label: "My Profile", mobileLabel: "Overview", icon: "user" },
  { id: "orders", label: "Order History", mobileLabel: "Orders", icon: "history" },
  { id: "tracking", label: "Live Tracking", mobileLabel: "Track", icon: "bike" },
  { id: "addresses", label: "Saved Addresses", mobileLabel: "Addresses", icon: "pin" },
  { id: "wallet", label: "Jaipur Rasoi Wallet", mobileLabel: "Wallet", icon: "wallet" },
  { id: "reviews", label: "Reviews & Feedback", mobileLabel: "Reviews", icon: "star" },
];

export function ProfileSidebar({
  fullName,
  tierBadge,
  email,
  phone,
  avatarUrl,
  activeTab,
  onSelectTab,
  onOpenEditProfile,
  onLogout,
}: {
  fullName: string;
  tierBadge: string;
  email: string;
  phone: string;
  avatarUrl: string;
  activeTab: ProfileTabId;
  onSelectTab: (tab: ProfileTabId) => void;
  onOpenEditProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <aside className="min-w-0 space-y-5">
      {/* Card 1: Compact horizontal identity strip on mobile/tablet, portrait card on desktop */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card lg:p-6 lg:text-center">
        <div className="flex items-center gap-3 sm:gap-4 lg:block">
          <div className="relative size-13 shrink-0 overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron shadow-xs ring-2 ring-saffron/30 sm:size-14 lg:mx-auto lg:size-[84px]">
            <Image
              src={avatarUrl}
              alt={fullName}
              fill
              sizes="(min-width: 1024px) 84px, 56px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 lg:mt-3.5">
            <h2 className="break-words font-display text-[16px] font-semibold leading-tight text-brand sm:text-lg">
              {fullName}
            </h2>

            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[10.5px] font-semibold text-brand sm:px-3 sm:py-1 sm:text-[11px] lg:mt-2 lg:gap-1.5">
              <Icon name="rosette" className="size-3.5 text-[#9a6b24]" />
              <span>{tierBadge}</span>
            </span>

            <div className="mt-2 space-y-0.5 text-[12px] font-medium text-muted lg:mt-3">
              <p className="break-all">{email}</p>
              <p>{phone}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenEditProfile}
            aria-label="Edit Profile"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-saffron px-3.5 text-[12.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover sm:px-5 sm:text-[13px] lg:mt-4 lg:w-full lg:gap-2 lg:px-6"
          >
            <Icon name="pencil" className="size-3.5" />
            <span className="hidden sm:inline">Edit Profile</span>
            <span className="sm:hidden">Edit</span>
          </button>
        </div>
      </div>

      {/* Card 2A: Mobile & Tablet Horizontal Quick-Tab Strip (avoids 320px vertical push) */}
      <nav
        aria-label="Profile sections mobile"
        className="flex w-full max-w-full items-center gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                active
                  ? "border-saffron bg-saffron text-brand shadow-card"
                  : "border-border bg-surface text-body hover:bg-callout/45 hover:text-brand"
              }`}
            >
              <Icon
                name={item.icon}
                className={`size-3.5 shrink-0 ${active ? "text-brand" : "text-muted"}`}
              />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c83e21]/25 bg-surface px-4 py-2 text-[12.5px] font-semibold text-[#9b2b14] transition-colors hover:bg-[#fdece8]"
        >
          <Icon name="logout" className="size-3.5 shrink-0" />
          <span>Log Out</span>
        </button>
      </nav>

      {/* Card 2B: Desktop Vertical Dashboard Navigation */}
      <nav
        aria-label="Profile sections"
        className="hidden rounded-2xl border border-border bg-surface p-3 shadow-card lg:block"
      >
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[13.5px] transition-colors ${
                    active
                      ? "bg-callout font-bold text-brand"
                      : "font-semibold text-body hover:bg-canvas hover:text-brand"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-1 top-2 w-1 rounded-full bg-saffron-hover"
                    />
                  )}
                  <Icon
                    name={item.icon}
                    className={`size-4 shrink-0 ${active ? "text-brand" : "text-muted"}`}
                  />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}

          <li className="border-t border-border pt-1.5">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[13.5px] font-semibold text-body transition-colors hover:bg-[#fdece8] hover:text-[#9b2b14]"
            >
              <Icon name="logout" className="size-4 shrink-0 text-muted" />
              <span>Log Out</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
