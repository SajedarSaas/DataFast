import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function AffiliatesPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <span className="rounded-full bg-[#fdf1ed] px-3 py-1 text-xs font-semibold text-[#e16540]">
          Affiliate Program
        </span>
        <h1 className="mt-4 text-4xl font-extrabold">Earn 50% commission for 12 months</h1>
        <p className="mt-4 text-gray-600">
          Refer founders and SaaS teams to NaafaHisab and earn 50% recurring commission on every payment for their first year.
        </p>
        <Link
          href="/signin"
          className="mt-8 inline-block rounded-xl bg-[#e16540] px-6 py-3 text-sm font-semibold text-white hover:bg-[#d25530]"
        >
          Join Affiliate Program
        </Link>
      </main>
      <Footer />
    </div>
  );
}
