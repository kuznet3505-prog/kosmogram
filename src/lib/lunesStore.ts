/**
 * Lunes (Луны) — internal currency store for Kosmogram.
 * In a real app this would be backed by a server API.
 */

type Listener = (balance: number) => void;

let _balance = 0;
const _listeners = new Set<Listener>();

function notify() {
  _listeners.forEach((l) => l(_balance));
}

export function getBalance(): number {
  return _balance;
}

export function addLunes(amount: number) {
  _balance += amount;
  notify();
}

export function spendLunes(amount: number): boolean {
  if (_balance < amount) return false;
  _balance -= amount;
  notify();
  return true;
}

export function subscribeToLunes(listener: Listener): () => void {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
}

// ─── Packages ─────────────────────────────────────────────────────────────────

export interface LunesPackage {
  id: string;
  amount: number;
  bonus: number;       // extra lunes on top
  priceRub: number;
  popular?: boolean;
  bestValue?: boolean;
}

export const LUNES_PACKAGES: LunesPackage[] = [
  { id: "p50",   amount: 50,   bonus: 0,   priceRub: 99   },
  { id: "p100",  amount: 100,  bonus: 10,  priceRub: 179  },
  { id: "p250",  amount: 250,  bonus: 30,  priceRub: 399, popular: true },
  { id: "p500",  amount: 500,  bonus: 75,  priceRub: 749  },
  { id: "p1000", amount: 1000, bonus: 200, priceRub: 1399, bestValue: true },
  { id: "p2500", amount: 2500, bonus: 600, priceRub: 2999 },
];
