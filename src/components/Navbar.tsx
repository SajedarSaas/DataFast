"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, BarChart3, ArrowRight } from "lucide-react";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e16540] text-white shadow-sm">
            <BarChart3 className="h-4 w-4" />
          </span>
          <span className="text-lg tracking-tight">NaafaHisab</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-gray-600 md:flex">
          <Link href="/demo" className="transition hover:text-gray-900">
            Live Demo
          </Link>
          <Link href="/pricing" className="transition hover:text-gray-900">
            Pricing
          </Link>
          <Link href="/docs" className="transition hover:text-gray-900">
            Docs & API
          </Link>
          <Link href="/changelog" className="transition hover:text-gray-900">
            Changelog
          </Link>
          <Link href="/blog" className="transition hover:text-gray-900">
            Blog
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/dashboard"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Log in
          </Link>
          <Link
            href="/signin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#e16540] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d25530]"
          >
            Add my website
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-gray-700">
            <Link href="/demo" onClick={() => setOpen(false)} className="py-1">
              Live Demo
            </Link>
            <Link href="/pricing" onClick={() => setOpen(false)} className="py-1">
              Pricing
            </Link>
            <Link href="/docs" onClick={() => setOpen(false)} className="py-1">
              Docs & API
            </Link>
            <Link href="/changelog" onClick={() => setOpen(false)} className="py-1">
              Changelog
            </Link>
            <Link href="/blog" onClick={() => setOpen(false)} className="py-1">
              Blog
            </Link>
            <hr className="border-gray-100" />
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-1">
              Log in to Dashboard
            </Link>
            <Link
              href="/signin"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[#e16540] px-4 py-2.5 text-center font-semibold text-white"
            >
              Add my website
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
