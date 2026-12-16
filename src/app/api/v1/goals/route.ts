import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getGoalsWithStats } from "@/lib/analytics";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  return NextResponse.json({ goals: getGoalsWithStats(websiteId) });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, name, type = "custom_event", match_rule } = body;
  if (!website_id || !name || !match_rule) {
    return NextResponse.json({ error: "website_id, name, and match_rule required" }, { status: 400 });
  }

  const db = getDb();
  const id = `goal_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare("INSERT INTO goals (id, website_id, name, type, match_rule, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    id,
    website_id,
    name,
    type,
    match_rule,
    new Date().toISOString()
  );

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
