"use client";

import { useState } from "react";
import Link from "next/link";
import { Globe, ArrowUpRight, DollarSign, Users, TrendingUp, Sparkles } from "lucide-react";

const PRESETS: Record<
  string,
  { visitors: string; revenue: string; rpv: string; topChannel: string; topChannelRev: string; insight: string }
> = {
  "naafahisab.com": {
    visitors: "1,084",
    revenue: "$4,380",
    rpv: "$4.04",
    topChannel: "X (Twitter)",
    topChannelRev: "$1,890",
    insight: "X (Twitter) brings 2.4x higher Revenue per Visitor than Product Hunt.",
  },
  "shipkit.dev": {
    visitors: "2,410",
    revenue: "$9,120",
    rpv: "$3.78",
    topChannel: "Google Organic",
    topChannelRev: "$4,150",
    insight: "Blog posts comparing SaaS boilerplates convert at 5.8% to paid.",
  },
  "indiecraft.io": {
    visitors: "842",
    revenue: "$2,640",
    rpv: "$3.13",
    topChannel: "Newsletter",
    topChannelRev: "$1,290",
    insight: "Newsletter subscribers have $6.90 RPV — highest LTV segment.",
  },
};

export function LandingInteractiveDemo() {
  const [siteInput, setSiteInput] = useState("naafahisab.com");
  const normalized = siteInput.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0] || "naafahisab.com";
  const data = PRESETS[normalized] ?? {
    visitors: "1,320",
    revenue: "$5,190",
    rpv: "$3.93",
    topChannel: "X (Twitter)",
    topChannelRev: "$2,140",
    insight: `${normalized} converts best from organic search & founder social posts.`,
  };

  return (
    <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
      {/* Browser URL bar ("Try this" FR-15.3) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
        </div>

        <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm shadow-inner sm:max-w-md">
          <Globe className="h-4 w-4 shrink-0 text-gray-400" />
          <span className="text-gray-400">naafahisab.com/</span>
          <input
            type="text"
            value={siteInput}
            onChange={(e) => setSiteInput(e.target.value)}
            placeholder="Try this: shipkit.dev"
            className="w-full bg-transparent font-medium text-gray-900 outline-none"
            aria-label="Try interactive demo domain"
          />
        </div>

        <div className="flex items-center gap-2">
          {Object.keys(PRESETS).map((preset) => (
            <button
              key={preset}
              onClick={() => setSiteInput(preset)}
              className={`hidden rounded-md px-2.5 py-1 text-xs font-medium transition sm:inline-block ${
                normalized === preset
                  ? "bg-[#fdf1ed] text-[#e16540]"
                  : "text-gray-500 hover:bg-gray-200/60"
              }`}
            >
              {preset}
            </button>
          ))}
          <Link
            href="/demo"
            className="inline-flex items-center gap-1 rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#d25530]"
          >
            Full Demo <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Preview Body */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Users className="h-3.5 w-3.5 text-gray-400" /> Visitors
            </div>
            <div className="mt-1.5 text-2xl font-bold text-gray-900">{data.visitors}</div>
            <div className="mt-0.5 text-xs font-medium text-emerald-600">+18.4% vs prev</div>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <DollarSign className="h-3.5 w-3.5 text-[#e16540]" /> Revenue
            </div>
            <div className="mt-1.5 text-2xl font-bold text-gray-900">{data.revenue}</div>
            <div className="mt-0.5 text-xs font-medium text-emerald-600">+24.1% vs prev</div>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <TrendingUp className="h-3.5 w-3.5 text-[#e16540]" /> Rev / Visitor
            </div>
            <div className="mt-1.5 text-2xl font-bold text-gray-900">{data.rpv}</div>
            <div className="mt-0.5 text-xs text-gray-500">Stripe + Polar</div>
          </div>
          <div className="rounded-xl border border-[#e78468]/30 bg-[#fdf1ed]/60 p-4">
            <div className="text-xs font-medium text-[#e16540]">Top Channel</div>
            <div className="mt-1.5 text-lg font-bold text-gray-900">{data.topChannel}</div>
            <div className="mt-0.5 text-xs font-semibold text-gray-700">{data.topChannelRev} attributed</div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200/70 bg-amber-50/60 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-gray-800">
            <Sparkles className="h-4 w-4 shrink-0 text-[#e16540]" />
            <span>
              <strong>Opportunity:</strong> {data.insight}
            </span>
          </div>
          <Link href="/demo" className="shrink-0 text-xs font-semibold text-[#e16540] hover:underline">
            Explore live →
          </Link>
        </div>
      </div>
    </div>
  );
}
