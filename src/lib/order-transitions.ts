/**
 * Order lifecycle state machine (single source of truth).
 *
 * RESERVED -> CONFIRMED | CANCELLED
 * CONFIRMED -> COMPLETED | CANCELLED
 * COMPLETED -> (terminal)
 * CANCELLED -> (terminal)
 *
 * Cancel transitions are the only ones that restore reserved stock, and because
 * the transition check re-runs inside the transaction on a row locked with
 * SELECT ... FOR UPDATE, stock is restored exactly once even if two vendor
 * requests race to cancel the same order.
 */
export const ORDER_STATUSES = [
  "RESERVED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  RESERVED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isTransitionAllowed(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

export function allowedTransitionsFrom(from: OrderStatus): readonly OrderStatus[] {
  return ORDER_STATUS_TRANSITIONS[from];
}

/** Cancelling from any active (stock-holding) state must restore stock exactly once. */
export function restoresStockOnTransition(from: OrderStatus, to: OrderStatus): boolean {
  return to === "CANCELLED" && from !== "CANCELLED";
}
