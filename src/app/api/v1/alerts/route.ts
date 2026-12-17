import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, queryAll } from "@/lib/db";
import { assertWebsiteOwner, getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const websiteId = new URL(req.url).searchParams.get("websiteId") || "ws_demo";
  if (websiteId !== "ws_demo" && !(await assertWebsiteOwner(websiteId, user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const alerts = await queryAll("SELECT * FROM alerts WHERE website_id = ? ORDER BY created_at DESC", [websiteId]);
  return NextResponse.json({ alerts });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, name, condition, channel = "slack", target } = body;
  if (!website_id || !name || !condition || !target) {
    return NextResponse.json({ error: "website_id, name, condition, and target are required" }, { status: 400 });
  }
  if (!(await assertWebsiteOwner(website_id, user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = `alt_${crypto.randomBytes(5).toString("hex")}`;
  await execute(
    "INSERT INTO alerts (id, website_id, name, condition, channel, target, enabled, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
    [id, website_id, name, condition, channel, target, new Date().toISOString()]
  );

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await execute("DELETE FROM alerts WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
