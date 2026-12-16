import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

const AI_BOT_PATTERNS = [
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "Bytespider",
];

function detectAiBot(ua: string): string | null {
  for (const bot of AI_BOT_PATTERNS) {
    if (ua.toLowerCase().includes(bot.toLowerCase())) return bot;
  }
  return null;
}

function parseDevice(ua: string): { device: string; browser: string; os: string } {
  const lower = ua.toLowerCase();
  const device = /mobile|iphone|android/.test(lower)
    ? "Mobile"
    : /ipad|tablet/.test(lower)
    ? "Tablet"
    : "Desktop";
  const browser = /edg/.test(lower)
    ? "Edge"
    : /chrome|crios/.test(lower)
    ? "Chrome"
    : /safari/.test(lower)
    ? "Safari"
    : /firefox/.test(lower)
    ? "Firefox"
    : "Other";
  const os = /mac os|macintosh/.test(lower)
    ? "macOS"
    : /windows/.test(lower)
    ? "Windows"
    : /iphone|ipad|ios/.test(lower)
    ? "iOS"
    : /android/.test(lower)
    ? "Android"
    : /linux/.test(lower)
    ? "Linux"
    : "Other";
  return { device, browser, os };
}

function deriveSource(utmSource: string, referrer: string): string {
  if (utmSource) return utmSource;
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.includes("google")) return "Google";
    if (host.includes("t.co") || host.includes("twitter") || host.includes("x.com")) return "X (Twitter)";
    if (host.includes("reddit")) return "Reddit";
    if (host.includes("producthunt")) return "Product Hunt";
    if (host.includes("github")) return "GitHub";
    return host;
  } catch {
    return "Direct";
  }
}

export async function POST(req: NextRequest) {
  try {
    ensureSeeded();
    const body = await req.json();
    const {
      website_id,
      visitor_id,
      session_id,
      type = "pageview",
      name = "pageview",
      url = "",
      path = "/",
      hostname = "",
      referrer = "",
      utm_source = "",
      utm_medium = "none",
      utm_campaign = "",
      properties = {},
    } = body;

    if (!website_id) {
      return NextResponse.json({ error: "website_id is required" }, { status: 400 });
    }

    const db = getDb();
    const website = db.prepare("SELECT id, user_id, domain, verified_at FROM websites WHERE id = ?").get(website_id) as
      | { id: string; user_id: string; domain: string; verified_at: string | null }
      | undefined;

    if (!website) {
      return NextResponse.json({ error: "Unknown website_id" }, { status: 404 });
    }

    db.prepare("UPDATE users SET events_used_month = events_used_month + 1 WHERE id = ?").run(website.user_id);

    const nowIso = new Date().toISOString();
    const ua = req.headers.get("user-agent") || "";
    const botName = detectAiBot(ua);
    const { device, browser, os } = parseDevice(ua);
    const source = deriveSource(utm_source, referrer);

    const vid = visitor_id || `vis_${crypto.randomBytes(6).toString("hex")}`;
    const sid = session_id || `ses_${crypto.randomBytes(6).toString("hex")}`;
    const eid = `evt_${crypto.randomBytes(8).toString("hex")}`;

    // Mark website verified on first received event (FR-2.5)
    if (!website.verified_at) {
      db.prepare("UPDATE websites SET verified_at = ? WHERE id = ?").run(nowIso, website_id);
    }

    // Upsert visitor
    const existingVisitor = db.prepare("SELECT id FROM visitors WHERE id = ?").get(vid);
    if (!existingVisitor) {
      db.prepare(
        `INSERT INTO visitors (id, website_id, first_seen, last_seen, first_source, first_referrer, first_landing_page, last_source, country, region, city, device, browser, os, total_revenue, likely_to_buy_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 25)`
      ).run(
        vid,
        website_id,
        nowIso,
        nowIso,
        source,
        referrer,
        path,
        source,
        "United States",
        "California",
        "San Francisco",
        device,
        browser,
        os
      );
    } else {
      db.prepare("UPDATE visitors SET last_seen = ?, last_source = ? WHERE id = ?").run(
        nowIso,
        source,
        vid
      );
    }

    // Handle identify event (FR-3.6)
    if (type === "identify" && properties) {
      db.prepare(
        `UPDATE visitors
         SET identified_user_id = COALESCE(?, identified_user_id),
             identified_name = COALESCE(?, identified_name),
             identified_email = COALESCE(?, identified_email),
             likely_to_buy_score = MAX(likely_to_buy_score, 65)
         WHERE id = ?`
      ).run(
        properties.user_id ?? null,
        properties.name ?? null,
        properties.email ?? null,
        vid
      );
    }

    // Upsert session
    const existingSession = db.prepare("SELECT id, pageviews FROM sessions WHERE id = ?").get(sid) as
      | { id: string; pageviews: number }
      | undefined;

    if (!existingSession) {
      db.prepare(
        `INSERT INTO sessions (id, website_id, visitor_id, started_at, ended_at, source, medium, campaign, referrer, hostname, entry_page, exit_page, device, browser, os, country, region, city, pageviews, duration_seconds, bounced)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1)`
      ).run(
        sid,
        website_id,
        vid,
        nowIso,
        nowIso,
        source,
        utm_medium || "none",
        utm_campaign || "",
        referrer,
        hostname || website.domain,
        path,
        path,
        device,
        browser,
        os,
        "United States",
        "California",
        "San Francisco"
      );
    } else if (type === "pageview") {
      db.prepare(
        "UPDATE sessions SET ended_at = ?, exit_page = ?, pageviews = pageviews + 1, bounced = 0, duration_seconds = duration_seconds + 25 WHERE id = ?"
      ).run(nowIso, path, sid);
    }

    // Insert event
    db.prepare(
      `INSERT INTO events (id, website_id, session_id, visitor_id, type, name, url, path, properties_json, is_ai_bot, bot_name, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      eid,
      website_id,
      sid,
      vid,
      type,
      name,
      url,
      path,
      JSON.stringify(properties || {}),
      botName ? 1 : 0,
      botName,
      nowIso
    );

    return NextResponse.json({ ok: true, event_id: eid, visitor_id: vid, session_id: sid }, { status: 202 });
  } catch (error) {
    console.error("Collect error:", error);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
