import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          NaafaHisab is designed with GDPR compliance at its core. We do not sell personal data,
          do not fingerprint devices, and never store raw IP addresses. When Cookieless mode is
          enabled, visitor identifiers rotate every 24 hours without setting any browser cookies.
        </p>
      </main>
      <Footer />
    </div>
  );
}
