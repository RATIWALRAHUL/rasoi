"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { DeliveryLocationsPanel } from "@/components/admin/DeliveryLocationsPanel";
import { AdminOverviewPanel } from "@/components/admin/AdminOverviewPanel";
import { BlogCmsPanel } from "@/components/admin/BlogCmsPanel";
import { CareersCmsPanel } from "@/components/admin/CareersCmsPanel";
import { FaqSubscribersPanel } from "@/components/admin/FaqSubscribersPanel";
import { LiveOrdersPanel } from "@/components/admin/LiveOrdersPanel";
import { MenuManagerPanel } from "@/components/admin/MenuManagerPanel";
import { StoresBookingsPanel } from "@/components/admin/StoresBookingsPanel";
import {
  ADMIN_NAV_ITEMS,
  type AdminDashboardData,
  type AdminSectionId,
} from "@/components/admin/admin-types";
import { Icon } from "@/components/ui/Icon";
import type {
  DbApplication,
  DbBlogPost,
  DbBooking,
  DbFaq,
  DbJob,
  DbMenuItem,
  DbNotification,
  DbOrder,
  DbStore,
  DbSubscriber,
  PublicUser,
} from "@/lib/backend/types";

const EMPTY_DATA: AdminDashboardData = {
  kpis: {
    todayRevenueINR: 0,
    totalOrdersCount: 0,
    activeOrdersCount: 0,
    pendingBookingsCount: 0,
    newApplicationsCount: 0,
    openJobsCount: 0,
    totalMenuCount: 0,
    availableMenuCount: 0,
    publishedPostsCount: 0,
    activeFaqsCount: 0,
    subscribersCount: 0,
  },
  orders: [],
  menuItems: [],
  stores: [],
  bookings: [],
  posts: [],
  jobs: [],
  applications: [],
  faqs: [],
  subscribers: [],
  notifications: [],
};

function syncStorefrontSession(user: PublicUser | null) {
  try {
    if (!user) {
      window.localStorage.removeItem("jr_auth_preview_v1");
      window.sessionStorage.removeItem("jr_auth_preview_v1");
      window.localStorage.removeItem("jr_auth_role");
    } else {
      window.localStorage.setItem(
        "jr_auth_preview_v1",
        JSON.stringify({
          id: user.id,
          fullName: user.name,
          email: user.email,
          mobile: user.phone,
          emailOrMobile: user.email,
          rememberMe: true,
          sessionKind: "local-preview",
          signedInAt: new Date().toISOString(),
        }),
      );
      window.localStorage.setItem("jr_auth_role", user.role);
    }
    window.dispatchEvent(new Event("jr-auth-changed"));
  } catch {
    // ignore storage errors
  }
}

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminSectionId>("overview");
  const [outletFilter, setOutletFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [data, setData] = useState<AdminDashboardData>(EMPTY_DATA);

  // Admin Login Form state
  const [loginIdentifier, setLoginIdentifier] = useState("admin@jaipurrasoi.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const isAuthorizedAdmin =
    currentUser !== null &&
    (currentUser.role === "admin" || currentUser.role === "staff");

  const fetchDashboardSnapshot = useCallback(async (overrideOutlet?: string) => {
    const activeOutlet = overrideOutlet ?? outletFilter;
    const storeQs =
      activeOutlet && activeOutlet !== "all"
        ? `?storeId=${encodeURIComponent(activeOutlet)}`
        : "";

    const [
      overviewRes,
      ordersRes,
      menuRes,
      storesRes,
      bookingsRes,
      postsRes,
      jobsRes,
      appsRes,
      faqsRes,
      subsRes,
    ] = await Promise.all([
      fetch(`/api/admin/overview${storeQs}`, { cache: "no-store" }),
      fetch(`/api/orders${storeQs}`, { cache: "no-store" }),
      fetch("/api/menu", { cache: "no-store" }),
      fetch("/api/stores", { cache: "no-store" }),
      fetch(`/api/bookings${storeQs}`, { cache: "no-store" }),
      fetch("/api/posts", { cache: "no-store" }),
      fetch("/api/jobs?includeClosed=true", { cache: "no-store" }),
      fetch("/api/applications", { cache: "no-store" }),
      fetch("/api/faqs?includeInactive=true", { cache: "no-store" }),
      fetch("/api/newsletter/subscribe", { cache: "no-store" }),
    ]);

    const [
      overviewJson,
      ordersJson,
      menuJson,
      storesJson,
      bookingsJson,
      postsJson,
      jobsJson,
      appsJson,
      faqsJson,
      subsJson,
    ] = await Promise.all([
      overviewRes.json(),
      ordersRes.json(),
      menuRes.json(),
      storesRes.json(),
      bookingsRes.json(),
      postsRes.json(),
      jobsRes.json(),
      appsRes.json(),
      faqsRes.json(),
      subsRes.json(),
    ]);

    return {
      kpis: overviewJson.kpis ?? EMPTY_DATA.kpis,
      notifications: (overviewJson.recentNotifications ?? []) as DbNotification[],
      orders: (ordersJson.orders ?? []) as DbOrder[],
      menuItems: (menuJson.dbItems ?? []) as DbMenuItem[],
      stores: (storesJson.dbStores ?? []) as DbStore[],
      bookings: (bookingsJson.bookings ?? []) as DbBooking[],
      posts: (postsJson.dbPosts ?? []) as DbBlogPost[],
      jobs: (jobsJson.dbJobs ?? []) as DbJob[],
      applications: (appsJson.applications ?? []) as DbApplication[],
      faqs: (faqsJson.dbFaqs ?? []) as DbFaq[],
      subscribers: (subsJson.subscribers ?? []) as DbSubscriber[],
      hasAuthError:
        overviewRes.status === 401 ||
        overviewRes.status === 403 ||
        ordersRes.status === 401,
    };
  }, [outletFilter]);

  const loadDashboardData = useCallback(async (overrideOutlet?: string) => {
    setLoadingData(true);
    setDataError(null);
    try {
      const next = await fetchDashboardSnapshot(overrideOutlet);
      if (next.hasAuthError) {
        setDataError("Session expired or unauthorized — please sign in again.");
      }
      setData(next);
    } catch {
      setDataError("Unable to load dashboard metrics. Please click Refresh.");
    } finally {
      setLoadingData(false);
    }
  }, [fetchDashboardSnapshot]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => res.json())
      .then(async (json: { user?: PublicUser | null }) => {
        if (!active) return;
        const usr = json.user ?? null;
        if (usr && (usr.role === "admin" || usr.role === "staff")) {
          const snap = await fetchDashboardSnapshot().catch(() => null);
          if (!active) return;
          if (snap) setData(snap);
        }
        setCurrentUser(usr);
        setAuthChecked(true);
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboardSnapshot]);

  // Keep the delivery map list fresh: new orders appear and delivered ones drop out on their own.
  useEffect(() => {
    if (activeTab !== "deliveries" || !currentUser) return;
    const timer = window.setInterval(() => void loadDashboardData(), 15000);
    return () => window.clearInterval(timer);
  }, [activeTab, currentUser, loadDashboardData]);

  const performLogin = async (identifier: string, password: string) => {
    setLoginError(null);
    setDataError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: PublicUser;
      };
      if (!res.ok || !json.user) {
        setLoginError(json.error ?? "Invalid admin credentials.");
        return;
      }
      if (json.user.role !== "admin" && json.user.role !== "staff") {
        setLoginError(
          `Signed in as Customer (${json.user.email}). Admin or Kitchen Staff credentials required.`,
        );
        return;
      }
      const snap = await fetchDashboardSnapshot();
      if (snap.hasAuthError) {
        setLoginError("Signed in, but browser did not retain session cookie. Please retry.");
        return;
      }
      setData(snap);
      setCurrentUser(json.user);
      syncStorefrontSession(json.user);
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await performLogin(loginIdentifier, loginPassword);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setCurrentUser(null);
    syncStorefrontSession(null);
  };

  const handleOrderUpdated = (updated: DbOrder) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === updated.id ? updated : o)),
    }));
    void loadDashboardData();
  };

  // Newest order still in progress (orders come newest-first), else the newest order overall.
  const previewOrder =
    data.orders.find((o) => o.status !== "Delivered" && o.status !== "Cancelled") ?? data.orders[0];

  const q = searchQuery.trim().toLowerCase();
  const filteredOrders = useMemo(
    () =>
      !q
        ? data.orders
        : data.orders.filter((o) =>
            `${o.orderNumber} ${o.customerName} ${o.deliveryAddress} ${o.items
              .map((i) => i.title)
              .join(" ")}`
              .toLowerCase()
              .includes(q),
          ),
    [data.orders, q],
  );
  const filteredMenu = useMemo(
    () =>
      !q
        ? data.menuItems
        : data.menuItems.filter((m) =>
            `${m.title} ${m.categoryLabel} ${m.cuisineTag}`.toLowerCase().includes(q),
          ),
    [data.menuItems, q],
  );
  const filteredBookings = useMemo(
    () =>
      !q
        ? data.bookings
        : data.bookings.filter((b) =>
            `${b.bookingRef} ${b.guestName} ${b.storeName} ${b.phone}`
              .toLowerCase()
              .includes(q),
          ),
    [data.bookings, q],
  );
  const filteredPosts = useMemo(
    () =>
      !q
        ? data.posts
        : data.posts.filter((p) =>
            `${p.title} ${p.categoryLabel} ${p.authorName}`.toLowerCase().includes(q),
          ),
    [data.posts, q],
  );
  const filteredJobs = useMemo(
    () =>
      !q
        ? data.jobs
        : data.jobs.filter((j) =>
            `${j.title} ${j.departmentLabel} ${j.location}`.toLowerCase().includes(q),
          ),
    [data.jobs, q],
  );
  const filteredApps = useMemo(
    () =>
      !q
        ? data.applications
        : data.applications.filter((a) =>
            `${a.applicationRef} ${a.applicantName} ${a.jobTitle ?? ""} ${a.preferredDepartment}`
              .toLowerCase()
              .includes(q),
          ),
    [data.applications, q],
  );
  const filteredFaqs = useMemo(
    () =>
      !q
        ? data.faqs
        : data.faqs.filter((f) =>
            `${f.question} ${f.answer} ${f.categoryLabel}`.toLowerCase().includes(q),
          ),
    [data.faqs, q],
  );

  if (!authChecked) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-6">
        <div className="rounded-3xl border border-border bg-surface px-8 py-6 text-center shadow-card">
          <p className="font-display text-lg font-semibold text-brand">
            Loading Jaipur Rasoi Admin Command Center...
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/images/brand/logo-v2.webp"
              alt="Jaipur Rasoi"
              width={760}
              height={306}
              priority
              className="h-12 w-auto object-contain"
            />
            <span className="mt-3 rounded-full bg-callout px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
              Admin &amp; Kitchen Desk
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-brand">
              Jaipur Rasoi Command Center
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
              Sign in with Admin or Kitchen Staff credentials to manage live orders, menu items, bookings, blog stories, careers, and FAQs.
            </p>
          </div>

          {currentUser && currentUser.role === "customer" && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3.5 py-2.5 text-xs font-semibold text-[#9b2b14]"
            >
              Currently signed in as Customer ({currentUser.email}). Please enter Admin credentials below.
            </p>
          )}

          {loginError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3.5 py-2.5 text-xs font-semibold text-[#9b2b14]"
            >
              {loginError}
            </p>
          )}

          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-bold text-brand">
                Staff / Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1 block text-xs font-bold text-brand">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-sm font-semibold text-brand transition-colors hover:bg-saffron-hover disabled:opacity-60"
            >
              <span>{loggingIn ? "Signing In..." : "Sign In to Admin Dashboard"}</span>
              <Icon name="arrow" className="size-4" />
            </button>
          </form>

          {/* One-Click Demo Sign-In Helpers */}
          <div className="mt-5 rounded-2xl border border-border bg-canvas p-4">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted">
              Quick Demo Credentials
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loggingIn}
                onClick={() => void performLogin("admin@jaipurrasoi.com", "JaipurAdmin@2026")}
                className="h-9 flex-1 cursor-pointer rounded-full bg-brand px-3.5 text-[12px] font-semibold text-white hover:bg-cocoa"
              >
                Demo Admin Login
              </button>
              <button
                type="button"
                disabled={loggingIn}
                onClick={() => void performLogin("kitchen@jaipurrasoi.com", "Kitchen@2026")}
                className="h-9 flex-1 cursor-pointer rounded-full border border-brand px-3.5 text-[12px] font-semibold text-brand hover:bg-callout"
              >
                Kitchen Staff Login
              </button>
            </div>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <Icon name="chevron-left" className="size-3.5" />
              <span>Back to Jaipur Rasoi Storefront</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const activeNavMeta =
    ADMIN_NAV_ITEMS.find((n) => n.id === activeTab) ?? ADMIN_NAV_ITEMS[0];

  const renderSidebarLinks = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 px-2 pb-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/brand/logo-v2.webp"
              alt="Jaipur Rasoi"
              width={760}
              height={306}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>
          <span className="rounded-full bg-callout px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
            {currentUser.role}
          </span>
        </div>

        <nav aria-label="Admin sections" className="space-y-1.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-left text-[13.5px] transition-all duration-150 ${
                  active
                    ? "bg-saffron font-bold text-brand shadow-card"
                    : "font-medium text-body hover:bg-canvas hover:text-brand"
                }`}
              >
                <Icon name={item.icon} className="size-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-border pt-4">
        <Link
          href="/"
          className="flex w-full items-center gap-2.5 rounded-full border border-border bg-canvas px-4 py-2.5 text-[13px] font-semibold text-brand transition-colors hover:bg-callout"
        >
          <Icon name="chevron-left" className="size-4" />
          <span>Back to Storefront</span>
        </Link>
        {previewOrder && (
          <Link
            href={`/admin/tracking/${encodeURIComponent(previewOrder.orderNumber.replace(/^#/, ""))}`}
            target="_blank"
            className="flex w-full items-center justify-between rounded-full px-4 py-2 text-[12px] font-semibold text-muted hover:text-brand"
          >
            <span>Preview Live Customer Tracking</span>
            <Icon name="arrow-up-right" className="size-3.5" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-full px-4 py-2 text-[12.5px] font-semibold text-[#9b2b14] hover:bg-[#fdece8]"
        >
          <Icon name="logout" className="size-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-brand">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto [scrollbar-width:none] border-r border-border bg-surface p-5 lg:block">
        {renderSidebarLinks()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-brand/45"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-surface p-5 shadow-2xl">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-canvas text-brand"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>
            {renderSidebarLinks()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 border-b border-border bg-canvas/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand lg:hidden"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="size-4"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Jaipur Rasoi Admin
                </p>
                <h1 className="font-display text-lg font-bold text-brand sm:text-xl">
                  {activeNavMeta.label}
                </h1>
              </div>
            </div>

            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-1 sm:justify-end">
              {/* Outlet Filter */}
              <select
                aria-label="Filter by Jaipur outlet"
                value={outletFilter}
                onChange={(e) => {
                  const nextOutlet = e.target.value;
                  setOutletFilter(nextOutlet);
                  void loadDashboardData(nextOutlet);
                }}
                className="h-10 min-w-0 max-w-full cursor-pointer rounded-full border border-border bg-surface px-3.5 text-[12.5px] font-semibold text-brand"
              >
                <option value="all">All Jaipur Outlets</option>
                <option value="malviya-nagar">Malviya Nagar</option>
                <option value="vaishali-nagar">Vaishali Nagar</option>
              </select>

              {/* Search Input */}
              <div className="order-last flex h-10 min-w-40 basis-full items-center sm:order-none sm:basis-auto sm:flex-1 gap-2 rounded-full border border-border bg-surface px-3.5 sm:max-w-[240px]">
                <Icon name="search" className="size-4 shrink-0 text-muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search orders, menu, blogs..."
                  aria-label="Search admin records"
                  className="min-w-0 flex-1 bg-transparent text-[13px] text-brand placeholder:text-muted/70 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => void loadDashboardData()}
                aria-label="Refresh admin data"
                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:bg-callout"
              >
                <Icon name="refresh" className={`size-4 ${loadingData ? "animate-spin" : ""}`} />
              </button>

              {/* Admin Profile Pill */}
              <div className="hidden items-center gap-2 rounded-full border border-border bg-brand px-3.5 py-1.5 text-white sm:inline-flex">
                <div className="relative size-7 overflow-hidden rounded-full border border-saffron bg-saffron">
                  <Image
                    src="/images/avatars/rahul-gold.webp"
                    alt={currentUser.name}
                    width={28}
                    height={28}
                    priority
                    className="size-full object-cover"
                  />
                </div>
                <span className="max-w-[140px] truncate text-[12px] font-semibold">
                  {currentUser.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Active Panel Content */}
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto max-w-7xl">
            {dataError && (
              <p
                role="alert"
                className="mb-5 rounded-2xl border border-[#c83e21]/30 bg-[#fdece8] px-4 py-3 text-xs font-semibold text-[#9b2b14]"
              >
                {dataError}
              </p>
            )}
            {activeTab === "overview" && (
              <AdminOverviewPanel
                kpis={data.kpis}
                orders={filteredOrders}
                bookings={filteredBookings}
                notifications={data.notifications}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === "orders" && (
              <LiveOrdersPanel
                orders={filteredOrders}
                onOrderUpdated={handleOrderUpdated}
              />
            )}
            {activeTab === "deliveries" && (
              <DeliveryLocationsPanel orders={filteredOrders} stores={data.stores} />
            )}
            {activeTab === "menu" && (
              <MenuManagerPanel items={filteredMenu} onRefresh={loadDashboardData} />
            )}
            {activeTab === "stores" && (
              <StoresBookingsPanel
                stores={data.stores}
                bookings={filteredBookings}
                onRefresh={loadDashboardData}
              />
            )}
            {activeTab === "blog" && (
              <BlogCmsPanel
                posts={filteredPosts}
                menuItems={data.menuItems}
                onRefresh={loadDashboardData}
              />
            )}
            {activeTab === "careers" && (
              <CareersCmsPanel
                jobs={filteredJobs}
                applications={filteredApps}
                onRefresh={loadDashboardData}
              />
            )}
            {activeTab === "faq" && (
              <FaqSubscribersPanel
                faqs={filteredFaqs}
                subscribers={data.subscribers}
                onRefresh={loadDashboardData}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
