import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, isPostgres, queryAll, queryOne } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  const integrations = await queryAll(
    "SELECT * FROM integrations WHERE website_id = ? ORDER BY connected_at DESC",
    [websiteId]
  );

  const env_status = {
    neon_postgres: isPostgres(),
    google_oauth: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    resend_email: Boolean(process.env.RESEND_API_KEY),
    stripe_billing: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_GROWTH_MONTHLY_PRICE_ID),
    stripe_webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    lemonsqueezy_webhook: Boolean(process.env.LEMONSQUEEZY_WEBHOOK_SECRET),
    polar_webhook: Boolean(process.env.POLAR_WEBHOOK_SECRET),
    shopify_webhook: Boolean(process.env.SHOPIFY_WEBHOOK_SECRET),
    upstash_redis: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
    gsc_live_sync: false, // Not integrated: requires Google Search Console OAuth scope & property API
    social_live_polling: false, // Not integrated: requires X API v2 Bearer Token & Reddit OAuth
  };

  return NextResponse.json({ integrations, env_status });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, provider, status = "connected" } = body;
  if (!website_id || !provider) {
    return NextResponse.json({ error: "website_id and provider required" }, { status: 400 });
  }

  const existing = await queryOne<{ id: string }>(
    "SELECT id FROM integrations WHERE website_id = ? AND provider = ?",
    [website_id, provider]
  );

  if (existing) {
    await execute("UPDATE integrations SET status = ?, connected_at = ? WHERE id = ?", [
      status,
      new Date().toISOString(),
      existing.id,
    ]);
    return NextResponse.json({ ok: true, id: existing.id, status });
  }

  const id = `int_${crypto.randomBytes(5).toString("hex")}`;
  await execute(
    "INSERT INTO integrations (id, website_id, provider, status, metadata_json, connected_at) VALUES (?, ?, ?, ?, '{}', ?)",
    [id, website_id, provider, status, new Date().toISOString()]
  );

  return NextResponse.json({ ok: true, id, status }, { status: 201 });
}
