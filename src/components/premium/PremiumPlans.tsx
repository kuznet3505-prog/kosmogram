"use client";

import type { Plan, BillingPeriod, PlanPrices } from "@/app/premium/page";

interface PremiumPlansProps {
  plans: Plan[];
  billing: BillingPeriod;
  onSelect: (plan: Plan) => void;
}

/** Returns price per month (rounded) for display */
function perMonth(prices: PlanPrices, billing: BillingPeriod): number {
  const months = billing === "3months" ? 3 : billing === "1year" ? 12 : 36;
  return Math.round(prices[billing] / months);
}

export function PremiumPlans({ plans, billing, onSelect }: PremiumPlansProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {plans.map((plan) => {
        const total = plan.prices[billing];
        const monthly = perMonth(plan.prices, billing);
        const isPopular = plan.id === "star_plus";

        return (
          <div
            key={plan.id}
            className="glass relative flex flex-col rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1"
            style={{
              background: isPopular
                ? "linear-gradient(160deg, rgba(20,15,50,0.95), rgba(10,10,30,0.95))"
                : "var(--glass-card)",
              border: isPopular
                ? "1px solid rgba(245,197,24,0.35)"
                : "1px solid var(--border-subtle)",
              boxShadow: isPopular
                ? "0 8px 40px rgba(245,197,24,0.12), 0 0 0 1px rgba(245,197,24,0.1)"
                : "0 4px 20px rgba(0,0,0,0.4)",
            }}
          >
            {/* Badge */}
            {plan.badge && (
              <div
                className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap"
                style={{
                  background: isPopular
                    ? "linear-gradient(90deg, #f5c518, #ff8c00)"
                    : "linear-gradient(90deg, var(--color-cyan), #7b5ea7)",
                  color: "#0a0a1a",
                  boxShadow: isPopular
                    ? "0 0 12px rgba(245,197,24,0.5)"
                    : "0 0 12px rgba(0,212,255,0.4)",
                }}
              >
                {plan.badge}
              </div>
            )}

            {/* Plan name */}
            <h3
              className="text-lg font-bold mb-1"
              style={{
                color: isPopular ? "#f5c518" : "var(--text-primary)",
                textShadow: isPopular ? "0 0 12px rgba(245,197,24,0.4)" : "none",
              }}
            >
              {plan.name}
            </h3>

            {/* Price per month */}
            <div className="flex items-end gap-1 mb-0.5">
              <span className="text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>
                {monthly.toLocaleString("ru-RU")} ₽
              </span>
              <span className="text-sm mb-1" style={{ color: "var(--text-secondary)" }}>
                / мес
              </span>
            </div>

            {/* Total */}
            <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
              Итого:{" "}
              <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                {total.toLocaleString("ru-RU")} ₽
              </span>
            </p>

            {/* Divider */}
            <div className="my-2" style={{ borderTop: "1px solid var(--border-subtle)" }} />

            {/* Features */}
            <ul className="flex flex-col gap-2 flex-1 mb-6 mt-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <svg
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                    strokeLinecap="round" strokeLinejoin="round"
                    className="w-4 h-4 flex-shrink-0 mt-0.5"
                    style={{ color: isPopular ? "#f5c518" : "var(--color-cyan)" }}
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{ color: "var(--text-primary)" }}>{f}</span>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <button
              type="button"
              onClick={() => onSelect(plan)}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-150"
              style={
                isPopular
                  ? {
                      background: "linear-gradient(135deg, #f5c518, #ff8c00)",
                      color: "#0a0a1a",
                      boxShadow: "0 0 16px rgba(245,197,24,0.45)",
                    }
                  : {
                      background: "transparent",
                      color: "var(--color-cyan)",
                      border: "1px solid rgba(0,212,255,0.4)",
                      boxShadow: "0 0 8px rgba(0,212,255,0.15)",
                    }
              }
              onMouseEnter={(e) => {
                if (!isPopular) {
                  e.currentTarget.style.background = "rgba(0,212,255,0.08)";
                  e.currentTarget.style.borderColor = "rgba(0,212,255,0.8)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isPopular) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)";
                }
              }}
            >
              Выбрать {plan.name}
            </button>
          </div>
        );
      })}
    </div>
  );
}
