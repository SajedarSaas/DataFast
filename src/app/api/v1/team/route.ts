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
  const members = await queryAll("SELECT * FROM team_members WHERE website_id = ? ORDER BY created_at ASC", [
    websiteId,
  ]);
  return NextResponse.json({ members });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, email, name, role = "viewer" } = body;
  if (!website_id || !email) {
    return NextResponse.json({ error: "website_id and email required" }, { status: 400 });
  }

  const countRow = await queryOne<{ cnt: number | string }>(
    "SELECT COUNT(*) as cnt FROM team_members WHERE website_id = ?",
    [website_id]
  );
  const maxMembers = user.plan === "growth" ? 30 : 1;
  if (Number(countRow?.cnt || 0) >= maxMembers) {
    return NextResponse.json(
      { error: `Team limit reached (${maxMembers} member(s) on ${user.plan} plan)` },
      { status: 403 }
    );
  }

  const id = `tm_${crypto.randomBytes(5).toString("hex")}`;
  await execute(
    "INSERT INTO team_members (id, website_id, email, name, role, status, created_at) VALUES (?, ?, ?, ?, ?, 'invited', ?)",
    [id, website_id, email.trim().toLowerCase(), name || email.split("@")[0], role, new Date().toISOString()]
  );

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await execute("DELETE FROM team_members WHERE id = ? AND role != 'owner'", [id]);
  return NextResponse.json({ ok: true });
}
