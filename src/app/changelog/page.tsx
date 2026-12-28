import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Changelog — Latest Product Updates",
  description:
    "Track new features and improvements in NaafaHisab, including MCP server & CLI for AI agents, cookieless tracking, AI bot request detection, and pinned reporting periods.",
  alternates: {
    canonical: "/changelog",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/changelog",
    siteName: "NaafaHisab",
    title: "Changelog — Latest Product Updates | NaafaHisab",
    description:
      "Latest product updates and improvements to NaafaHisab revenue-first web analytics.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Changelog — Latest Product Updates | NaafaHisab",
    description:
      "Latest product updates and improvements to NaafaHisab.",
  },
};

const RELEASES = [
  {
    date: "Sep 15, 2026",
    title: "Pin your favourite periods",
    badge: "New",
    desc: "Pin your most-used date ranges (24h, 7d, 30d, 12m) per website so switching between views takes one click.",
  },
  {
    date: "Aug 28, 2026",
    title: "MCP Server & CLI for AI Agents",
    badge: "Platform",
    desc: "Query visitor journeys, country revenue breakdowns, and funnels directly from Claude Code, Cursor, and Codex.",
  },
  {
    date: "Jul 19, 2026",
    title: "Cookieless Mode + AI Bot Request Tracking",
    badge: "Privacy",
    desc: "24-hour rotating ephemeral visitor IDs with zero cookies, plus automatic detection of GPTBot, ClaudeBot, and PerplexityBot.",
  },
];

export default function ChangelogPage() {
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
        name: "Changelog",
        item: "https://nafahisab.sajedar.com/changelog",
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
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-4xl font-extrabold tracking-tight">Changelog</h1>
        <p className="mt-2 text-gray-600">Latest product updates and improvements to NaafaHisab.</p>
        <div className="mt-10 space-y-8 border-l-2 border-gray-200 pl-6">
          {RELEASES.map((rel) => (
            <article key={rel.title} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-[#e16540]" />
              <div className="flex items-center gap-3">
                <time className="text-xs font-medium text-gray-500">{rel.date}</time>
                <span className="rounded-full bg-[#fdf1ed] px-2.5 py-0.5 text-xs font-semibold text-[#e16540]">
                  {rel.badge}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold">{rel.title}</h2>
              <p className="mt-1.5 text-sm text-gray-600">{rel.desc}</p>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
