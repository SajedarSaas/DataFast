import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Live Interactive Analytics Demo",
  description:
    "Explore a live NaafaHisab revenue analytics dashboard. Inspect Revenue per Visitor by channel, conversion funnels, realtime visitors, and buyer journeys with no signup required.",
  alternates: {
    canonical: "/demo",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/demo",
    siteName: "NaafaHisab",
    title: "Live Interactive Analytics Demo | NaafaHisab",
    description:
      "Test-drive revenue-first web analytics: channels, RPV, funnels, visitor journeys, and realtime activity.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Live Interactive Analytics Demo | NaafaHisab",
    description:
      "Explore revenue attribution, funnels, and realtime visitors inside the live NaafaHisab demo.",
  },
};

export default function DemoPage() {
  return <AnalyticsDashboard mode="demo" />;
}
