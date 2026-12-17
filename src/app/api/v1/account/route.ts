import { NextRequest, NextResponse } from "next/server";
import { execute, queryAll } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [websites, apiKeys] = await Promise.all([
    queryAll("SELECT * FROM websites WHERE user_id = ?", [user.id]),
    queryAll("SELECT id, name, key_prefix, scopes_json, last_used, created_at FROM api_keys WHERE user_id = ?", [
      user.id,
    ]),
  ]);

  return NextResponse.json({
    exported_at: new Date().toISOString(),
    user,
    websites,
    api_keys: apiKeys,
  });
}

export async function PATCH(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { name, timezone, plan } = body;

  if (name) await execute("UPDATE users SET name = ? WHERE id = ?", [name, user.id]);
  if (timezone) await execute("UPDATE users SET timezone = ? WHERE id = ?", [timezone, user.id]);
  if (plan === "starter" || plan === "growth") {
    const limit = plan === "growth" ? 100000 : 10000;
    await execute("UPDATE users SET plan = ?, event_limit = ? WHERE id = ?", [plan, limit, user.id]);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await execute("DELETE FROM users WHERE id = ?", [user.id]);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("naafahisab_session");
  return res;
}
