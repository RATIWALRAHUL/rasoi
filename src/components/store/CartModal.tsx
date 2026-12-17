"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { useAuth } from "@/components/providers/AuthProvider";
import type { PlaceOrderInput, PlacedOrderReceipt } from "@/components/providers/StoreProvider";
import { Icon } from "@/components/ui/Icon";
import { defaultProfileData, type SavedAddress } from "@/data/profile-content";
import { storeOutlets } from "@/data/stores-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { normalizePhoneDigits } from "@/lib/contact/schema";
import { calculateCartOrderSummary, formatInr } from "@/lib/menu/pricing";
import type { CartItemView, CartResponse } from "@/lib/menu/types";

export type CartModalViewMode = "added" | "cart" | "checkout" | "confirmed";

function CartLineCard({
  item,
  highlighted,
  busy,
  onUpdateQty,
  onRemove,
}: {
  item: CartItemView;
  highlighted: boolean;
  busy: boolean;
  onUpdateQty: (itemId: string, quantity: number) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
}) {
  const unitPriceLabel = item.price !== null ? formatInr(item.price) : "Price on request";
  const lineSubtotalLabel =
    item.price !== null ? formatInr(item.price * item.quantity) : "Confirmed on order";

  return (
    <li
      className={`rounded-2xl border p-4 transition-all duration-200 ${
        highlighted
          ? "border-saffron bg-surface shadow-[0_8px_22px_rgb(255_210_51/0.18)]"
          : "border-border bg-surface shadow-card"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-tile-butter p-1 sm:size-[74px]">
          <Image
            src={item.imageUrl}
            alt={item.name}
            width={112}
            height={112}
            className="size-full object-contain drop-shadow-[0_4px_8px_rgba(42,15,12,0.16)]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <PureVegMark className="size-3.5 shrink-0" />
                <h3 className="truncate font-display text-[14.5px] font-extrabold leading-tight text-ink sm:text-[15.5px]">
                  {item.name}
                </h3>
                {highlighted && (
                  <span className="rounded-full bg-callout px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                    Just Added
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-body">
                {item.description}
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void onRemove(item.itemId)}
              aria-label={`Remove ${item.name} from cart`}
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-body/65 transition-colors hover:bg-[#fdece8] hover:text-[#b9381c] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Icon name="trash" className="size-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/6 pt-2">
            <div>
              <p className="text-[11px] font-medium text-muted">
                Unit: <span className="font-semibold text-brand">{unitPriceLabel}</span>
              </p>
              <p className="text-[12px] font-semibold text-brand/85">
                Item Subtotal: <span className="text-brand">{lineSubtotalLabel}</span>
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-1.5 py-1">
              <button
                type="button"
                disabled={item.quantity <= 1 || busy}
                onClick={() => void onUpdateQty(item.itemId, Math.max(1, item.quantity - 1))}
                aria-label={`Decrease ${item.name} quantity`}
                className="grid size-7 cursor-pointer place-items-center rounded-full bg-surface text-brand shadow-card transition-colors hover:bg-saffron/35 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="minus" className="size-3.5" />
              </button>
              <span
                aria-label={`${item.name} quantity`}
                className="min-w-[22px] text-center text-[13px] font-bold text-brand"
              >
                {item.quantity}
              </span>
              <button
                type="button"
                disabled={item.quantity >= 20 || busy}
                onClick={() => void onUpdateQty(item.itemId, item.quantity + 1)}
                aria-label={`Increase ${item.name} quantity`}
                className="grid size-7 cursor-pointer place-items-center rounded-full bg-saffron text-brand shadow-card transition-colors hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Icon name="plus" className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartModal({
  open,
  viewMode,
  highlightedItemId,
  cart,
  pendingItemIds,
  addresses,
  lastPlacedOrder,
  onChangeViewMode,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSaveAddress,
  onPlaceOrder,
  onClose,
}: {
  open: boolean;
  viewMode: CartModalViewMode;
  highlightedItemId: string | null;
  cart: CartResponse;
  pendingItemIds: ReadonlySet<string>;
  addresses: SavedAddress[];
  lastPlacedOrder: PlacedOrderReceipt | null;
  onChangeViewMode: (next: CartModalViewMode) => void;
  onUpdateQty: (itemId: string, quantity: number) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onClearCart: () => Promise<void>;
  onSaveAddress: (address: SavedAddress) => void;
  onPlaceOrder: (input: PlaceOrderInput) => Promise<{ ok: boolean; error?: string }>;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open);
  const { user, openLogin } = useAuth();

  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [pickupOutletId, setPickupOutletId] = useState<string>(storeOutlets[0].id);
  const [contactNameDraft, setContactNameDraft] = useState<string | null>(null);
  const [contactPhoneDraft, setContactPhoneDraft] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [addingInlineAddr, setAddingInlineAddr] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState("");
  const [newAddrStreet, setNewAddrStreet] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("Jaipur - 302017");

  const summary = calculateCartOrderSummary(
    cart,
    viewMode === "checkout" ? fulfillment : "delivery",
  );

  const resolvedAddress =
    addresses.find((a) => a.id === selectedAddressId) ??
    addresses.find((a) => a.isPrimary) ??
    addresses[0] ??
    null;

  const recipientName =
    contactNameDraft ??
    user?.fullName ??
    resolvedAddress?.recipientName ??
    defaultProfileData.customer.fullName;

  const recipientPhone =
    contactPhoneDraft ??
    user?.mobile ??
    resolvedAddress?.phone ??
    defaultProfileData.customer.phone;

  const isConfirmedMode = viewMode === "confirmed" && lastPlacedOrder !== null;
  const isCheckoutMode = viewMode === "checkout" && cart.items.length > 0;
  const isAddedMode = viewMode === "added" && cart.items.length > 0;
  const isSubmittingOrder = pendingItemIds.has("checkout:submit");

  const orderedItems =
    isAddedMode && highlightedItemId
      ? [
          ...cart.items.filter((i) => i.itemId === highlightedItemId),
          ...cart.items.filter((i) => i.itemId !== highlightedItemId),
        ]
      : cart.items;

  const handleSaveInlineAddress = () => {
    const label = newAddrLabel.trim();
    const street = newAddrStreet.trim();
    const city = newAddrCity.trim();
    if (!label || !street || !city) {
      setCheckoutError("Enter label, street address, and PIN code for the new address.");
      return;
    }
    const id = `addr-${Date.now()}`;
    const created: SavedAddress = {
      id,
      label: `${label} (Primary)`,
      isPrimary: true,
      recipientName,
      addressLines: [street],
      cityPin: city,
      phone: recipientPhone,
    };
    onSaveAddress(created);
    setSelectedAddressId(id);
    setAddingInlineAddr(false);
    setNewAddrLabel("");
    setNewAddrStreet("");
    setCheckoutError(null);
  };

  const handleSubmitOrder = async (e?: FormEvent) => {
    e?.preventDefault();
    setCheckoutError(null);

    if (fulfillment === "delivery" && !resolvedAddress) {
      setCheckoutError("Add or select a delivery address before placing your order.");
      return;
    }
    if (recipientName.trim().length < 2) {
      setCheckoutError("Please enter a valid recipient name.");
      return;
    }
    if (!normalizePhoneDigits(recipientPhone)) {
      setCheckoutError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const pickupOutlet = storeOutlets.find((o) => o.id === pickupOutletId) ?? storeOutlets[0];
    const deliveryText = resolvedAddress
      ? `${resolvedAddress.addressLines.join(" ")} ${resolvedAddress.cityPin}`
      : undefined;

    const result = await onPlaceOrder({
      fulfillmentType: fulfillment,
      paymentMethod: fulfillment === "pickup" ? "counter-pay" : "cod",
      customerName: recipientName.trim(),
      customerPhone: recipientPhone.trim(),
      deliveryAddressLabel: resolvedAddress?.label,
      deliveryAddressText: deliveryText,
      pickupOutletName: pickupOutlet.shortTitle,
    });

    if (!result.ok) {
      setCheckoutError(result.error ?? "Unable to place your order.");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="cart-modal-title"
      onClose={() => onClose()}
      className="jr-modal mb-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[88dvh] sm:w-[calc(100vw-32px)] sm:max-w-[660px] sm:rounded-3xl"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-callout/45 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {isAddedMode || isConfirmedMode ? (
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1b7a3d] text-white shadow-[0_6px_14px_rgba(27,122,61,0.28)]"
            >
              <Icon name="check" className="size-5" />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-saffron text-brand shadow-card"
            >
              <Icon name="cart" className="size-5" />
            </span>
          )}

          <div className="min-w-0">
            <h1
              id="cart-modal-title"
              className="truncate font-display text-lg font-semibold leading-tight text-brand sm:text-xl"
            >
              {isConfirmedMode
                ? "Order Confirmed!"
                : isAddedMode
                  ? "Added to Your Cart!"
                  : isCheckoutMode
                    ? "Checkout & Delivery"
                    : "Your Jaipur Rasoi Cart"}
            </h1>
            <p className="text-[12.5px] font-medium text-muted">
              {isConfirmedMode && lastPlacedOrder
                ? `Order ${lastPlacedOrder.order.orderNumber} · Estimated ${lastPlacedOrder.estimatedMinutes}`
                : cart.totalQuantity === 0
                  ? "Ready when you pick a dish"
                  : `${cart.totalQuantity} ${cart.totalQuantity === 1 ? "dish" : "dishes"} · Pure Vegetarian`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close cart modal"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand shadow-card transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
        {isConfirmedMode && lastPlacedOrder ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#1b7a3d]/25 bg-[#eef7e8] p-5">
              <p className="font-display text-base font-bold text-[#176332]">
                Thank you! Kitchen order {lastPlacedOrder.order.orderNumber} is confirmed.
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-brand/85">
                {lastPlacedOrder.fulfillmentType === "pickup"
                  ? "Fresh dishes are queued for counter pickup in 15–20 mins."
                  : `Fresh dishes will be delivered to ${lastPlacedOrder.order.deliveryAddress}.`}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs font-bold text-brand">
                <span>{lastPlacedOrder.order.paymentMethod}</span>
                <span>Total {formatInr(lastPlacedOrder.order.totalAmount)}</span>
              </div>
              <ul className="mt-2.5 divide-y divide-border text-[13px]">
                {lastPlacedOrder.order.items.map((it) => (
                  <li key={it.name} className="flex items-center justify-between py-2">
                    <span className="font-semibold text-brand">{it.name}</span>
                    <span className="font-bold text-body">
                      {formatInr(it.unitPrice * it.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="flex flex-col items-center px-3 py-8 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-callout text-brand">
              <Icon name="cart" className="size-9" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-brand">
              Your Cart is Empty!
            </h2>
            <p className="mt-1.5 max-w-[320px] text-[15px] leading-[1.65] text-body">
              Explore our Rajasthani specials, royal thalis, and freshly cooked dishes to start an
              order.
            </p>
            <Link
              href="/menu"
              onClick={() => dialogRef.current?.close()}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              <span>Explore Our Menu</span>
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        ) : isCheckoutMode ? (
          <form id="cart-checkout-form" onSubmit={(e) => void handleSubmitOrder(e)} className="space-y-4">
            {checkoutError && (
              <p
                role="alert"
                className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3.5 py-2.5 text-xs font-semibold text-[#9b2b14]"
              >
                {checkoutError}
              </p>
            )}

            {/* Fulfillment Mode Toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-full border border-border bg-surface p-1 shadow-card">
              <button
                type="button"
                aria-pressed={fulfillment === "delivery"}
                onClick={() => {
                  setFulfillment("delivery");
                  setCheckoutError(null);
                }}
                className={`h-9 cursor-pointer rounded-full text-xs font-semibold transition-colors ${
                  fulfillment === "delivery" ? "bg-saffron text-brand" : "text-body hover:text-brand"
                }`}
              >
                Home Delivery (25–35m)
              </button>
              <button
                type="button"
                aria-pressed={fulfillment === "pickup"}
                onClick={() => {
                  setFulfillment("pickup");
                  setCheckoutError(null);
                }}
                className={`h-9 cursor-pointer rounded-full text-xs font-semibold transition-colors ${
                  fulfillment === "pickup" ? "bg-saffron text-brand" : "text-body hover:text-brand"
                }`}
              >
                Self Pickup (15–20m)
              </button>
            </div>

            {/* Delivery Address Picker or Outlet Pickup Selector */}
            {fulfillment === "delivery" ? (
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    Delivery Address
                  </p>
                  <button
                    type="button"
                    onClick={() => setAddingInlineAddr((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    <Icon name={addingInlineAddr ? "close" : "plus"} className="size-3.5" />
                    <span>{addingInlineAddr ? "Cancel New Address" : "Add New Address"}</span>
                  </button>
                </div>

                {addingInlineAddr && (
                  <div className="mt-3 space-y-2.5 rounded-xl border border-border bg-canvas p-3.5">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={newAddrLabel}
                        onChange={(e) => setNewAddrLabel(e.target.value)}
                        placeholder="Label (e.g. Home, Hostel)"
                        aria-label="New address label"
                        className="h-10 rounded-xl border border-border bg-surface px-3 text-xs text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                      />
                      <input
                        type="text"
                        value={newAddrCity}
                        onChange={(e) => setNewAddrCity(e.target.value)}
                        placeholder="Jaipur - PIN"
                        aria-label="New address city and PIN"
                        className="h-10 rounded-xl border border-border bg-surface px-3 text-xs text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                      />
                    </div>
                    <input
                      type="text"
                      value={newAddrStreet}
                      onChange={(e) => setNewAddrStreet(e.target.value)}
                      placeholder="House / Plot No., Street, Landmark"
                      aria-label="New street address"
                      className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                    />
                    <button
                      type="button"
                      onClick={handleSaveInlineAddress}
                      className="inline-flex h-10 cursor-pointer items-center rounded-full bg-brand px-5 text-xs font-semibold text-white transition-colors hover:bg-cocoa"
                    >
                      Save &amp; Select Address
                    </button>
                  </div>
                )}

                {addresses.length > 0 ? (
                  <ul className="mt-3 grid gap-2">
                    {addresses.map((addr) => {
                      const active = resolvedAddress?.id === addr.id;
                      return (
                        <li key={addr.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAddressId(addr.id);
                              setCheckoutError(null);
                            }}
                            aria-pressed={active}
                            className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                              active
                                ? "border-saffron-hover bg-callout/70 ring-1 ring-saffron/50"
                                : "border-border bg-canvas/55 hover:bg-canvas"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${
                                active ? "border-brand bg-brand text-white" : "border-brand/30 bg-surface"
                              }`}
                            >
                              {active && <span className="size-1.5 rounded-full bg-saffron" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-display text-[13.5px] font-semibold text-brand">
                                {addr.label}
                              </p>
                              <p className="mt-0.5 text-[12px] text-body">
                                {addr.addressLines.join(" ")} {addr.cityPin}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-body">
                    No saved address yet — add a delivery address above or choose Self Pickup.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                  Select Jaipur Pickup Outlet
                </p>
                <ul className="mt-3 grid gap-2">
                  {storeOutlets.map((outlet) => {
                    const active = pickupOutletId === outlet.id;
                    return (
                      <li key={outlet.id}>
                        <button
                          type="button"
                          onClick={() => setPickupOutletId(outlet.id)}
                          aria-pressed={active}
                          className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                            active
                              ? "border-saffron-hover bg-callout/70"
                              : "border-border bg-canvas/55 hover:bg-canvas"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${
                              active ? "border-brand bg-brand text-white" : "border-brand/30 bg-surface"
                            }`}
                          >
                            {active && <span className="size-1.5 rounded-full bg-saffron" />}
                          </span>
                          <div>
                            <p className="font-display text-[13.5px] font-semibold text-brand">
                              {outlet.name}
                            </p>
                            <p className="mt-0.5 text-[12px] text-body">{outlet.address}</p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Recipient Contact */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                  Contact for Updates
                </p>
                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      dialogRef.current?.close();
                      openLogin();
                    }}
                    className="cursor-pointer text-xs font-semibold text-brand hover:underline"
                  >
                    Sign In
                  </button>
                )}
              </div>

              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-name" className="mb-1 block text-xs font-bold text-brand">
                    Recipient Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={recipientName}
                    onChange={(e) => setContactNameDraft(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas/50 px-3.5 text-sm font-medium text-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-phone" className="mb-1 block text-xs font-bold text-brand">
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={recipientPhone}
                    onChange={(e) => setContactPhoneDraft(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas/50 px-3.5 text-sm font-medium text-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
              </div>
            </div>

            {/* Payment Option + Dish Breakdown */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                Payment &amp; Bill Total
              </p>

              <div className="mt-2.5 flex items-center justify-between rounded-xl border border-saffron-hover/60 bg-callout/65 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="grid size-4 place-items-center rounded-full bg-brand text-white">
                    <span className="size-1.5 rounded-full bg-saffron" />
                  </span>
                  <span className="text-xs font-semibold text-brand">
                    {fulfillment === "pickup"
                      ? "Pay at Outlet Counter (UPI / Cash)"
                      : "Pay on Delivery (Cash or UPI Scanner)"}
                  </span>
                </div>
                <span className="rounded-full bg-[#e6f4e4] px-2.5 py-0.5 text-[10px] font-bold text-[#1b6a30]">
                  Active
                </span>
              </div>

              <dl className="mt-3 space-y-1 border-t border-border pt-2.5 text-[13px]">
                <div className="flex items-center justify-between text-body">
                  <dt>Dishes ({cart.totalQuantity})</dt>
                  <dd className="font-semibold text-brand">{summary.subtotalText}</dd>
                </div>
                <div className="flex items-center justify-between text-body">
                  <dt>Delivery Charges</dt>
                  <dd className="font-semibold text-brand">{summary.deliveryText}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2 text-[14.5px] font-bold text-brand">
                  <dt>Total Payable</dt>
                  <dd>{summary.totalText}</dd>
                </div>
              </dl>
            </div>
          </form>
        ) : (
          <>
            <ul className="grid gap-3">
              {orderedItems.map((item) => (
                <CartLineCard
                  key={item.itemId}
                  item={item}
                  highlighted={isAddedMode && item.itemId === highlightedItemId}
                  busy={pendingItemIds.has(`cart:${item.itemId}`)}
                  onUpdateQty={onUpdateQty}
                  onRemove={onRemoveItem}
                />
              ))}
            </ul>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-brand">Order Summary</h2>
                {cart.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void onClearCart()}
                    className="cursor-pointer text-[12px] font-semibold text-[#9b2b14] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <dl className="mt-3 space-y-1.5 text-[13px]">
                <div className="flex items-center justify-between text-body">
                  <dt>Subtotal ({summary.totalQuantity} items)</dt>
                  <dd className="font-semibold text-brand">{summary.subtotalText}</dd>
                </div>
                <div className="flex items-center justify-between text-body">
                  <dt>Delivery Charges</dt>
                  <dd className="font-semibold text-brand">{summary.deliveryText}</dd>
                </div>
                <div className="flex items-center justify-between text-body">
                  <dt>Applicable Discounts</dt>
                  <dd className="font-semibold text-brand">{summary.discountText}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2 text-[14.5px] font-bold text-brand">
                  <dt>Total Amount</dt>
                  <dd>{summary.totalText}</dd>
                </div>
              </dl>

              <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
                {summary.freeDeliveryProgress ??
                  "Items marked price on request are confirmed with live counter rates before preparation."}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Sticky Action Footer */}
      {(cart.items.length > 0 || isConfirmedMode) && (
        <div className="sticky bottom-0 border-t border-border bg-canvas px-5 py-3.5 sm:px-6">
          {isConfirmedMode ? (
            <div key="footer-confirmed" className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                key="btn-continue-exploring"
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
              >
                Continue Exploring
              </button>
              <Link
                key="link-track-order"
                href="/profile"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                <span>Track Order in My Profile</span>
                <Icon name="arrow" className="size-3.5" />
              </Link>
            </div>
          ) : isCheckoutMode ? (
            <div key="footer-checkout" className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                key="btn-back-cart"
                type="button"
                onClick={() => onChangeViewMode("cart")}
                className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
              >
                Back to Cart
              </button>
              <button
                key="btn-place-order"
                type="button"
                disabled={isSubmittingOrder}
                onClick={() => void handleSubmitOrder()}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-55"
              >
                <span>
                  {isSubmittingOrder
                    ? "Placing Order..."
                    : `Place Order • ${summary.totalText}`}
                </span>
                <Icon name="arrow" className="size-3.5" />
              </button>
            </div>
          ) : (
            <div key="footer-cart" className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <button
                  key="btn-continue-shopping"
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-border bg-surface px-4 text-[12.5px] font-semibold text-brand transition-colors hover:bg-callout/45 sm:flex-initial"
                >
                  Continue Shopping
                </button>

                {viewMode === "added" ? (
                  <button
                    key="btn-view-cart"
                    type="button"
                    onClick={() => onChangeViewMode("cart")}
                    className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-brand bg-transparent px-5 text-[12.5px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white sm:flex-initial"
                  >
                    View Cart ({cart.totalQuantity})
                  </button>
                ) : (
                  <Link
                    key="link-explore-menu"
                    href="/menu"
                    onClick={() => dialogRef.current?.close()}
                    className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-brand bg-transparent px-5 text-[12.5px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white sm:flex-initial"
                  >
                    Explore Menu
                  </Link>
                )}
              </div>

              <button
                key="btn-proceed-checkout"
                type="button"
                onClick={() => onChangeViewMode("checkout")}
                className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover sm:w-auto"
              >
                <span>Proceed to Checkout</span>
                <Icon name="arrow" className="size-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
