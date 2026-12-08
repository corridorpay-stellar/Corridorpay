export type PayoutState = "pending_user_action" | "pending_anchor" | "pending_payout" | "completed" | "failed" | "refunded" | "unknown";
const states: Record<string, PayoutState> = {
  incomplete: "pending_user_action",
  pending_user_action: "pending_user_action",
  pending_external: "pending_anchor",
  pending_anchor: "pending_anchor",
  pending_stellar: "pending_anchor",
  pending_payout: "pending_payout",
  completed: "completed",
  success: "completed",
  error: "failed",
  failed: "failed",
  refunded: "refunded"
};
export function normalizeAnchorStatus(value: string): PayoutState { return states[value.toLowerCase()] ?? "unknown"; }
