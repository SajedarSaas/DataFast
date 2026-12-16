import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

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
  return (
    <div className="min-h-screen bg-white text-gray-900">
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
