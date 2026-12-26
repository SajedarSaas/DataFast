import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nafahisab.sajedar.com"),
  title: {
    default: "NaafaHisab — Revenue-First Web Analytics for Founders",
    template: "%s | NaafaHisab",
  },
  description:
    "Discover which marketing channels bring paying customers. Attribute revenue from Stripe, LemonSqueezy, Polar, and Shopify directly to traffic sources.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://nafahisab.sajedar.com",
    siteName: "NaafaHisab",
    title: "NaafaHisab — Revenue-First Web Analytics",
    description:
      "From first click to customer. Attribute revenue to traffic sources and grow your business.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NaafaHisab — Revenue-First Web Analytics",
    description: "Answer which marketing channels bring paying customers.",
  },
};

export const viewport: Viewport = {
  themeColor: "#E78468",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#E78468]/20 selection:text-[#e16540]">
        {children}
      </body>
    </html>
  );
}
