"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BarChart3, Mail, Sparkles, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const googleDevMode = searchParams.get("google_dev") === "1";

  const [email, setEmail] = useState("");
  const [googleEmail, setGoogleEmail] = useState("founder@gmail.com");
  const [googleName, setGoogleName] = useState("Aarav Sharma");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [devVerifyUrl, setDevVerifyUrl] = useState<string | null>(null);

  async function handleDemoSignIn() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo", email: "founder@naafahisab.com" }),
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setMessage("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDevGoogleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "google", email: googleEmail, name: googleName }),
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setDevVerifyUrl(null);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.sent) {
          setMessage(`Magic link sent to ${email}! Check your inbox.`);
        } else if (data.dev_verify_url) {
          setMessage("Magic link generated (local dev mode):");
          setDevVerifyUrl(data.dev_verify_url);
        }
      } else {
        setMessage(data.error || "Failed to send magic link.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <Link href="/" className="mb-8 flex items-center gap-2.5 font-bold text-gray-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e16540] text-white shadow-sm">
          <BarChart3 className="h-5 w-5" />
        </span>
        <span className="text-xl tracking-tight">NaafaHisab</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Sign in to NaafaHisab</h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Start your 14-day free trial or jump straight into the seeded founder workspace.
        </p>

        {errorParam && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Sign-in error: {errorParam.replace(/_/g, " ")}</span>
          </div>
        )}

        {googleDevMode && (
          <form
            onSubmit={handleDevGoogleSignIn}
            className="mt-5 space-y-3 rounded-xl border border-[#e78468]/40 bg-[#fdf1ed]/50 p-4"
          >
            <div className="text-xs font-bold text-[#e16540]">
              Google OAuth (Local Dev Account Picker)
            </div>
            <p className="text-[11px] text-gray-600">
              <code>GOOGLE_CLIENT_ID</code> is not set in <code>.env.local</code>, so choose a local Google
              account below to sign in immediately:
            </p>
            <input
              type="text"
              required
              value={googleName}
              onChange={(e) => setGoogleName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#e16540]"
            />
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#e16540]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#e16540] py-2 text-xs font-semibold text-white hover:bg-[#d25530]"
            >
              Continue as {googleEmail}
            </button>
          </form>
        )}

        <button
          onClick={handleDemoSignIn}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#e16540] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d25530] disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          1-Click Demo Founder Sign In
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs font-medium text-gray-400">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <a
          href="/api/auth/google"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Continue with Google
        </a>

        <form onSubmit={handleMagicLink} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700">Email magic link</label>
            <div className="mt-1 flex items-center rounded-xl border border-gray-300 px-3 py-2 focus-within:border-[#e16540]">
              <Mail className="mr-2 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full text-sm outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Send Magic Link <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
            {devVerifyUrl && (
              <a
                href={devVerifyUrl}
                className="mt-2 block truncate font-mono text-[11px] text-[#e16540] underline"
              >
                Click here to verify &amp; sign in →
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <SignInContent />
    </Suspense>
  );
}
