import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Affiliate Program — Earn 50% Recurring Commission",
  description:
    "Refer founders, indie hackers, and SaaS teams to NaafaHisab and earn 50% recurring commission on every payment for their first 12 months.",
  alternates: {
    canonical: "/affiliates",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/affiliates",
    siteName: "NaafaHisab",
    title: "Affiliate Program — Earn 50% Recurring Commission | NaafaHisab",
    description:
      "Earn 50% recurring commission for 12 months by referring founders and SaaS teams to NaafaHisab.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Affiliate Program — Earn 50% Recurring Commission | NaafaHisab",
    description:
      "Refer founders and SaaS teams to NaafaHisab and earn 50% commission for 12 months.",
  },
};

export default function AffiliatesPage() {
  const breadcrumb = {
    "@context": "https://schema.org",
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
        name: "Affiliates",
        item: "https://nafahisab.sajedar.com/affiliates",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <span className="rounded-full bg-[#fdf1ed] px-3 py-1 text-xs font-semibold text-[#e16540]">
          Affiliate Program
        </span>
        <h1 className="mt-4 text-4xl font-extrabold">Earn 50% commission for 12 months</h1>
        <p className="mt-4 text-gray-600">
          Refer founders and SaaS teams to NaafaHisab and earn 50% recurring commission on every payment for their first year.
        </p>
        <Link
          href="/signin"
          className="mt-8 inline-block rounded-xl bg-[#e16540] px-6 py-3 text-sm font-semibold text-white hover:bg-[#d25530]"
        >
          Join Affiliate Program
        </Link>
      </main>
      <Footer />
    </div>
  );
}
