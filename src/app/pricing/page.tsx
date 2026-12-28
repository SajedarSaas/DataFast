import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";

export const metadata: Metadata = {
  title: "Pricing — Simple, Revenue-Aligned Plans",
  description:
    "Start with a 14-day free trial, no credit card required. Starter from $9/mo and Growth from $19/mo with 100K AI bot requests, revenue attribution, REST API, CLI, and MCP server included.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/pricing",
    siteName: "NaafaHisab",
    title: "Pricing — Simple, Revenue-Aligned Plans | NaafaHisab",
    description:
      "Starter from $9/mo and Growth from $19/mo. 14-day free trial with no card required and 2 months free on yearly billing.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Pricing — Simple, Revenue-Aligned Plans | NaafaHisab",
    description:
      "Starter from $9/mo and Growth from $19/mo. 14-day free trial, no credit card required.",
  },
};

export default function PricingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: "NaafaHisab Revenue-First Web Analytics",
        description:
          "Revenue-first web analytics platform connecting marketing traffic directly to Stripe, LemonSqueezy, Polar, and Shopify payments.",
        url: "https://nafahisab.sajedar.com/pricing",
        brand: {
          "@type": "Brand",
          name: "NaafaHisab",
        },
        offers: [
          {
            "@type": "Offer",
            name: "Starter",
            price: "9",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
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
            availability: "https://schema.org/InStock",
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
            name: "Pricing",
            item: "https://nafahisab.sajedar.com/pricing",
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="pt-8 pb-16">
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
