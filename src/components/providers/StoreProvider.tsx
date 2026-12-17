"use client";

import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CartModal, type CartModalViewMode } from "@/components/store/CartModal";
import { SearchModal } from "@/components/store/SearchModal";
import { WishlistModal } from "@/components/store/WishlistModal";
import { Icon } from "@/components/ui/Icon";
import {
  defaultProfileData,
  type PastOrder,
  type SavedAddress,
} from "@/data/profile-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { menuCatalogItems } from "@/lib/menu/catalog";
import type { CartResponse, MenuItem, WishlistResponse } from "@/lib/menu/types";

type ToastKind = "cart" | "wishlist" | "error";

type ToastNotice = {
  id: number;
  title: string;
  message: string;
  kind: ToastKind;
};

export type PlacedOrderReceipt = {
  order: PastOrder;
  fulfillmentType: "delivery" | "pickup";
  subtotal: number;
  deliveryFee: number;
  estimatedMinutes: string;
};

export type PlaceOrderInput = {
  fulfillmentType: "delivery" | "pickup";
  paymentMethod: "cod" | "counter-pay";
  customerName: string;
  customerPhone: string;
  deliveryAddressLabel?: string;
  deliveryAddressText?: string;
  pickupOutletName?: string;
};

type StoreContextValue = {
  cart: CartResponse;
  wishlistIds: ReadonlySet<string>;
  hydrated: boolean;
  hasCartSession: boolean;
  pendingItemIds: ReadonlySet<string>;
  addresses: SavedAddress[];
  primaryAddress: SavedAddress | undefined;
  saveAddress: (address: SavedAddress) => void;
  deleteAddress: (id: string) => void;
  setPrimaryAddress: (id: string) => void;
  placedOrders: PastOrder[];
  lastPlacedOrder: PlacedOrderReceipt | null;
  placeOrder: (input: PlaceOrderInput) => Promise<{ ok: boolean; error?: string }>;
  addToCart: (itemId: string) => Promise<void>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (itemId: string) => Promise<void>;
  openCart: () => void;
  openWishlist: () => void;
  openSearch: () => void;
  openDishDetail: (item: MenuItem) => void;
  catalogItems: MenuItem[];
  setCatalogItems: (items: MenuItem[]) => void;
};

const emptyCart: CartResponse = {
  items: [],
  totalQuantity: 0,
  pricedSubtotal: null,
  hasUnpricedItems: false,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartResponse>(emptyCart);
  const [wishlistIds, setWishlistIds] = useState<ReadonlySet<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const [hasCartSession, setHasCartSession] = useState(false);
  const [pendingItemIds, setPendingItemIds] = useState<ReadonlySet<string>>(new Set());
  const [catalogItems, setCatalogItems] = useState<MenuItem[]>(menuCatalogItems);
  const [addresses, setAddresses] = useState<SavedAddress[]>(defaultProfileData.initialAddresses);
  const [placedOrders, setPlacedOrders] = useState<PastOrder[]>([]);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<PlacedOrderReceipt | null>(null);

  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [drawerMode, setDrawerMode] = useState<"cart" | "wishlist" | "search" | null>(null);
  const [cartViewMode, setCartViewMode] = useState<CartModalViewMode>("cart");
  const [lastAddedItemId, setLastAddedItemId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [liveStatus, setLiveStatus] = useState("");

  const detailDialogRef = useModalDialog(detailItem !== null);
  const toastRegionRef = useRef<HTMLDivElement>(null);
  const toastCounter = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const pendingLockRef = useRef<Set<string>>(new Set());
  const [toastPaused, setToastPaused] = useState(false);

  const pushToast = useCallback(
    (message: string, kind: ToastKind = "cart", title?: string) => {
      const id = ++toastCounter.current;
      const defaultTitle =
        kind === "wishlist" ? "Wishlist" : kind === "error" ? "Unavailable" : "Bag Updated";
      setLiveStatus(message);
      setToasts([{ id, title: title ?? defaultTitle, message, kind }]);
    },
    [],
  );

  useEffect(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (toasts.length === 0 || toastPaused) return;
    const oldestId = toasts[0].id;
    toastTimerRef.current = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== oldestId));
    }, 3400);
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [toasts, toastPaused]);

  useEffect(() => {
    let cancelled = false;
    async function hydrateStore() {
      await Promise.resolve();
      if (cancelled) return;
      try {
        const savedAddr = window.localStorage.getItem("jr_addresses_v1");
        if (savedAddr) {
          const parsed = JSON.parse(savedAddr) as SavedAddress[];
          if (Array.isArray(parsed) && parsed.length > 0) setAddresses(parsed);
        }
        const savedOrders = window.localStorage.getItem("jr_orders_v1");
        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders) as PastOrder[];
          if (Array.isArray(parsedOrders)) setPlacedOrders(parsedOrders);
        }
      } catch {}

      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (cancelled) return;
        if (cartRes.ok) {
          const cData = (await cartRes.json()) as CartResponse;
          setCart(cData);
          if (cData.totalQuantity > 0) setHasCartSession(true);
        }
        if (wishRes.ok) {
          const wData = (await wishRes.json()) as WishlistResponse;
          setWishlistIds(new Set(wData.itemIds));
        }
      } catch {
        // Silent hydration fallback when offline
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    hydrateStore();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) {
          setDetailItem(null);
          setDrawerMode("search");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const node = toastRegionRef.current;
    if (!node || typeof HTMLElement === "undefined" || !Object.hasOwn(HTMLElement.prototype, "popover")) return;
    try {
      if (toasts.length > 0 && !node.matches(":popover-open")) {
        node.showPopover();
      } else if (toasts.length === 0 && node.matches(":popover-open")) {
        node.hidePopover();
      }
    } catch {}
  }, [toasts]);

  const setPending = (key: string, busy: boolean) => {
    if (busy) pendingLockRef.current.add(key);
    else pendingLockRef.current.delete(key);
    setPendingItemIds(new Set(pendingLockRef.current));
  };

  const addToCart = useCallback(
    async (itemId: string) => {
      const lockKey = `cart:${itemId}`;
      if (pendingLockRef.current.has(lockKey)) return;
      setPending(lockKey, true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity: 1 }),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast(data.error || "Unable to add item to cart.", "error");
          return;
        }
        const nextCart = data as CartResponse;
        setCart(nextCart);
        setHasCartSession(true);
        const added = nextCart.items.find((i) => i.itemId === itemId);
        setLiveStatus(
          added
            ? `Added ${added.name} to cart (${nextCart.totalQuantity} total)`
            : "Added dish to cart.",
        );
        // Dismiss any active detail/toast overlays and open Add to Cart confirmation modal cleanly.
        setToasts([]);
        setDetailItem(null);
        setLastAddedItemId(itemId);
        setCartViewMode("added");
        setDrawerMode("cart");
      } catch {
        pushToast("Network error while adding item to cart.", "error");
      } finally {
        setPending(lockKey, false);
      }
    },
    [pushToast],
  );

  const updateCartQty = useCallback(
    async (itemId: string, quantity: number) => {
      const safeQty = quantity <= 0 ? 0 : Math.max(1, quantity);
      const lockKey = `cart:${itemId}`;
      if (pendingLockRef.current.has(lockKey)) return;
      setPending(lockKey, true);
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity: safeQty }),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast(data.error || "Unable to update cart quantity.", "error");
          return;
        }
        setCart(data as CartResponse);
        setHasCartSession(true);
        setLiveStatus(safeQty === 0 ? "Removed item from cart." : "Updated dish quantity in cart.");
      } catch {
        pushToast("Network error while updating cart.", "error");
      } finally {
        setPending(lockKey, false);
      }
    },
    [pushToast],
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      await updateCartQty(itemId, 0);
    },
    [updateCartQty],
  );

  const clearCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { method: "DELETE" });
      if (res.ok) {
        const data = (await res.json()) as CartResponse;
        setCart(data);
        setHasCartSession(true);
        setLiveStatus("Cleared your cart.");
      }
    } catch {
      pushToast("Unable to clear cart.", "error");
    }
  }, [pushToast]);

  const toggleWishlist = useCallback(
    async (itemId: string) => {
      const lockKey = `wish:${itemId}`;
      if (pendingLockRef.current.has(lockKey)) return;
      setPending(lockKey, true);
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId }),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast(data.error || "Unable to update wishlist.", "error");
          return;
        }
        setWishlistIds(new Set(data.itemIds as string[]));
        const match = catalogItems.find((i) => i.id === itemId);
        const message = data.added
          ? `Saved ${match?.name ?? "dish"} to wishlist.`
          : `Removed ${match?.name ?? "dish"} from wishlist.`;
        setLiveStatus(message);

        // Keep top-right toast subtle only when user acts outside overlay modals.
        if (drawerMode !== "wishlist" && drawerMode !== "search") {
          pushToast(message, "wishlist", data.added ? "Saved to wishlist" : "Wishlist updated");
        }
      } catch {
        pushToast("Network error while updating wishlist.", "error");
      } finally {
        setPending(lockKey, false);
      }
    },
    [catalogItems, drawerMode, pushToast],
  );

  const saveAddress = useCallback((saved: SavedAddress) => {
    setAddresses((prev) => {
      const normalized = saved.isPrimary
        ? prev.map((a) => ({
            ...a,
            isPrimary: false,
            label: a.label.replace(/\s*\(Primary\)$/i, ""),
          }))
        : prev;
      const exists = normalized.some((a) => a.id === saved.id);
      const next = exists
        ? normalized.map((a) => (a.id === saved.id ? saved : a))
        : [...normalized, saved];
      try {
        window.localStorage.setItem("jr_addresses_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const deleteAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const filtered = prev.filter((a) => a.id !== id);
      const next =
        filtered.length > 0 && !filtered.some((a) => a.isPrimary)
          ? filtered.map((a, idx) =>
              idx === 0
                ? {
                    ...a,
                    isPrimary: true,
                    label: `${a.label.replace(/\s*\(Primary\)$/i, "")} (Primary)`,
                  }
                : a,
            )
          : filtered;
      try {
        window.localStorage.setItem("jr_addresses_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const setPrimaryAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const next = prev.map((a) => {
        const clean = a.label.replace(/\s*\(Primary\)$/i, "");
        return a.id === id
          ? { ...a, isPrimary: true, label: `${clean} (Primary)` }
          : { ...a, isPrimary: false, label: clean };
      });
      try {
        window.localStorage.setItem("jr_addresses_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<{ ok: boolean; error?: string }> => {
      if (pendingLockRef.current.has("checkout:submit")) {
        return { ok: false, error: "Order is already being placed..." };
      }
      setPending("checkout:submit", true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Unable to place order right now." };
        }
        const receipt: PlacedOrderReceipt = {
          order: data.order as PastOrder,
          fulfillmentType: data.fulfillmentType,
          subtotal: data.subtotal,
          deliveryFee: data.deliveryFee,
          estimatedMinutes: data.estimatedMinutes,
        };
        setCart(data.emptyCart as CartResponse);
        setHasCartSession(true);
        setLastPlacedOrder(receipt);
        setPlacedOrders((prev) => {
          const next = [receipt.order, ...prev];
          try {
            window.localStorage.setItem("jr_orders_v1", JSON.stringify(next));
          } catch {}
          return next;
        });
        setCartViewMode("confirmed");
        setLiveStatus(`Order ${receipt.order.orderNumber} confirmed.`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while submitting your order. Please try again." };
      } finally {
        setPending("checkout:submit", false);
      }
    },
    [],
  );

  const primaryAddress = addresses.find((a) => a.isPrimary) ?? addresses[0];
  const wishlistedCatalogItems = catalogItems.filter((item) => wishlistIds.has(item.id));

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlistIds,
        hydrated,
        hasCartSession,
        pendingItemIds,
        addresses,
        primaryAddress,
        saveAddress,
        deleteAddress,
        setPrimaryAddress,
        placedOrders,
        lastPlacedOrder,
        placeOrder,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        toggleWishlist,
        openCart: () => {
          setDetailItem(null);
          setCartViewMode("cart");
          setDrawerMode("cart");
        },
        openWishlist: () => {
          setDetailItem(null);
          setDrawerMode("wishlist");
        },
        openSearch: () => {
          setDetailItem(null);
          setDrawerMode("search");
        },
        openDishDetail: (item) => {
          setDrawerMode(null);
          setDetailItem(item);
        },
        catalogItems,
        setCatalogItems,
      }}
    >
      {children}

      {/* Accessible status region for dynamic cart/wishlist updates */}
      <p className="visually-hidden" role="status" aria-live="polite">
        {liveStatus}
      </p>

      {/* Non-intrusive top-layer toast notifications anchored below top-right header */}
      <div
        ref={toastRegionRef}
        popover="manual"
        role="region"
        aria-label="Notifications"
        style={{
          margin: 0,
          padding: 0,
          border: 0,
          backgroundColor: "transparent",
        }}
        onMouseEnter={() => setToastPaused(true)}
        onMouseLeave={() => setToastPaused(false)}
        onFocus={() => setToastPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setToastPaused(false);
        }}
        className="jr-toast-region !border-0 !bg-transparent !p-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left backdrop-blur-md shadow-[0_18px_38px_rgb(24_8_5/0.36),0_4px_12px_rgb(24_8_5/0.18)] ${
              toast.kind === "error"
                ? "border-[#e85d22]/45 bg-[#3a1610]/95 text-[#fff6f2]"
                : "border-sun/30 bg-[#2b130d]/95 text-[#fffaf3]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid size-8 shrink-0 place-items-center rounded-full ${
                toast.kind === "wishlist"
                  ? "bg-[#e85d22]/25 text-[#ff8e66] ring-1 ring-[#ff8e66]/35"
                  : toast.kind === "error"
                    ? "bg-[#e85d22] text-white"
                    : "bg-sun text-ink ring-2 ring-sun/25"
              }`}
            >
              {toast.kind === "wishlist" ? (
                <Icon name="heart" filled className="size-4" />
              ) : toast.kind === "error" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="size-4">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5M12 16.2h.01" strokeLinecap="round" />
                </svg>
              ) : (
                <Icon name="cart" className="size-4" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-sun">
                {toast.title}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[12px] font-semibold leading-snug text-[#fffaf3]">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToasts([])}
              aria-label="Close notification"
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/65 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-sun"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Add to Cart / Full Cart / Checkout Modal */}
      <CartModal
        open={drawerMode === "cart"}
        viewMode={cartViewMode}
        highlightedItemId={lastAddedItemId}
        cart={cart}
        pendingItemIds={pendingItemIds}
        addresses={addresses}
        lastPlacedOrder={lastPlacedOrder}
        onChangeViewMode={setCartViewMode}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
        onSaveAddress={saveAddress}
        onPlaceOrder={placeOrder}
        onClose={() => {
          setDrawerMode((prev) => (prev === "cart" ? null : prev));
        }}
      />

      {/* Favourite / Wishlist Modal */}
      <WishlistModal
        open={drawerMode === "wishlist"}
        items={wishlistedCatalogItems}
        pendingItemIds={pendingItemIds}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
        onOpenDetail={(item) => setDetailItem(item)}
        onClose={() => {
          setDrawerMode((prev) => (prev === "wishlist" ? null : prev));
        }}
      />

      {/* Live Menu Search Modal */}
      <SearchModal
        open={drawerMode === "search"}
        wishlistIds={wishlistIds}
        pendingItemIds={pendingItemIds}
        cartCount={cart.totalQuantity}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
        onOpenDetail={(item) => {
          setDrawerMode(null);
          setDetailItem(item);
        }}
        onOpenCart={() => {
          setCartViewMode("cart");
          setDrawerMode("cart");
        }}
        onClose={() => {
          setDrawerMode((prev) => (prev === "search" ? null : prev));
        }}
      />

      {/* Dish Detail Native Dialog (FR-MENU-006) */}
      <dialog
        ref={detailDialogRef}
        {...closedByAnyProps}
        aria-labelledby="dish-detail-title"
        onClose={() => setDetailItem(null)}
        className="jr-modal m-auto w-[min(92vw,460px)] rounded-[24px] border border-ink/10 bg-cream p-5 text-ink shadow-[0_24px_48px_rgb(42_15_12/0.25)] backdrop:bg-[#2a0f0c]/45"
      >
        {detailItem && (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-full bg-sun-soft px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                    {detailItem.categoryId.replace("-", " ")}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f2de] px-2.5 py-0.5 text-[11px] font-bold text-[#176332]">
                    <span aria-hidden="true" className="inline-block size-2 rounded-full bg-[#1b7a3d]" />
                    Pure Veg
                  </span>
                </div>
                <h2 id="dish-detail-title" className="mt-1.5 font-display text-2xl font-extrabold text-ink">
                  {detailItem.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                aria-label="Close dish details"
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-ink shadow-xs hover:bg-sun/30"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="my-4 grid h-52 place-items-center rounded-2xl bg-white p-4">
              <Image
                src={detailItem.imageUrl}
                alt={detailItem.imageAlt}
                width={420}
                height={340}
                className="max-h-44 w-auto object-contain drop-shadow-[0_10px_18px_rgba(42,15,12,0.2)]"
              />
            </div>

            <p className="text-sm leading-relaxed text-body">{detailItem.description}</p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
              <div>
                <p className="text-xs font-bold text-ink">
                  {detailItem.price !== null ? `₹${detailItem.price}` : "Price on request"}
                </p>
                <p className={`text-[11px] font-semibold ${detailItem.isAvailable ? "text-[#327328]" : "text-accent"}`}>
                  {detailItem.isAvailable ? "Freshly prepared today" : "Currently unavailable"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleWishlist(detailItem.id)}
                  aria-pressed={wishlistIds.has(detailItem.id)}
                  aria-label={`${wishlistIds.has(detailItem.id) ? "Remove" : "Save"} ${detailItem.name} wishlist`}
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-ink/15 bg-white text-ink hover:border-accent hover:text-accent"
                >
                  <Icon
                    name="heart"
                    filled={wishlistIds.has(detailItem.id)}
                    className={`size-5 ${wishlistIds.has(detailItem.id) ? "text-accent" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  disabled={!detailItem.isAvailable || pendingItemIds.has(`cart:${detailItem.id}`)}
                  onClick={() => void addToCart(detailItem.id)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-colors hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>{detailItem.isAvailable ? "Add to Cart" : "Unavailable"}</span>
                  <Icon name="arrow" className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
