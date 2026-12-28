import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import VatCalculatorClient from "@/components/VatCalculatorClient";

export const metadata: Metadata = {
  title: "13% VAT Calculator Nepal (Inclusive & Exclusive)",
  description:
    "Free 13% VAT calculator for Nepal. Instantly add or remove VAT in NPR with worked billing examples.",
  alternates: { canonical: "/vat-calculator-nepal" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/vat-calculator-nepal",
    siteName: "NaafaHisab",
    title: "13% VAT Calculator Nepal (Inclusive & Exclusive) | NaafaHisab",
    description:
      "Instantly add or extract 13% Nepal VAT from any NPR invoice with worked billing examples.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "13% VAT Calculator Nepal (Inclusive & Exclusive) | NaafaHisab",
    description:
      "Free 13% VAT calculator for Nepal. Add or remove VAT in NPR instantly.",
  },
};

const FAQS = [
  {
    q: "What is the standard VAT rate in Nepal?",
    a: "The standard Value Added Tax (VAT) rate in Nepal is 13% on most taxable goods and services.",
  },
  {
    q: "How do I extract 13% VAT from a VAT-inclusive bill?",
    a: "Divide the total bill by 1.13 to get the base (net) amount, then subtract the net amount from the total to get the 13% VAT amount.",
  },
];

export default function VatCalculatorNepalPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "13% VAT Calculator Nepal",
        url: "https://nafahisab.sajedar.com/vat-calculator-nepal",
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
            name: "13% VAT Calculator Nepal",
            item: "https://nafahisab.sajedar.com/vat-calculator-nepal",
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
          13% VAT Calculator Nepal
        </h1>
        <p className="mt-3 text-base text-gray-600">
          Calculate VAT-inclusive and VAT-exclusive bills in NPR instantly — no signup required.
        </p>

        <VatCalculatorClient />

        <section className="mt-10 space-y-4 text-sm leading-relaxed text-gray-700">
          <h2 className="text-xl font-bold text-gray-900">Worked Example (NPR)</h2>
          <p>
            If your product sells for <strong>Rs. 1,000 (VAT exclusive)</strong>, adding 13% VAT
            adds <strong>Rs. 130</strong> for a total invoice of <strong>Rs. 1,130</strong>. If the
            final bill is already <strong>Rs. 1,130 (VAT inclusive)</strong>, divide by{" "}
            <code>1.13</code> to find the taxable base of <strong>Rs. 1,000</strong> and VAT of{" "}
            <strong>Rs. 130</strong>.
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
            Selling online in Nepal? Estimate your net order margins after shipping, ad spend, and RTO using our{" "}
            <Link
              href="/cod-profit-calculator"
              className="font-semibold text-[#e16540] underline underline-offset-2 hover:text-[#d25530]"
            >
              COD Profit Calculator Nepal
            </Link>{" "}
            — or attribute every sale back to its exact marketing channel automatically with{" "}
            <Link href="/" className="font-semibold text-[#e16540] underline underline-offset-2 hover:text-[#d25530]">
              NaafaHisab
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
              href="/cod-profit-calculator"
              className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            >
              Open COD Profit Calculator
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
