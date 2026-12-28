import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Documentation & API Reference",
  description:
    "Install the <5KB NaafaHisab tracking script in 60 seconds, track custom goals, attribute Stripe/LemonSqueezy/Polar/Shopify revenue, and query analytics via REST API, CLI, or MCP server.",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NaafaHisab — Revenue-First Web Analytics" }],
    type: "article",
    url: "https://nafahisab.sajedar.com/docs",
    siteName: "NaafaHisab",
    title: "Documentation & API Reference | NaafaHisab",
    description:
      "Quickstart guide for the NaafaHisab tracker script, custom goals, payment attribution, REST API, CLI, and MCP server.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Documentation & API Reference | NaafaHisab",
    description:
      "Install NaafaHisab in 60 seconds and automate analytics via REST API, CLI, or MCP.",
  },
};

export default function DocsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: "NaafaHisab Docs & API Reference",
        description:
          "Install the tracking script in 60 seconds, attribute revenue, and automate insights via REST API, CLI, or MCP.",
        url: "https://nafahisab.sajedar.com/docs",
        author: {
          "@type": "Organization",
          name: "NaafaHisab",
          url: "https://nafahisab.sajedar.com",
        },
        publisher: {
          "@type": "Organization",
          name: "NaafaHisab",
          url: "https://nafahisab.sajedar.com",
        },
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
            name: "Docs & API",
            item: "https://nafahisab.sajedar.com/docs",
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <span className="rounded-full bg-[#fdf1ed] px-3 py-1 text-xs font-semibold text-[#e16540]">
          Documentation
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">NaafaHisab Docs & API Reference</h1>
        <p className="mt-3 text-gray-600">
          Install the tracking script in 60 seconds, attribute revenue, and automate insights via REST API, CLI, or MCP.
        </p>

        <div className="mt-10 space-y-12">
          <section id="install">
            <h2 className="text-2xl font-bold">1. Install Tracking Script</h2>
            <p className="mt-2 text-sm text-gray-600">
              Add this lightweight (&lt;5 KB) async script to your <code>&lt;head&gt;</code>. For cookieless GDPR mode, add{" "}
              <code>data-cookieless=&quot;true&quot;</code>. AI bot requests are tracked automatically — see the{" "}
              <Link href="/crawlers" className="font-medium text-[#e16540] underline underline-offset-2 hover:text-[#d25530]">
                AI Crawler Directory
              </Link>{" "}
              for supported user agents.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
{`<script
  defer
  data-website-id="ws_demo"
  src="https://nafahisab.sajedar.com/tracker.js">
</script>`}
            </pre>
          </section>

          <section id="goals">
            <h2 className="text-2xl font-bold">2. Custom Goals & User Identification</h2>
            <p className="mt-2 text-sm text-gray-600">
              Track signups, lead magnets, or checkout starts with <code>window.naafahisab()</code> (or{" "}
              <code>window.datafast()</code> alias):
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
{`// Track a custom goal
window.naafahisab("signup", { plan: "growth" });

// Identify a visitor
window.naafahisab.identify("user_123", {
  name: "Aarav Sharma",
  email: "aarav@example.com"
});`}
            </pre>
          </section>

          <section id="revenue">
            <h2 className="text-2xl font-bold">3. Revenue Attribution</h2>
            <p className="mt-2 text-sm text-gray-600">
              Pass the visitor ID from the <code>nh_vid</code> cookie into your Stripe/LemonSqueezy/Polar checkout metadata as{" "}
              <code>naafahisab_visitor_id</code>, and point your webhook to <code>/api/webhooks/stripe</code>.
            </p>
          </section>

          <section id="api">
            <h2 className="text-2xl font-bold">4. REST API</h2>
            <p className="mt-2 text-sm text-gray-600">
              Authenticate with a Bearer API key (demo key: <code>nh_live_demo_key_2026</code>) or inspect the{" "}
              <Link href="/api/openapi.json" className="font-medium text-[#e16540] underline underline-offset-2 hover:text-[#d25530]">
                OpenAPI 3.1 spec
              </Link>
              :
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
{`curl -H "Authorization: Bearer nh_live_demo_key_2026" \\
  "https://nafahisab.sajedar.com/api/v1/analytics?websiteId=ws_demo&period=30d"`}
            </pre>
          </section>

          <section id="mcp">
            <h2 className="text-2xl font-bold">5. CLI & MCP Server</h2>
            <p className="mt-2 text-sm text-gray-600">
              Run the included CLI or MCP server from <code>packages/cli</code> and <code>packages/mcp-server</code>:
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
{`# CLI
node packages/cli/bin/naafahisab.mjs overview --website ws_demo --period 30d

# MCP Server (stdio)
NAAFAHISAB_API_KEY=nh_live_demo_key_2026 node packages/mcp-server/index.mjs`}
            </pre>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
