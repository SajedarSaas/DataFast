import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getFunnelsWithStats } from "@/lib/analytics";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  return NextResponse.json({ funnels: getFunnelsWithStats(websiteId) });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, name, steps } = body;
  if (!website_id || !name || !Array.isArray(steps) || steps.length < 2) {
    return NextResponse.json({ error: "website_id, name, and >=2 steps required" }, { status: 400 });
  }

  const db = getDb();
  const id = `fun_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare("INSERT INTO funnels (id, website_id, name, steps_json, created_at) VALUES (?, ?, ?, ?, ?)").run(
    id,
    website_id,
    name,
    JSON.stringify(steps),
    new Date().toISOString()
  );

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
