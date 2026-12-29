import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import { LandingInteractiveDemo } from "@/components/LandingInteractiveDemo";

export const metadata: Metadata = {
  title: {
    absolute: "NaafaHisab — Revenue-First Web Analytics for Founders",
  },
  description:
    "Discover which marketing channels bring paying customers. Attribute revenue from Stripe, LemonSqueezy, Polar, and Shopify directly to traffic sources with a <5KB script, REST API, and MCP server.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://nafahisab.sajedar.com",
    siteName: "NaafaHisab",
    title: "NaafaHisab — Revenue-First Web Analytics for Founders",
    description:
      "Stop drowning in vanity metrics. Attribute every Stripe, LemonSqueezy, Polar, and Shopify payment back to the exact traffic source that drove it.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NaafaHisab — Revenue-First Web Analytics for Founders",
    description:
      "Discover which marketing channels bring paying customers. Revenue-first analytics with REST API, CLI, and MCP server.",
  },
};
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  CreditCard,
  LineChart,
  Terminal,
  Zap,
  ShieldCheck,
  GitBranch,
  Activity,
  Sparkles,
} from "lucide-react";

const INTEGRATIONS = [
  "Next.js",
  "Express.js",
  "React Router",
  "Vue.js",
  "Flask",
  "FastAPI",
  "Django",
  "Laravel",
  "PHP",
  "Webflow",
  "WordPress",
  "Framer",
  "Shopify",
  "Google Tag Manager",
  "React Native",
  "Stripe",
  "LemonSqueezy",
  "Polar",
];

const FAQS = [
  {
    q: "How is NaafaHisab different from Google Analytics?",
    a: "Google Analytics is built for ad agencies and buries you in 100+ reports. NaafaHisab fits on one screen and connects your traffic directly to Stripe, LemonSqueezy, Polar, and Shopify payments so you see Revenue per Visitor by channel.",
  },
  {
    q: "How long does installation take?",
    a: "Under one minute. Paste our <5KB async script tag into your site header, connect your payment processor in two clicks, and watch real-time revenue attribution appear.",
  },
  {
    q: "Do I need a cookie banner?",
    a: "Not if you enable Cookieless mode! Cookieless mode rotates ephemeral visitor IDs every 24 hours with zero cookies. Default cookie mode is available when you want multi-week attribution journeys.",
  },
  {
    q: "Can AI agents like Claude Code or Cursor query my analytics?",
    a: "Yes. Every account includes scoped API keys, a Node CLI (`naafahisab`), and an MCP server so your AI coding agents can inspect conversions, funnels, and visitor journeys directly.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://nafahisab.sajedar.com/#organization",
        name: "NaafaHisab",
        url: "https://nafahisab.sajedar.com",
        logo: "https://nafahisab.sajedar.com/icon.svg",
        parentOrganization: {
          "@type": "Organization",
          "@id": "https://www.sajedar.com/#organization",
          name: "Sajedar",
          url: "https://www.sajedar.com",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://nafahisab.sajedar.com/#website",
        url: "https://nafahisab.sajedar.com",
        name: "NaafaHisab",
        description:
          "Revenue-first web analytics for founders, indie hackers, SaaS teams, and AI agents.",
        publisher: {
          "@id": "https://nafahisab.sajedar.com/#organization",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://nafahisab.sajedar.com/#software",
        name: "NaafaHisab",
        url: "https://nafahisab.sajedar.com",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "Revenue-first web analytics attributing Stripe, LemonSqueezy, Polar, and Shopify payments directly to traffic sources, with cookieless mode, AI bot tracking, REST API, CLI, and MCP server.",
        publisher: {
          "@id": "https://nafahisab.sajedar.com/#organization",
        },
        offers: [
          {
            "@type": "Offer",
            name: "Starter",
            price: "9",
            priceCurrency: "USD",
            url: "https://nafahisab.sajedar.com/pricing",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: "9",
              priceCurrency: "USD",
              billingDuration: 1,
              unitText: "MONTH",
            },
          },
          {
            "@type": "Offer",
            name: "Growth",
            price: "19",
            priceCurrency: "USD",
            url: "https://nafahisab.sajedar.com/pricing",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: "19",
              priceCurrency: "USD",
              billingDuration: 1,
              unitText: "MONTH",
            },
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://nafahisab.sajedar.com/#faq",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#fdf1ed]/60 via-white to-white pt-16 pb-20">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e78468]/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Loved by 2,400+ founders & indie hackers</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
            Discover which marketing channels bring{" "}
            <span className="text-[#e16540]">paying customers</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
            Stop drowning in vanity metrics. NaafaHisab attributes every Stripe, LemonSqueezy, Polar,
            and Shopify payment back to the exact tweet, search keyword, or landing page that drove it.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signin"
              className="inline-flex items-center gap-2 rounded-xl bg-[#e16540] px-6 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-[#d25530]"
            >
              Add my website — it&apos;s free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-base font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
            >
              View live demo
            </Link>
          </div>
          <p className="mt-3 text-xs text-gray-500">14-day free trial • No credit card required</p>

          {/* Interactive Demo Bar */}
          <LandingInteractiveDemo />
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section className="border-y border-gray-100 bg-gray-50/50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
              From zero to revenue attribution in 3 steps
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "1",
                icon: Code2,
                title: "Install the tracking script",
                desc: "Drop a single <5KB async script tag into your app or use our Next.js, WordPress, or Shopify plugins.",
              },
              {
                step: "2",
                icon: CreditCard,
                title: "Connect your payment processor",
                desc: "Link Stripe, LemonSqueezy, Polar, or Shopify in two clicks — or send custom payments via REST API.",
              },
              {
                step: "3",
                icon: LineChart,
                title: "See insights & opportunities",
                desc: "Know your Revenue per Visitor by channel, inspect full buyer journeys, and double down on what works.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1ed] text-[#e16540]">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-gray-400">STEP {item.step}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Blocks */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1ed] text-[#e16540]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900">Revenue per Visitor & LTV</h3>
            <p className="mt-2 text-gray-600">
              Pageviews lie. See exact conversion rate, Average Order Value, New vs Renewal revenue,
              and Revenue per Visitor across every referrer, UTM campaign, country, and landing page.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1ed] text-[#e16540]">
              <GitBranch className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900">Funnels & Visitor Journeys</h3>
            <p className="mt-2 text-gray-600">
              Build multi-step conversion funnels with drop-off rates and inspect every customer&apos;s
              complete timeline from first click to checkout.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1ed] text-[#e16540]">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900">Realtime & &ldquo;Likely to Buy&rdquo;</h3>
            <p className="mt-2 text-gray-600">
              Watch live visitors browse your site in real time, scored by behavioral similarity to
              past buyers so you can trigger timely actions.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1ed] text-[#e16540]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900">Cookieless & AI Bot Tracking</h3>
            <p className="mt-2 text-gray-600">
              GDPR-aligned with zero-cookie mode, DNT respect, and 100K monthly AI bot requests
              (GPTBot, ClaudeBot, PerplexityBot) tracked automatically.
            </p>
          </div>
        </div>
      </section>

      {/* AI Agents Section (MCP & CLI) */}
      <section className="bg-gray-950 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e16540]/20 px-3 py-1 text-xs font-semibold text-[#e78468]">
                <Terminal className="h-3.5 w-3.5" /> Built for AI Agents
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Query your revenue data from Cursor, Claude Code, or Codex
              </h2>
              <p className="mt-4 text-gray-300">
                NaafaHisab ships with a first-class REST API, a Node CLI, and an MCP server exposing
                tools like <code className="text-[#e78468]">naafahisab_visitors_search</code> and{" "}
                <code className="text-[#e78468]">naafahisab_analytics_overview</code>.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs text-gray-300">
                {["Cursor", "Claude Code", "Codex", "ChatGPT", "Gemini", "Grok"].map((agent) => (
                  <span key={agent} className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-1.5">
                    {agent}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5 font-mono text-xs shadow-2xl">
              <div className="flex items-center gap-2 border-b border-gray-800 pb-3 text-gray-400">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="ml-2">claude-code — mcp:naafahisab</span>
              </div>
              <div className="mt-4 space-y-3">
                <p className="text-emerald-400">
                  &gt; Which marketing channel had the highest RPV last 30 days?
                </p>
                <p className="text-gray-400">
                  Calling <span className="text-[#e78468]">naafahisab_analytics_overview</span>(period=&quot;30d&quot;)...
                </p>
                <div className="rounded-lg bg-black/50 p-3 text-gray-200">
                  1. Newsletter: $8.42 RPV (8.5% conv)<br />
                  2. X (Twitter): $5.37 RPV (6.8% conv)<br />
                  3. Google Organic: $3.10 RPV (4.5% conv)<br />
                  4. Product Hunt: $0.70 RPV (1.8% conv)
                </div>
                <p className="text-gray-300">
                  Recommendation: Shift ad/content focus to Newsletter & X threads linking to /pricing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
          Works with every stack & payment processor
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {INTEGRATIONS.map((name) => (
            <span
              key={name}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-xs"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="border-y border-gray-100 bg-gray-50/70 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            How is it better than Google Analytics?
          </h2>
          <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3.5 font-semibold text-gray-900">Feature</th>
                  <th className="px-6 py-3.5 font-semibold text-[#e16540]">NaafaHisab</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500">Google Analytics 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  ["Native Stripe / LemonSqueezy / Polar attribution", "Yes (2 clicks)", "Complex manual setup"],
                  ["Script size", "< 5 KB", "45+ KB"],
                  ["Single-screen simplicity", "Yes", "100+ confusing reports"],
                  ["MCP Server & CLI for AI agents", "Built-in", "No"],
                  ["Cookieless GDPR mode", "1 toggle", "Requires consent banners"],
                ].map(([feat, nh, ga]) => (
                  <tr key={feat}>
                    <td className="px-6 py-3.5 font-medium text-gray-800">{feat}</td>
                    <td className="px-6 py-3.5 font-semibold text-emerald-600">{nh}</td>
                    <td className="px-6 py-3.5 text-gray-500">{ga}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <PricingSection />

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">Frequently asked questions</h2>
        <div className="mt-8 space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="rounded-2xl border border-gray-200 bg-white p-6">
              <h3 className="font-bold text-gray-900">{item.q}</h3>
              <p className="mt-2 text-sm text-gray-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-[#e16540] px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <Zap className="mx-auto h-8 w-8 text-white/90" />
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
            Stop guessing. Know what makes you money.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">
            Start your 14-day free trial in 60 seconds. No credit card required.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/signin"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#e16540] shadow-md hover:bg-gray-50"
            >
              <CheckCircle2 className="h-4 w-4" /> Add my website
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Explore live demo
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
