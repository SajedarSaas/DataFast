import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Data Processing Agreement (GDPR DPA)",
  description:
    "NaafaHisab GDPR Article 28 Data Processing Agreement detailing roles as Data Processor for web analytics and revenue attribution events.",
  alternates: {
    canonical: "/dpa",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/dpa",
    siteName: "NaafaHisab",
    title: "Data Processing Agreement (GDPR DPA) | NaafaHisab",
    description:
      "Article 28 GDPR Data Processing Agreement for NaafaHisab customers.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Data Processing Agreement (GDPR DPA) | NaafaHisab",
    description:
      "GDPR Article 28 Data Processing Agreement for NaafaHisab web analytics.",
  },
};

export default function DpaPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Data Processing Agreement (GDPR DPA)</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          NaafaHisab acts as a Data Processor on behalf of Customer (Data Controller) for all web
          analytics and revenue attribution events collected under Article 28 of the GDPR.
        </p>
      </main>
      <Footer />
    </div>
  );
}
