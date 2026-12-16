import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const websites = db.prepare("SELECT * FROM websites WHERE user_id = ?").all(user.id);
  const apiKeys = db
    .prepare("SELECT id, name, key_prefix, scopes_json, last_used, created_at FROM api_keys WHERE user_id = ?")
    .all(user.id);

  return NextResponse.json({
    exported_at: new Date().toISOString(),
    user,
    websites,
    api_keys: apiKeys,
  });
}

export async function PATCH(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { name, timezone, plan } = body;
  const db = getDb();

  if (name) db.prepare("UPDATE users SET name = ? WHERE id = ?").run(name, user.id);
  if (timezone) db.prepare("UPDATE users SET timezone = ? WHERE id = ?").run(timezone, user.id);
  if (plan === "starter" || plan === "growth") {
    const limit = plan === "growth" ? 100000 : 10000;
    db.prepare("UPDATE users SET plan = ?, event_limit = ? WHERE id = ?").run(plan, limit, user.id);
  }

  return NextResponse.json({ ok: true });
}
