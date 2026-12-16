import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function DpaPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold">Data Processing Agreement (GDPR DPA)</h1>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          NaafaHisab acts as a Data Processor on behalf of Customer (Data Controller) for all web
          analytics and revenue attribution events collected under Article 28 of the GDPR.
        </p>
      </main>
      <Footer />
    </div>
  );
}
