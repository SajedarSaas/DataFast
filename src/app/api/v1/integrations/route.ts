import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, queryAll, queryOne } from "@/lib/db";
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
  return NextResponse.json({ integrations });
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
