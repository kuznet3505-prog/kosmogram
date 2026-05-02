/**
 * Subscription store — lightweight client-side state.
 * In a real app this would be backed by a server API + JWT claims.
 */

export type PlanId = "star" | "star_plus" | "orbit" | null;

export interface Subscription {
  planId: PlanId;
  planName: string;
  expiresAt: Date | null;
  billingPeriod: string;
  totalPaid: number;
}

type Listener = (sub: Subscription) => void;

// ─── Singleton state ──────────────────────────────────────────────────────────

const DEFAULT: Subscription = {
  planId: null,
  planName: "",
  expiresAt: null,
  billingPeriod: "",
  totalPaid: 0,
};

let _sub: Subscription = { ...DEFAULT };
const _listeners = new Set<Listener>();

function notify() {
  _listeners.forEach((l) => l({ ..._sub }));
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function getSubscription(): Subscription {
  return { ..._sub };
}

export function activateSubscription(
  planId: PlanId,
  planName: string,
  billingPeriod: string,
  months: number,
  totalPaid: number
) {
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + months);

  _sub = { planId, planName, expiresAt, billingPeriod, totalPaid };
  notify();
}

export function cancelSubscription() {
  _sub = { ..._sub, planId: null, planName: "", expiresAt: null };
  notify();
}

export function subscribeToStore(listener: Listener): () => void {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
}

export function isPremium(): boolean {
  return _sub.planId !== null && _sub.expiresAt !== null && _sub.expiresAt > new Date();
}

export function daysLeft(): number {
  if (!_sub.expiresAt) return 0;
  const ms = _sub.expiresAt.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}
