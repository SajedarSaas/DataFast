import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import CodProfitCalculatorClient from "@/components/CodProfitCalculatorClient";

export const metadata: Metadata = {
  title: "COD Profit Calculator Nepal (With Shipping, Ad CPA & RTO)",
  description:
    "Calculate your true e-commerce profit per Cash on Delivery order in Nepal after product cost, Pathao/NCM delivery fees, ad spend, and RTO returns.",
  alternates: { canonical: "/cod-profit-calculator" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/cod-profit-calculator",
    siteName: "NaafaHisab",
    title: "COD Profit Calculator Nepal (With Shipping, Ad CPA & RTO) | NaafaHisab",
    description:
      "Free calculator for Nepali e-commerce sellers to estimate net profit per COD order after COGS, courier fees, ad CPA, and RTO return rates.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "COD Profit Calculator Nepal (With Shipping, Ad CPA & RTO) | NaafaHisab",
    description:
      "Calculate your real COD profit per order in NPR after shipping, ad spend, and RTO returns.",
  },
};

const FAQS = [
  {
    q: "How does RTO affect COD profit in Nepal?",
    a: "Return-to-Origin (RTO) orders earn zero revenue while still costing you outbound delivery fees and wasted ad spend. Even a 15–20% RTO rate can cut net margin per order dramatically.",
  },
  {
    q: "What delivery fee should I enter for Pathao or NCM?",
    a: "Enter your average courier rate per parcel in NPR (typically Rs. 100–150 inside Kathmandu Valley and Rs. 150–250 outside Valley depending on weight and courier partner).",
  },
  {
    q: "Should I include packaging and COD handling fees?",
    a: "Yes. Add flyer bags, labels, and any courier COD collection surcharge to your product cost or delivery fee field so your net profit per order stays realistic.",
  },
];

export default function CodProfitCalculatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "COD Profit Calculator Nepal",
        url: "https://nafahisab.sajedar.com/cod-profit-calculator",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NPR",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://nafahisab.sajedar.com/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "COD Profit Calculator Nepal",
            item: "https://nafahisab.sajedar.com/cod-profit-calculator",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          COD Profit Calculator for Nepali E-Commerce
        </h1>
        <p className="mt-3 text-base text-gray-600">
          Factor in delivery fees, ad cost per order, and Return-to-Origin (RTO) losses to see your
          real profit in Rs.
        </p>

        <CodProfitCalculatorClient />

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-gray-700">
          <h2 className="text-xl font-bold text-gray-900">Worked Example: Rs. 1,800 Hoodie</h2>
          <p>
            Suppose you sell a hoodie for <strong>Rs. 1,800</strong> with a cost of{" "}
            <strong>Rs. 750</strong>, delivery fee of <strong>Rs. 150</strong>, ad CPA of{" "}
            <strong>Rs. 220</strong>, and <strong>15% RTO</strong>. You earn{" "}
            <code>0.85 × (1800 − 750 − 150) = Rs. 765</code> on delivered orders, lose{" "}
            <code>0.15 × 150 = Rs. 22.5</code> on returned shipping, and spend{" "}
            <strong>Rs. 220</strong> on ads — leaving roughly <strong>Rs. 523 net profit</strong>{" "}
            per order before packaging and fixed overhead.
          </p>
        </section>

        <section className="mt-10 space-y-3">
          <h2 className="text-xl font-bold text-gray-900">FAQ</h2>
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-gray-900">{f.q}</h3>
              <p className="mt-1 text-sm text-gray-600">{f.a}</p>
            </div>
          ))}
        </section>

        <section className="mt-10 rounded-2xl border border-[#e78468]/30 bg-[#fdf1ed]/60 p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Track your real ad CPA &amp; revenue automatically
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Stop estimating margins in spreadsheets.{" "}
            <Link href="/" className="font-semibold text-[#e16540] underline underline-offset-2 hover:text-[#d25530]">
              NaafaHisab
            </Link>{" "}
            connects every payment back to the exact ad, campaign, or social channel that drove it. Also need to calculate Nepal&apos;s 13% tax? Try our{" "}
            <Link
              href="/vat-calculator-nepal"
              className="font-semibold text-[#e16540] underline underline-offset-2 hover:text-[#d25530]"
            >
              13% VAT Calculator Nepal
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-xl bg-[#e16540] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d25530]"
            >
              See NaafaHisab pricing
            </Link>
            <Link
              href="/vat-calculator-nepal"
              className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            >
              Open 13% VAT Calculator
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
