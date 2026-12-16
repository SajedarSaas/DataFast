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
  const alerts = db.prepare("SELECT * FROM alerts WHERE website_id = ? ORDER BY created_at DESC").all(websiteId);
  return NextResponse.json({ alerts });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, name, condition, channel = "slack", target } = body;
  if (!website_id || !name || !condition || !target) {
    return NextResponse.json({ error: "website_id, name, condition, and target are required" }, { status: 400 });
  }

  const db = getDb();
  const id = `alt_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    "INSERT INTO alerts (id, website_id, name, condition, channel, target, enabled, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)"
  ).run(id, website_id, name, condition, channel, target, new Date().toISOString());

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM alerts WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
