"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const EVENT_TIERS = [
  { label: "10k", multiplier: 1 },
  { label: "100k", multiplier: 2 },
  { label: "200k", multiplier: 3 },
  { label: "500k", multiplier: 4.5 },
  { label: "1M", multiplier: 6 },
  { label: "5M", multiplier: 11 },
  { label: "10M+", multiplier: 16 },
];

export function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const [tierIdx, setTierIdx] = useState(0);

  const tier = EVENT_TIERS[tierIdx];
  const calcPrice = (base: number) => {
    const monthly = Math.round(base * tier.multiplier);
    if (yearly) {
      // 2 months free => 10/12 of monthly rate
      return Math.round((monthly * 10) / 12);
    }
    return monthly;
  };

  const starterPrice = calcPrice(9);
  const growthPrice = calcPrice(19);

  return (
    <section id="pricing" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full bg-[#fdf1ed] px-3 py-1 text-xs font-semibold text-[#e16540]">
          14-day free trial • No card required
        </span>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Simple, revenue-aligned pricing
        </h2>
        <p className="mt-3 text-base text-gray-600">
          Start free for 14 days. Scale up only as your traffic grows.
        </p>

        {/* Billing Toggle */}
        <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            onClick={() => setYearly(false)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              !yearly ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setYearly(true)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              yearly ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
            }`}
          >
            Yearly <span className="ml-1 text-xs font-semibold text-[#e16540]">2 months free</span>
          </button>
        </div>

        {/* Event Tier Slider (FR-14.2) */}
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700">Monthly events volume</span>
            <span className="rounded-md bg-[#fdf1ed] px-2.5 py-0.5 font-bold text-[#e16540]">
              {tier.label} events/mo
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={EVENT_TIERS.length - 1}
            value={tierIdx}
            onChange={(e) => setTierIdx(Number(e.target.value))}
            className="mt-4 w-full accent-[#e16540]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-gray-400">
            {EVENT_TIERS.map((t) => (
              <span key={t.label}>{t.label}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {/* Starter */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Starter</h3>
            <p className="mt-1 text-sm text-gray-500">For solo founders launching their first product.</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-gray-900">${starterPrice}</span>
              <span className="text-sm text-gray-500">/month {yearly && "(billed yearly)"}</span>
            </div>

            <ul className="mt-8 space-y-3 text-sm text-gray-700">
              {[
                `${tier.label} monthly events`,
                "1 website",
                "1 team member",
                "3 years data retention",
                "100K AI bot requests included",
                "Stripe, LemonSqueezy, Polar & Shopify",
                "REST API, CLI & MCP server",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#e16540]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/signin"
            className="mt-8 block w-full rounded-xl border border-gray-300 bg-white py-3 text-center text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
          >
            Start 14-day free trial
          </Link>
        </div>

        {/* Growth */}
        <div className="relative flex flex-col justify-between rounded-2xl border-2 border-[#e16540] bg-white p-8 shadow-lg">
          <span className="absolute -top-3.5 right-6 rounded-full bg-[#e16540] px-3 py-1 text-xs font-semibold text-white">
            Most Popular
          </span>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Growth</h3>
            <p className="mt-1 text-sm text-gray-500">For indie studios, SaaS teams & growing brands.</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-gray-900">${growthPrice}</span>
              <span className="text-sm text-gray-500">/month {yearly && "(billed yearly)"}</span>
            </div>

            <ul className="mt-8 space-y-3 text-sm text-gray-700">
              {[
                `${tier.label} monthly events (up to 10M+)`,
                "Up to 30 websites",
                "Up to 30 team members",
                "5+ years data retention",
                "100K AI bot requests included",
                "Social mentions (X & Reddit) + X link attribution",
                "Opportunity insights & Likely-to-buy scoring",
                "REST API, CLI & MCP server",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#e16540]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/signin"
            className="mt-8 block w-full rounded-xl bg-[#e16540] py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#d25530]"
          >
            Start 14-day free trial
          </Link>
        </div>
      </div>
    </section>
  );
}
