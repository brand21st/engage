"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { cn } from "cn";

type Feature = { label: string; included: boolean };

type Plan = {
  name: string;
  monthly: number;
  blurb: string;
  cta: string;
  highlighted?: boolean;
  features: Feature[];
};

// Placeholder numbers from the MVP spec (section 5.7). Annual = 2 months free.
const PLANS: Plan[] = [
  {
    name: "Free",
    monthly: 0,
    blurb: "For getting started. No card, no trial clock.",
    cta: "Start free",
    features: [
      { label: "3 social accounts (Bluesky, LinkedIn, Pinterest, YouTube)", included: true },
      { label: "30 published posts a month", included: true },
      { label: "30 AI generations a month", included: true },
      { label: "Calendar and weekly posting slots", included: true },
      { label: "X, Instagram, TikTok, Facebook, Threads", included: false },
    ],
  },
  {
    name: "Creator",
    monthly: 15,
    blurb: "For creators posting every day.",
    cta: "Start with Creator",
    highlighted: true,
    features: [
      { label: "10 social accounts", included: true },
      { label: "Unlimited posts", included: true },
      { label: "Unlimited AI writer (fair use)", included: true },
      { label: "X, Instagram, TikTok, Facebook, Threads", included: true },
      { label: "Calendar and weekly posting slots", included: true },
    ],
  },
  {
    name: "Pro",
    monthly: 39,
    blurb: "For small businesses running several brands.",
    cta: "Start with Pro",
    features: [
      { label: "30 social accounts", included: true },
      { label: "Unlimited posts", included: true },
      { label: "Unlimited AI writer (fair use)", included: true },
      { label: "X, Instagram, TikTok, Facebook, Threads", included: true },
      { label: "Calendar and weekly posting slots", included: true },
    ],
  },
];

function price(monthly: number, annual: boolean) {
  if (monthly === 0) return "$0";
  const value = annual ? (monthly * 10) / 12 : monthly;
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

export function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-indigo-100 bg-white p-1">
          {[
            { label: "Monthly", value: false },
            { label: "Yearly · 2 months free", value: true },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={annual === o.value}
              onClick={() => setAnnual(o.value)}
              className={cn(
                "min-h-10 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/50",
                annual === o.value ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-indigo-900"
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl border bg-white p-7",
              plan.highlighted
                ? "border-indigo-600 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.45)]"
                : "border-indigo-100"
            )}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 left-7 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
            )}
            <h3 className="text-lg font-semibold text-indigo-950">{plan.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{plan.blurb}</p>
            <p className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-bold tracking-tight text-indigo-950">{price(plan.monthly, annual)}</span>
              <span className="text-sm text-slate-500">/ month</span>
            </p>
            <p className="mt-1 h-5 text-xs text-slate-500">
              {plan.monthly > 0 && annual ? `Billed $${plan.monthly * 10} yearly` : plan.monthly === 0 ? "Free forever" : "Billed monthly"}
            </p>

            <Link
              href="/sign-up"
              className={cn(
                "mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/50",
                plan.highlighted
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "border border-indigo-200 text-indigo-900 hover:bg-indigo-50"
              )}
            >
              {plan.cta}
            </Link>

            <ul className="mt-7 space-y-3 text-sm">
              {plan.features.map((f) => (
                <li key={f.label} className={cn("flex gap-2.5", f.included ? "text-slate-700" : "text-slate-400")}>
                  {f.included ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Minus className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {f.included ? null : <span className="sr-only">Not included: </span>}
                    {f.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-slate-600">
        No engage O Yes branding is ever added to your posts, on any plan.
      </p>
    </div>
  );
}
