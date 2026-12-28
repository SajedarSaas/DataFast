import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing use of the NaafaHisab web analytics platform, 14-day free trial, subscriptions, and cancellation.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/terms",
    siteName: "NaafaHisab",
    title: "Terms of Service | NaafaHisab",
    description:
      "Terms of Service for NaafaHisab revenue-first web analytics subscriptions and usage.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Terms of Service | NaafaHisab",
    description:
      "Terms of Service for NaafaHisab web analytics.",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Terms of Service</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          By using NaafaHisab, you agree to use the analytics service for lawful websites you own
          or manage. Paid subscriptions include a 14-day free trial and may be canceled anytime.
        </p>
      </main>
      <Footer />
    </div>
  );
}
