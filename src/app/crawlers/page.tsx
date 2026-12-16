import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const CRAWLERS = [
  { name: "GPTBot", owner: "OpenAI", purpose: "Model training & ChatGPT Search indexing" },
  { name: "ChatGPT-User", owner: "OpenAI", purpose: "Live browsing for ChatGPT user prompts" },
  { name: "ClaudeBot", owner: "Anthropic", purpose: "Claude web knowledge & retrieval" },
  { name: "PerplexityBot", owner: "Perplexity AI", purpose: "Real-time citation & answer engine" },
  { name: "Google-Extended", owner: "Google", purpose: "Gemini grounding & AI Overviews" },
];

export default function CrawlersPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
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
