import type { CartResponse } from "@/lib/menu/types";

export const FREE_DELIVERY_THRESHOLD_INR = 499;
export const STANDARD_DELIVERY_FEE_INR = 40;

export type CartOrderSummary = {
  totalQuantity: number;
  hasPricedSubtotal: boolean;
  subtotalText: string;
  deliveryText: string;
  discountText: string;
  totalText: string;
  freeDeliveryProgress: string | null;
};

/**
 * Formats an integer rupee amount with INR currency symbol.
 */
export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/**
 * Calculates order summary lines from the current backend cart payload.
 * Never fabricates numeric prices for items marked `price: null` ("Price on request").
 */
export function calculateCartOrderSummary(
  cart: CartResponse,
  fulfillment: "delivery" | "pickup" = "delivery",
): CartOrderSummary {
  const canComputeNumericTotals =
    cart.items.length > 0 && cart.pricedSubtotal !== null && !cart.hasUnpricedItems;

  if (!canComputeNumericTotals) {
    return {
      totalQuantity: cart.totalQuantity,
      hasPricedSubtotal: false,
      subtotalText: "Price on request",
      deliveryText: fulfillment === "pickup" ? "Self Pickup (Free)" : "Confirmed by Jaipur store",
      discountText: "None applied",
      totalText: "Confirmed at restaurant",
      freeDeliveryProgress: null,
    };
  }

  const subtotal = cart.pricedSubtotal ?? 0;
  const qualifiesFreeDelivery =
    fulfillment === "pickup" || subtotal >= FREE_DELIVERY_THRESHOLD_INR;
  const deliveryFee = qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE_INR;
  const discountAmount = 0;
  const totalAmount = Math.max(0, subtotal + deliveryFee - discountAmount);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_INR - subtotal);

  return {
    totalQuantity: cart.totalQuantity,
    hasPricedSubtotal: true,
    subtotalText: formatInr(subtotal),
    deliveryText: fulfillment === "pickup" ? "Free (Self Pickup)" : qualifiesFreeDelivery ? "Free" : formatInr(deliveryFee),
    discountText: discountAmount > 0 ? `-${formatInr(discountAmount)}` : "None applied",
    totalText: formatInr(totalAmount),
    freeDeliveryProgress:
      fulfillment === "pickup"
        ? "Counter pickup ready in 15–20 mins at no extra charge"
        : qualifiesFreeDelivery
          ? "Eligible for complimentary delivery across Jaipur zones"
          : `Add ${formatInr(remainingForFree)} more for complimentary Jaipur delivery`,
  };
}
