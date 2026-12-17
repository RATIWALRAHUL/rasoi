"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ActiveOrderTrackingCard } from "@/components/profile/ActiveOrderTrackingCard";
import { OrderHistorySection } from "@/components/profile/OrderHistorySection";
import { ProfileSidebar } from "@/components/profile/ProfileSidebar";
import { SavedAddressesSection } from "@/components/profile/SavedAddressesSection";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import {
  defaultProfileData,
  type CustomerReview,
  type ProfileTabId,
  type SavedAddress,
} from "@/data/profile-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";

export function ProfileDashboardClient() {
  const { user, signOut, openLogin } = useAuth();
  const {
    addresses,
    saveAddress,
    deleteAddress,
    setPrimaryAddress,
    placedOrders,
  } = useStore();
  const [activeTab, setActiveTab] = useState<ProfileTabId>("profile");
  const [profileOverride, setProfileOverride] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
  }>({});
  const [reviews, setReviews] = useState<CustomerReview[]>(defaultProfileData.initialReviews);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftEmail, setDraftEmail] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const editDialogRef = useModalDialog(editOpen);

  const fullName =
    profileOverride.fullName ?? user?.fullName ?? defaultProfileData.customer.fullName;
  const email = profileOverride.email ?? user?.email ?? defaultProfileData.customer.email;
  const phone = profileOverride.phone ?? user?.mobile ?? defaultProfileData.customer.phone;
  const firstName = fullName.split(/\s+/)[0] || "Rahul";

  const openEditProfile = () => {
    setDraftName(fullName);
    setDraftEmail(email);
    setDraftPhone(phone);
    setEditError(null);
    setEditOpen(true);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftEmail.trim() || !draftPhone.trim()) {
      setEditError("Enter your name, email address, and phone number.");
      return;
    }
    const nextName = draftName.trim();
    const nextEmail = draftEmail.trim();
    const nextPhone = draftPhone.trim();
    setProfileOverride({
      fullName: nextName,
      email: nextEmail,
      phone: nextPhone,
    });
    if (user) {
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nextName, email: nextEmail, phone: nextPhone }),
      }).catch(() => undefined);
    }
    setEditOpen(false);
    setStatusNotice("Profile details updated.");
  };

  const handleSaveAddress = (saved: SavedAddress) => {
    saveAddress(saved);
    setStatusNotice(`Saved delivery address "${saved.label}".`);
  };

  const handleDeleteAddress = (id: string) => {
    deleteAddress(id);
    setStatusNotice("Removed saved delivery address.");
  };

  const handleSetPrimaryAddress = (id: string) => {
    setPrimaryAddress(id);
    setStatusNotice("Primary delivery address updated.");
  };

  const handleSubmitReview = (review: CustomerReview) => {
    setReviews((prev) => [review, ...prev]);
    setStatusNotice(`Thank you! Review saved for Order ${review.orderNumber}.`);
  };

  const handleLogout = async () => {
    if (user) {
      await signOut();
      setProfileOverride({});
      setStatusNotice("Signed out of your preview session.");
    } else {
      openLogin();
    }
  };

  const allOrders = [...placedOrders, ...defaultProfileData.pastOrders];
  const overviewStats: { value: string; label: string; tab: ProfileTabId }[] = [
    {
      value: String(defaultProfileData.stats.totalOrders + placedOrders.length),
      label: "Total Orders",
      tab: "orders",
    },
    {
      value: defaultProfileData.stats.royalPoints.toLocaleString("en-IN"),
      label: "Royal Points",
      tab: "wallet",
    },
    { value: String(addresses.length), label: "Saved Addresses", tab: "addresses" },
    { value: `₹${defaultProfileData.stats.walletBalanceInr}`, label: "Wallet Balance", tab: "wallet" },
  ];

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumb & Personalized Greeting Header */}
        <div>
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
                My Profile
              </li>
            </ol>
          </nav>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="break-words font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
                Khamma Ghani, {firstName}!
              </h1>
              <p className="mt-2 text-[15px] leading-[1.65] text-body sm:text-base">
                Welcome back to your Jaipur Rasoi dashboard •{" "}
                {defaultProfileData.customer.tierSubtitle}
              </p>
            </div>

            {!user && (
              <button
                type="button"
                onClick={openLogin}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-brand bg-transparent px-5 text-[12.5px] font-semibold text-brand transition-colors hover:bg-brand/5"
              >
                <span>Preview Member View</span>
                <span className="text-muted">· Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Overview Stats Banner (interactive quick-jump metrics) */}
        <section
          aria-label="Account summary metrics"
          className="mt-6 rounded-2xl border border-border bg-surface p-5 shadow-card"
        >
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {overviewStats.map((stat) => {
              const selected = activeTab === stat.tab;
              return (
                <div key={stat.label}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className={`group block w-full cursor-pointer rounded-xl px-4 py-2.5 text-left transition-colors ${
                      selected ? "bg-callout" : "hover:bg-canvas"
                    }`}
                  >
                    <dd className="block font-display text-2xl font-bold leading-tight text-brand">
                      {stat.value}
                    </dd>
                    <dt className="mt-0.5 flex items-center gap-1 text-[12.5px] font-medium text-muted group-hover:text-brand">
                      <span>{stat.label}</span>
                    </dt>
                  </button>
                </div>
              );
            })}
          </dl>
        </section>

        {statusNotice && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#1b7a3d]/30 bg-[#eef7e8] px-5 py-3 text-xs font-semibold text-[#176332]"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label="Dismiss notice"
              className="cursor-pointer rounded-full p-1 hover:bg-black/5"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          </div>
        )}

        {/* Main Two-Column Dashboard Layout */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[296px_minmax(0,1fr)]">
          <ProfileSidebar
            fullName={fullName}
            tierBadge={defaultProfileData.customer.tierBadge}
            email={email}
            phone={phone}
            avatarUrl={defaultProfileData.customer.avatarUrl}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenEditProfile={openEditProfile}
            onLogout={() => void handleLogout()}
          />

          <div className="min-w-0 space-y-8">
            {activeTab !== "profile" && (
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-5 text-[12.5px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
              >
                <Icon name="chevron-left" className="size-3.5" />
                <span>Show All Dashboard Sections</span>
              </button>
            )}

            {(activeTab === "profile" || activeTab === "tracking") && (
              <ActiveOrderTrackingCard orderNumber={placedOrders[0]?.orderNumber ?? "JR-84922"} />
            )}

            {(activeTab === "profile" || activeTab === "addresses") && (
              <SavedAddressesSection
                addresses={addresses}
                defaultRecipient={fullName}
                defaultPhone={phone}
                onSaveAddress={handleSaveAddress}
                onDeleteAddress={handleDeleteAddress}
                onSetPrimary={handleSetPrimaryAddress}
              />
            )}

            {(activeTab === "profile" || activeTab === "orders") && (
              <OrderHistorySection
                orders={allOrders}
                onSubmitReview={handleSubmitReview}
              />
            )}

            {activeTab === "wallet" && (
              <section aria-labelledby="wallet-heading" className="space-y-5">
                <div>
                  <h2 id="wallet-heading" className="font-display text-2xl font-bold text-brand">
                    Jaipur Rasoi Wallet
                  </h2>
                  <p className="mt-1 text-[15px] leading-[1.65] text-muted">
                    Royal Foodie Rewards &amp; Wallet Credits (Preview Data)
                  </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="rounded-2xl bg-brand p-6 text-white shadow-card">
                    <p className="text-xs font-semibold text-white/75">Available Wallet Balance</p>
                    <p className="mt-1 font-display text-3xl font-bold text-saffron">
                      ₹{defaultProfileData.stats.walletBalanceInr}
                    </p>
                    <p className="mt-2 text-[13px] text-white/80">
                      Wallet credits apply automatically once online payment settlement is enabled.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
                    <p className="text-xs font-semibold text-muted">Royal Foodie Points</p>
                    <p className="mt-1 font-display text-3xl font-bold text-brand">
                      {defaultProfileData.stats.royalPoints.toLocaleString("en-IN")} pts
                    </p>
                    <p className="mt-2 text-[13px] text-body">
                      250 pts away from Gold Member complimentary dessert perks.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
                  <h3 className="font-display text-lg font-semibold text-brand">
                    Recent Wallet Activity
                  </h3>
                  <ul className="mt-3 divide-y divide-border text-sm">
                    {defaultProfileData.walletHistory.map((entry) => (
                      <li key={entry.id} className="flex items-center justify-between gap-3 py-3">
                        <div>
                          <p className="font-semibold text-brand">{entry.title}</p>
                          <p className="text-xs text-muted">{entry.date}</p>
                        </div>
                        <span
                          className={`font-display text-sm font-bold ${
                            entry.kind === "credit" ? "text-[#176332]" : "text-[#9b2b14]"
                          }`}
                        >
                          {entry.kind === "credit" ? `+₹${entry.amount}` : `-₹${entry.amount}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {activeTab === "reviews" && (
              <section aria-labelledby="reviews-heading" className="space-y-5">
                <div>
                  <h2 id="reviews-heading" className="font-display text-2xl font-bold text-brand">
                    Reviews &amp; Feedback
                  </h2>
                  <p className="mt-1 text-[15px] leading-[1.65] text-muted">
                    Your shared ratings across past Jaipur Rasoi orders
                  </p>
                </div>

                <ul className="grid gap-6">
                  {reviews.map((rev) => (
                    <li
                      key={rev.id}
                      className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-200 hover:shadow-card-hover"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-brand">
                            Order {rev.orderNumber} · {rev.dishSummary}
                          </h3>
                          <p className="text-xs text-muted">{rev.date}</p>
                        </div>
                        <span
                          aria-label={`${rev.rating} out of 5 stars`}
                          className="inline-flex items-center gap-0.5 text-saffron-hover"
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Icon
                              key={i}
                              name="star"
                              filled={i < rev.rating}
                              className={`size-4 ${i < rev.rating ? "text-saffron-hover" : "text-brand/15"}`}
                            />
                          ))}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[15px] leading-[1.65] text-body">{rev.comment}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>

      {/* Edit Profile Modal */}
      <dialog
        ref={editDialogRef}
        {...closedByAnyProps}
        aria-labelledby="edit-profile-modal-title"
        onClose={() => setEditOpen(false)}
        className="jr-modal m-auto w-[min(92vw,440px)] rounded-3xl border border-border bg-canvas p-6 text-brand shadow-[0_24px_48px_rgb(45_22_18/0.28)] backdrop:bg-brand/45"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 id="edit-profile-modal-title" className="font-display text-lg font-semibold text-brand">
            Edit Profile Details
          </h2>
          <button
            type="button"
            onClick={() => setEditOpen(false)}
            aria-label="Close edit profile modal"
            className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand hover:bg-saffron/35"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSaveProfile} noValidate className="mt-4 space-y-3">
          {editError && (
            <p
              role="alert"
              className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-medium text-[#9b2b14]"
            >
              {editError}
            </p>
          )}

          <div>
            <label htmlFor="profile-edit-name" className="mb-1 block text-xs font-bold text-brand">
              Full Name
            </label>
            <input
              id="profile-edit-name"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div>
            <label htmlFor="profile-edit-email" className="mb-1 block text-xs font-bold text-brand">
              Email Address
            </label>
            <input
              id="profile-edit-email"
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div>
            <label htmlFor="profile-edit-phone" className="mb-1 block text-xs font-bold text-brand">
              Phone Number
            </label>
            <input
              id="profile-edit-phone"
              type="tel"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              Save Changes
            </button>
          </div>
        </form>
      </dialog>
    </main>
  );
}
