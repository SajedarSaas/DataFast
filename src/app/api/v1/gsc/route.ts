import { NextRequest, NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { getOverviewMetrics } from "@/lib/analytics";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  const overview = await getOverviewMetrics({ websiteId, period: "30d" });
  const rpv = overview.current.revenue_per_visitor || 3.2;

  const keywords = [
    { keyword: "stripe revenue analytics", clicks: 184, impressions: 2410, ctr: 7.6, position: 2.1 },
    { keyword: "google analytics alternative for saas", clicks: 142, impressions: 3120, ctr: 4.5, position: 3.4 },
    { keyword: "track stripe payments to traffic source", clicks: 98, impressions: 1180, ctr: 8.3, position: 1.8 },
    { keyword: "cookieless web analytics", clicks: 76, impressions: 1950, ctr: 3.9, position: 4.7 },
    { keyword: "mcp server web analytics", clicks: 54, impressions: 640, ctr: 8.4, position: 1.5 },
  ].map((k) => ({
    ...k,
    estimated_revenue: Number((k.clicks * rpv).toFixed(2)),
  }));

  return NextResponse.json({ websiteId, keywords });
}
