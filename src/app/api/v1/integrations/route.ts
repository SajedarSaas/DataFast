import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  const db = getDb();
  const integrations = db
    .prepare("SELECT * FROM integrations WHERE website_id = ? ORDER BY connected_at DESC")
    .all(websiteId);
  return NextResponse.json({ integrations });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, provider, status = "connected" } = body;
  if (!website_id || !provider) {
    return NextResponse.json({ error: "website_id and provider required" }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM integrations WHERE website_id = ? AND provider = ?")
    .get(website_id, provider) as { id: string } | undefined;

  if (existing) {
    db.prepare("UPDATE integrations SET status = ?, connected_at = ? WHERE id = ?").run(
      status,
      new Date().toISOString(),
      existing.id
    );
    return NextResponse.json({ ok: true, id: existing.id, status });
  }

  const id = `int_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    "INSERT INTO integrations (id, website_id, provider, status, metadata_json, connected_at) VALUES (?, ?, ?, ?, '{}', ?)"
  ).run(id, website_id, provider, status, new Date().toISOString());

  return NextResponse.json({ ok: true, id, status }, { status: 201 });
}
