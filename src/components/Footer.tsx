import Link from "next/link";
import { BarChart3 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-gray-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e16540] text-white">
                <BarChart3 className="h-4 w-4" />
              </span>
              <span>NaafaHisab</span>
            </Link>
            <p className="mt-3 text-sm text-gray-500">
              Revenue-first web analytics for founders, indie hackers, and AI agents.
            </p>
            <p className="mt-4 text-xs text-gray-400">
              © {new Date().getFullYear()} NaafaHisab. All rights reserved. ·{" "}
              <a href="https://sajedar.com" target="_blank" rel="noopener" className="hover:text-gray-700 underline-offset-4 hover:underline">
                Part of Sajedar.com
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">Product</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li><Link href="/demo" className="hover:text-gray-900">Live Demo</Link></li>
              <li><Link href="/pricing" className="hover:text-gray-900">Pricing</Link></li>
              <li><Link href="/changelog" className="hover:text-gray-900">Changelog</Link></li>
              <li><Link href="/affiliates" className="hover:text-gray-900">Affiliates (50%)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">Developers</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li><Link href="/docs" className="hover:text-gray-900">Documentation</Link></li>
              <li><Link href="/docs#api" className="hover:text-gray-900">REST API</Link></li>
              <li><Link href="/docs#mcp" className="hover:text-gray-900">MCP & CLI</Link></li>
              <li><Link href="/crawlers" className="hover:text-gray-900">AI Crawlers</Link></li>
              <li><Link href="/llms.txt" className="hover:text-gray-900">llms.txt</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">Free Tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li><Link href="/cod-profit-calculator" className="hover:text-gray-900">COD Profit Calculator</Link></li>
              <li><Link href="/vat-calculator-nepal" className="hover:text-gray-900">VAT Calculator Nepal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">Legal & Content</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li><Link href="/blog" className="hover:text-gray-900">Blog</Link></li>
              <li><Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-gray-900">Terms of Service</Link></li>
              <li><Link href="/dpa" className="hover:text-gray-900">GDPR DPA</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
