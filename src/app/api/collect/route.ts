import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, queryOne } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimitAsync } from "@/lib/rate-limit";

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

function parseGeo(req: NextRequest): { country: string; region: string; city: string } {
  const rawCountry = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "";
  const rawRegion = req.headers.get("x-vercel-ip-country-region") || "";
  const rawCity = req.headers.get("x-vercel-ip-city") || "";
  const safeDecode = (s: string) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  };
  return {
    country: rawCountry || "Unknown",
    region: safeDecode(rawRegion) || "Unknown",
    city: safeDecode(rawCity) || "Unknown",
  };
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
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

    const reqIp = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
    const rl = await checkRateLimitAsync(`collect:${website_id}:${reqIp}`, 300, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const website = await queryOne<{
      id: string;
      user_id: string;
      domain: string;
      excluded_ips: string;
      excluded_pages: string;
      verified_at: string | null;
    }>("SELECT id, user_id, domain, excluded_ips, excluded_pages, verified_at FROM websites WHERE id = ?", [
      website_id,
    ]);

    if (!website) {
      return NextResponse.json({ error: "Unknown website_id" }, { status: 404 });
    }

    const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const excludedIps: string[] = JSON.parse(website.excluded_ips || "[]");
    const excludedPages: string[] = JSON.parse(website.excluded_pages || "[]");
    if (clientIp && excludedIps.includes(clientIp)) {
      return NextResponse.json({ ok: true, ignored: "excluded_ip" }, { status: 202 });
    }
    if (excludedPages.some((p) => path === p || (p.endsWith("*") && path.startsWith(p.slice(0, -1))))) {
      return NextResponse.json({ ok: true, ignored: "excluded_page" }, { status: 202 });
    }

    await execute("UPDATE users SET events_used_month = events_used_month + 1 WHERE id = ?", [website.user_id]);

    const nowIso = new Date().toISOString();
    const ua = req.headers.get("user-agent") || "";
    const botName = detectAiBot(ua);
    const { device, browser, os } = parseDevice(ua);
    const { country, region, city } = parseGeo(req);
    const source = deriveSource(utm_source, referrer);

    const vid = visitor_id || `vis_${crypto.randomBytes(6).toString("hex")}`;
    const sid = session_id || `ses_${crypto.randomBytes(6).toString("hex")}`;
    const eid = `evt_${crypto.randomBytes(8).toString("hex")}`;

    if (!website.verified_at) {
      await execute("UPDATE websites SET verified_at = ? WHERE id = ?", [nowIso, website_id]);
    }

    const existingVisitor = await queryOne<{ id: string }>("SELECT id FROM visitors WHERE id = ?", [vid]);
    if (!existingVisitor) {
      await execute(
        `INSERT INTO visitors (id, website_id, first_seen, last_seen, first_source, first_referrer, first_landing_page, last_source, country, region, city, device, browser, os, total_revenue, likely_to_buy_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 25)`,
        [vid, website_id, nowIso, nowIso, source, referrer, path, source, country, region, city, device, browser, os]
      );
    } else {
      await execute("UPDATE visitors SET last_seen = ?, last_source = ? WHERE id = ?", [nowIso, source, vid]);
    }

    if (type === "identify" && properties) {
      await execute(
        `UPDATE visitors
         SET identified_user_id = COALESCE(?, identified_user_id),
             identified_name = COALESCE(?, identified_name),
             identified_email = COALESCE(?, identified_email),
             likely_to_buy_score = CASE WHEN likely_to_buy_score > 65 THEN likely_to_buy_score ELSE 65 END
         WHERE id = ?`,
        [properties.user_id ?? null, properties.name ?? null, properties.email ?? null, vid]
      );
    }

    const existingSession = await queryOne<{ id: string }>("SELECT id FROM sessions WHERE id = ?", [sid]);
    if (!existingSession) {
      await execute(
        `INSERT INTO sessions (id, website_id, visitor_id, started_at, ended_at, source, medium, campaign, referrer, hostname, entry_page, exit_page, device, browser, os, country, region, city, pageviews, duration_seconds, bounced)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1)`,
        [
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
          country,
          region,
          city,
        ]
      );
    } else if (type === "pageview") {
      await execute(
        "UPDATE sessions SET ended_at = ?, exit_page = ?, pageviews = pageviews + 1, bounced = 0, duration_seconds = duration_seconds + 25 WHERE id = ?",
        [nowIso, path, sid]
      );
    }

    await execute(
      `INSERT INTO events (id, website_id, session_id, visitor_id, type, name, url, path, properties_json, is_ai_bot, bot_name, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eid, website_id, sid, vid, type, name, url, path, JSON.stringify(properties || {}), botName ? 1 : 0, botName, nowIso]
    );

    return NextResponse.json({ ok: true, event_id: eid, visitor_id: vid, session_id: sid }, { status: 202 });
  } catch (error) {
    console.error("Collect error:", error);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
