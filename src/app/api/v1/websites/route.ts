import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM websites WHERE user_id = ? ORDER BY created_at ASC").all(user.id) as Record<
    string,
    unknown
  >[];

  const websites = rows.map((w) => ({
    ...w,
    allowed_hostnames: JSON.parse((w.allowed_hostnames as string) || "[]"),
    excluded_ips: JSON.parse((w.excluded_ips as string) || "[]"),
    excluded_pages: JSON.parse((w.excluded_pages as string) || "[]"),
    pinned_periods: JSON.parse((w.pinned_periods as string) || '["7d","30d"]'),
    share_realtime: Boolean(w.share_realtime),
    share_insights: Boolean(w.share_insights),
  }));

  return NextResponse.json({ websites });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    name,
    domain,
    timezone = "UTC",
    currency = "USD",
    script_type = "cookie",
    allowed_hostnames = [],
  } = body;

  if (!name || !domain) {
    return NextResponse.json({ error: "name and domain are required" }, { status: 400 });
  }

  const db = getDb();
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM websites WHERE user_id = ?").get(user.id) as {
    cnt: number;
  };
  const maxAllowed = user.plan === "growth" ? 30 : 1;
  if (countRow.cnt >= maxAllowed) {
    return NextResponse.json(
      { error: `Plan limit reached (${maxAllowed} website(s) on ${user.plan} plan)` },
      { status: 403 }
    );
  }

  const id = `ws_${crypto.randomBytes(5).toString("hex")}`;
  const shareId = `sh_${crypto.randomBytes(6).toString("hex")}`;
  const nowIso = new Date().toISOString();
  const hostnames = allowed_hostnames.length > 0 ? allowed_hostnames : [domain];

  db.prepare(
    `INSERT INTO websites (id, user_id, name, domain, allowed_hostnames, timezone, currency, script_type, share_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, user.id, name, domain, JSON.stringify(hostnames), timezone, currency, script_type, shareId, nowIso);

  return NextResponse.json({ ok: true, id, share_id: shareId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const { id, pinned_periods, script_type, timezone, currency, widget_text, widget_color } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const db = getDb();
  const existing = db.prepare("SELECT * FROM websites WHERE id = ? AND user_id = ?").get(id, user.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (pinned_periods) {
    db.prepare("UPDATE websites SET pinned_periods = ? WHERE id = ?").run(JSON.stringify(pinned_periods), id);
  }
  if (script_type) {
    db.prepare("UPDATE websites SET script_type = ? WHERE id = ?").run(script_type, id);
  }
  if (timezone) {
    db.prepare("UPDATE websites SET timezone = ? WHERE id = ?").run(timezone, id);
  }
  if (currency) {
    db.prepare("UPDATE websites SET currency = ? WHERE id = ?").run(currency, id);
  }
  if (widget_text !== undefined) {
    db.prepare("UPDATE websites SET widget_text = ? WHERE id = ?").run(widget_text, id);
  }
  if (widget_color !== undefined) {
    db.prepare("UPDATE websites SET widget_color = ? WHERE id = ?").run(widget_color, id);
  }

  return NextResponse.json({ ok: true });
}
