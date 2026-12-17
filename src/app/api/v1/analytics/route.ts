import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimitAsync } from "@/lib/rate-limit";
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
  const rl = await checkRateLimitAsync(`analytics:${clientIp}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  await ensureSeeded();
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId") || "ws_demo";
  const shareId = url.searchParams.get("shareId");
  const period = url.searchParams.get("period") || "30d";
  const source = url.searchParams.get("source") || undefined;
  const country = url.searchParams.get("country") || undefined;
  const device = url.searchParams.get("device") || undefined;
  const page = url.searchParams.get("page") || undefined;
  const campaign = url.searchParams.get("campaign") || undefined;

  const user = await getSessionUser(req);
  let targetWebsiteId = websiteId;

  if (shareId) {
    const shared = await queryOne<{ id: string }>("SELECT id FROM websites WHERE share_id = ?", [shareId]);
    if (!shared) {
      return NextResponse.json({ error: "Share link not found" }, { status: 404 });
    }
    targetWebsiteId = shared.id;
  } else if (websiteId !== "ws_demo") {
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const owned = await queryOne<{ id: string }>("SELECT id FROM websites WHERE id = ? AND user_id = ?", [
      websiteId,
      user.id,
    ]);
    if (!owned) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }
  }

  const filter = { websiteId: targetWebsiteId, period, source, country, device, page, campaign };

  const dimensionParam = url.searchParams.get("dimension") as BreakdownDimension | null;
  if (dimensionParam) {
    return NextResponse.json({
      dimension: dimensionParam,
      rows: await getBreakdown(filter, dimensionParam, 20),
    });
  }

  const [overview, timeseries, sources, pages, countries, devices, browsers, campaigns, insights, realtime, funnels, goals] =
    await Promise.all([
      getOverviewMetrics(filter),
      getTimeSeries(filter),
      getBreakdown(filter, "source", 10),
      getBreakdown(filter, "entry_page", 10),
      getBreakdown(filter, "country", 10),
      getBreakdown(filter, "device", 6),
      getBreakdown(filter, "browser", 6),
      getBreakdown(filter, "campaign", 8),
      getOpportunityInsights(filter),
      getRealtimeData(targetWebsiteId),
      getFunnelsWithStats(targetWebsiteId),
      getGoalsWithStats(targetWebsiteId),
    ]);

  return NextResponse.json({
    websiteId: targetWebsiteId,
    period,
    quota_exceeded: user ? Number(user.events_used_month || 0) > Number(user.event_limit || 10000) : false,
    overview,
    timeseries,
    breakdowns: { sources, pages, countries, devices, browsers, campaigns },
    insights,
    realtime,
    funnels,
    goals,
  });
}
