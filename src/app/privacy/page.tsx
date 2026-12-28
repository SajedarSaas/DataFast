import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NaafaHisab handles analytics data with GDPR compliance, cookieless ephemeral visitor IDs, no device fingerprinting, and zero raw IP storage.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/privacy",
    siteName: "NaafaHisab",
    title: "Privacy Policy | NaafaHisab",
    description:
      "GDPR-aligned privacy policy for NaafaHisab revenue-first web analytics.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Privacy Policy | NaafaHisab",
    description:
      "Learn how NaafaHisab protects visitor privacy without selling data or storing raw IP addresses.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          NaafaHisab is designed with GDPR compliance at its core. We do not sell personal data,
          do not fingerprint devices, and never store raw IP addresses. When Cookieless mode is
          enabled, visitor identifiers rotate every 24 hours without setting any browser cookies.
        </p>
      </main>
      <Footer />
    </div>
  );
}
