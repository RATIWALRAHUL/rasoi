"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import { Icon } from "@/components/ui/Icon";
import type { CustomerReview, PastOrder } from "@/data/profile-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";

const FILTERS = ["All Orders", "Delivered", "Cancelled"] as const;
type OrderFilter = (typeof FILTERS)[number];

export function OrderHistorySection({
  orders,
  onSubmitReview,
}: {
  orders: PastOrder[];
  onSubmitReview: (review: CustomerReview) => void;
}) {
  const { addToCart } = useStore();
  const [filter, setFilter] = useState<OrderFilter>("All Orders");
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<PastOrder | null>(null);
  const [reviewOrder, setReviewOrder] = useState<PastOrder | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const invoiceDialogRef = useModalDialog(invoiceOrder !== null);
  const reviewDialogRef = useModalDialog(reviewOrder !== null);

  const filtered =
    filter === "All Orders" ? orders : orders.filter((order) => order.status === filter);

  const handleReorder = async (order: PastOrder) => {
    setReorderingId(order.id);
    try {
      const uniqueIds = [...new Set(order.items.map((item) => item.catalogId))];
      for (const id of uniqueIds) {
        await addToCart(id);
      }
    } finally {
      setReorderingId(null);
    }
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    const trimmed = comment.trim();
    if (trimmed.length < 6) {
      setReviewError("Please write a short comment (at least 6 characters).");
      return;
    }
    onSubmitReview({
      id: `rev-${Date.now()}`,
      orderNumber: reviewOrder.orderNumber,
      dishSummary: reviewOrder.items.map((i) => i.name.replace(/\s*\(\d+\)$/, "")).join(", "),
      rating,
      comment: trimmed,
      date: "Today",
    });
    setComment("");
    setRating(5);
    setReviewError(null);
    setReviewOrder(null);
  };

  return (
    <section aria-labelledby="order-history-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="order-history-heading" className="font-display text-2xl font-bold text-brand">
            Order History
          </h2>
          <p className="mt-1 text-[15px] leading-[1.65] text-muted">
            Past Orders (Last 6 Months)
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter order history"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? "border-saffron bg-saffron text-brand shadow-card"
                    : "border-border bg-surface text-body hover:border-brand/25 hover:bg-callout/45 hover:text-brand"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
          <p className="font-display text-lg font-semibold text-brand">
            No {filter.toLowerCase()} orders found
          </p>
          <p className="mt-1 text-[14px] text-muted">
            All of your recent Jaipur Rasoi orders over the last 6 months have been delivered.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-6">
          {filtered.map((order) => (
            <li
              key={order.id}
              className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card transition-all duration-200 hover:shadow-card-hover sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-semibold text-brand">
                      Order {order.orderNumber}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                        order.status === "Delivered"
                          ? "bg-[#e7f2de] text-[#176332]"
                          : "bg-[#fdece8] text-[#9b2b14]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] font-medium text-muted">{order.dateLabel}</p>
                </div>

                <p className="font-display text-lg font-bold text-brand">
                  Total ₹{order.totalAmount}
                </p>
              </div>

              <ul className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
                {order.items.map((item) => (
                  <li
                    key={`${order.id}-${item.name}`}
                    className="flex items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-1.5"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={36}
                      height={36}
                      className="size-7 shrink-0 rounded-xl bg-surface object-contain p-0.5 sm:size-8"
                    />
                    <span className="text-[12.5px] font-semibold text-brand">
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>

              <div
                className={`mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center ${
                  order.canReview ? "min-[360px]:grid-cols-2" : ""
                }`}
              >
                <button
                  type="button"
                  disabled={reorderingId === order.id}
                  onClick={() => void handleReorder(order)}
                  className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-55 ${
                    order.canReview ? "min-[360px]:col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <Icon name="refresh" className="size-3.5" />
                  <span>{reorderingId === order.id ? "Adding..." : "Reorder"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInvoiceOrder(order)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-brand bg-transparent px-4 text-[12.5px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5 sm:px-5 sm:text-[13px]"
                >
                  <Icon name="receipt" className="size-3.5 shrink-0" />
                  {order.canReview ? (
                    <>
                      <span className="sm:hidden">View Bill</span>
                      <span className="hidden sm:inline">View Bill / Invoice</span>
                    </>
                  ) : (
                    <span>View Bill</span>
                  )}
                </button>

                {order.canReview && (
                  <button
                    type="button"
                    onClick={() => {
                      setReviewError(null);
                      setReviewOrder(order);
                    }}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-brand bg-transparent px-4 text-[12.5px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5 sm:px-5 sm:text-[13px]"
                  >
                    <Icon name="star" className="size-3.5 shrink-0" />
                    <span>Write a Review</span>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Invoice / Bill Dialog */}
      <dialog
        ref={invoiceDialogRef}
        {...closedByAnyProps}
        aria-labelledby="invoice-modal-title"
        onClose={() => setInvoiceOrder(null)}
        className="jr-modal m-auto w-[min(92vw,440px)] rounded-3xl border border-border bg-canvas p-6 text-brand shadow-[0_24px_48px_rgb(45_22_18/0.28)] backdrop:bg-brand/45"
      >
        {invoiceOrder && (
          <div>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 id="invoice-modal-title" className="font-display text-lg font-semibold text-brand">
                  Invoice · {invoiceOrder.orderNumber}
                </h3>
                <p className="text-xs text-muted">{invoiceOrder.dateLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                aria-label="Close invoice"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand hover:bg-saffron/35"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-surface p-5 text-xs shadow-card">
              <p className="font-bold text-brand">Jaipur Rasoi — Pure Veg Kitchen</p>
              <p className="mt-0.5 text-body">{invoiceOrder.deliveryAddress}</p>
              <p className="mt-0.5 text-muted">Payment: {invoiceOrder.paymentMethod}</p>

              <ul className="mt-3 divide-y divide-border border-t border-border pt-2">
                {invoiceOrder.items.map((item) => (
                  <li key={item.name} className="flex items-center justify-between py-2">
                    <span className="font-semibold text-brand">{item.name}</span>
                    <span className="font-bold text-body">
                      ₹{item.unitPrice * item.quantity}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between border-t border-border pt-2.5 text-sm font-bold text-brand">
                <span>Total Paid (Preview Bill)</span>
                <span>₹{invoiceOrder.totalAmount}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                Close Bill
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Write a Review Dialog */}
      <dialog
        ref={reviewDialogRef}
        {...closedByAnyProps}
        aria-labelledby="review-modal-title"
        onClose={() => setReviewOrder(null)}
        className="jr-modal m-auto w-[min(92vw,440px)] rounded-3xl border border-border bg-canvas p-6 text-brand shadow-[0_24px_48px_rgb(45_22_18/0.28)] backdrop:bg-brand/45"
      >
        {reviewOrder && (
          <form onSubmit={handleReviewSubmit} noValidate>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 id="review-modal-title" className="font-display text-lg font-semibold text-brand">
                  Review Order {reviewOrder.orderNumber}
                </h3>
                <p className="text-xs text-muted">Share your dining experience</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                aria-label="Close review modal"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand hover:bg-saffron/35"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {reviewError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-medium text-[#9b2b14]"
                >
                  {reviewError}
                </p>
              )}

              <div>
                <p className="mb-1.5 text-xs font-bold text-brand">Your Rating</p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`Rate ${n} stars`}
                      aria-pressed={rating === n}
                      className={`grid size-9 cursor-pointer place-items-center rounded-full border transition-colors ${
                        n <= rating
                          ? "border-saffron bg-saffron text-brand"
                          : "border-border bg-surface text-muted"
                      }`}
                    >
                      <Icon name="star" filled={n <= rating} className="size-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-comment" className="mb-1 block text-xs font-bold text-brand">
                  Feedback
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How were the dishes and delivery?"
                  className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
                >
                  Submit Review
                </button>
              </div>
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}
