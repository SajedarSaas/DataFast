import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Terms of Service</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          By using NaafaHisab, you agree to use the analytics service for lawful websites you own
          or manage. Paid subscriptions include a 14-day free trial and may be canceled anytime.
        </p>
      </main>
      <Footer />
    </div>
  );
}
