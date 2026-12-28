import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Blog — Revenue Attribution & SaaS Growth Playbooks",
  description:
    "Practical guides on revenue-first web analytics, Stripe attribution, Revenue per Visitor (RPV), cookieless tracking, and connecting analytics to AI agents via MCP.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "website",
    url: "https://nafahisab.sajedar.com/blog",
    siteName: "NaafaHisab",
    title: "Blog — Revenue Attribution & SaaS Growth Playbooks | NaafaHisab",
    description:
      "Playbooks on revenue-first analytics, attribution, and indie SaaS growth from NaafaHisab.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Blog — Revenue Attribution & SaaS Growth Playbooks | NaafaHisab",
    description:
      "Playbooks on revenue-first analytics, attribution, and indie SaaS growth.",
  },
};

const POSTS = [
  {
    title: "Why Revenue per Visitor Beats Pageviews Every Time",
    date: "Dec 2026",
    excerpt: "Traffic spikes feel good, but RPV tells you which channel actually pays your server bills.",
  },
  {
    title: "How to Attribute Stripe Subscriptions Back to Your First Tweet",
    date: "Nov 2026",
    excerpt: "A practical guide to passing visitor IDs into Stripe Checkout metadata without breaking GDPR.",
  },
  {
    title: "Letting Claude Code Inspect Your Conversion Funnels via MCP",
    date: "Oct 2026",
    excerpt: "Connect your analytics to your coding agent so it can spot drop-offs and ship fixes.",
  },
];

export default function BlogPage() {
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
        name: "Blog",
        item: "https://nafahisab.sajedar.com/blog",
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
        <h1 className="text-4xl font-extrabold tracking-tight">NaafaHisab Blog</h1>
        <p className="mt-2 text-gray-600">Playbooks on revenue-first analytics, attribution, and indie SaaS growth.</p>
        <div className="mt-10 grid gap-6">
          {POSTS.map((p) => (
            <article key={p.title} className="rounded-2xl border border-gray-200 p-6 shadow-xs">
              <span className="text-xs font-medium text-[#e16540]">{p.date}</span>
              <h2 className="mt-1 text-xl font-bold">{p.title}</h2>
              <p className="mt-2 text-sm text-gray-600">{p.excerpt}</p>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
