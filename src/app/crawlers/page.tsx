import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "AI Crawler Directory — Bots Tracked Automatically",
  description:
    "Every NaafaHisab plan includes 100K monthly AI bot request detections. See the full list of tracked AI crawlers including GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, and Google-Extended.",
  alternates: {
    canonical: "/crawlers",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/crawlers",
    siteName: "NaafaHisab",
    title: "AI Crawler Directory — Bots Tracked Automatically | NaafaHisab",
    description:
      "Track GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, and Google-Extended requests automatically with 100K monthly detections included.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "AI Crawler Directory — Bots Tracked Automatically | NaafaHisab",
    description:
      "See which AI crawlers NaafaHisab detects automatically with 100K monthly requests included.",
  },
};

const CRAWLERS = [
  { name: "GPTBot", owner: "OpenAI", purpose: "Model training & ChatGPT Search indexing" },
  { name: "ChatGPT-User", owner: "OpenAI", purpose: "Live browsing for ChatGPT user prompts" },
  { name: "ClaudeBot", owner: "Anthropic", purpose: "Claude web knowledge & retrieval" },
  { name: "PerplexityBot", owner: "Perplexity AI", purpose: "Real-time citation & answer engine" },
  { name: "Google-Extended", owner: "Google", purpose: "Gemini grounding & AI Overviews" },
];

export default function CrawlersPage() {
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
        name: "AI Crawlers",
        item: "https://nafahisab.sajedar.com/crawlers",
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
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h1 className="text-4xl font-extrabold">AI Crawler Directory</h1>
        <p className="mt-2 text-gray-600">
          Every NaafaHisab plan includes 100K monthly AI bot request detections. Here are the crawlers we track automatically.
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 font-semibold">Bot User-Agent</th>
                <th className="px-5 py-3 font-semibold">Operator</th>
                <th className="px-5 py-3 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {CRAWLERS.map((c) => (
                <tr key={c.name}>
                  <td className="px-5 py-3 font-mono font-semibold text-[#e16540]">{c.name}</td>
                  <td className="px-5 py-3">{c.owner}</td>
                  <td className="px-5 py-3 text-gray-600">{c.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </div>
  );
}
