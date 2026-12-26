import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import VatCalculatorClient from "@/components/VatCalculatorClient";

export const metadata: Metadata = {
  title: "13% VAT Calculator Nepal (Inclusive & Exclusive)",
  description:
    "Free 13% VAT calculator for Nepal. Instantly add or remove VAT in NPR with worked billing examples.",
  alternates: { canonical: "/vat-calculator-nepal" },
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
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "13% VAT Calculator Nepal",
      url: "https://nafahisab.sajedar.com/vat-calculator-nepal",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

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
      </main>
      <Footer />
    </div>
  );
}
