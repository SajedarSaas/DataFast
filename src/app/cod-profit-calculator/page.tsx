import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import CodProfitCalculatorClient from "@/components/CodProfitCalculatorClient";

export const metadata: Metadata = {
  title: "COD Profit Calculator Nepal (With Shipping, Ad CPA & RTO)",
  description:
    "Calculate your true e-commerce profit per Cash on Delivery order in Nepal after product cost, Pathao/NCM delivery fees, ad spend, and RTO returns.",
  alternates: { canonical: "/cod-profit-calculator" },
};

export default function CodProfitCalculatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "COD Profit Calculator Nepal",
    url: "https://nafahisab.sajedar.com/cod-profit-calculator",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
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
      </main>
      <Footer />
    </div>
  );
}
