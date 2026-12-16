import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getOverviewMetrics,
  getTimeSeries,
  getBreakdown,
  getOpportunityInsights,
  getRealtimeData,
  getFunnelsWithStats,
  getGoalsWithStats,
  type BreakdownDimension,
} from "@/lib/analytics";

export async function GET(req: NextRequest) {
  const clientIp = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`analytics:${clientIp}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  ensureSeeded();
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId") || "ws_demo";
  const shareId = url.searchParams.get("shareId");
  const period = url.searchParams.get("period") || "30d";
  const source = url.searchParams.get("source") || undefined;
  const country = url.searchParams.get("country") || undefined;
  const device = url.searchParams.get("device") || undefined;
  const page = url.searchParams.get("page") || undefined;
  const campaign = url.searchParams.get("campaign") || undefined;

  const db = getDb();
  const user = await getSessionUser(req);

  let targetWebsiteId = websiteId;

  if (shareId) {
    const shared = db.prepare("SELECT id FROM websites WHERE share_id = ?").get(shareId) as
      | { id: string }
      | undefined;
    if (!shared) {
      return NextResponse.json({ error: "Share link not found" }, { status: 404 });
    }
    targetWebsiteId = shared.id;
  } else if (websiteId !== "ws_demo") {
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const owned = db
      .prepare("SELECT id FROM websites WHERE id = ? AND user_id = ?")
      .get(websiteId, user.id);
    if (!owned) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }
  }

  const filter = { websiteId: targetWebsiteId, period, source, country, device, page, campaign };

  const dimensionParam = url.searchParams.get("dimension") as BreakdownDimension | null;
  if (dimensionParam) {
    return NextResponse.json({
      dimension: dimensionParam,
      rows: getBreakdown(filter, dimensionParam, 20),
    });
  }

  return NextResponse.json({
    websiteId: targetWebsiteId,
    period,
    overview: getOverviewMetrics(filter),
    timeseries: getTimeSeries(filter),
    breakdowns: {
      sources: getBreakdown(filter, "source", 10),
      pages: getBreakdown(filter, "entry_page", 10),
      countries: getBreakdown(filter, "country", 10),
      devices: getBreakdown(filter, "device", 6),
      browsers: getBreakdown(filter, "browser", 6),
      campaigns: getBreakdown(filter, "campaign", 8),
    },
    insights: getOpportunityInsights(filter),
    realtime: getRealtimeData(targetWebsiteId),
    funnels: getFunnelsWithStats(targetWebsiteId),
    goals: getGoalsWithStats(targetWebsiteId),
  });
}
