import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  const db = getDb();
  const mentions = db
    .prepare("SELECT * FROM social_mentions WHERE website_id = ? ORDER BY attributed_revenue DESC, timestamp DESC")
    .all(websiteId);
  return NextResponse.json({ mentions });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, platform = "x", author, content, url, attributed_visits = 0, attributed_revenue = 0 } = body;
  if (!website_id || !author || !content || !url) {
    return NextResponse.json({ error: "website_id, author, content, and url required" }, { status: 400 });
  }

  const db = getDb();
  const id = `men_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    `INSERT INTO social_mentions (id, website_id, platform, author, content, url, attributed_visits, attributed_revenue, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, website_id, platform, author, content, url, attributed_visits, attributed_revenue, new Date().toISOString());

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
