import type { Metadata } from "next";
import { queryOne } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Revenue Widget",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RecentSalesWidgetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureSeeded();
  const { id } = await params;

  const website = await queryOne<{ name: string; widget_text: string; widget_color: string }>(
    "SELECT name, widget_text, widget_color FROM websites WHERE id = ?",
    [id]
  );

  const recent = await queryOne<{
    amount: number;
    currency: string;
    processor: string;
    attributed_source: string;
    timestamp: string;
  }>("SELECT amount, currency, processor, attributed_source, timestamp FROM payments WHERE website_id = ? ORDER BY timestamp DESC LIMIT 1", [
    id,
  ]);

  const color = website?.widget_color || "#e16540";
  const badgeText = website?.widget_text || "Powered by NaafaHisab";

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent p-4">
      <div className="inline-flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-md">
        <span
          style={{ backgroundColor: color }}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
        >
          <BarChart3 className="h-4 w-4" />
        </span>
        <div>
          <div className="text-sm font-bold text-gray-900">
            {recent
              ? `Recent sale: $${recent.amount} via ${recent.attributed_source}`
              : `${website?.name || "Site"} — Live Revenue`}
          </div>
          <div className="text-[11px] font-medium" style={{ color }}>
            {badgeText}
          </div>
        </div>
      </div>
    </div>
  );
}
