import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, queryAll, queryOne } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await queryAll<Record<string, unknown>>(
    "SELECT * FROM websites WHERE user_id = ? ORDER BY created_at ASC",
    [user.id]
  );

  const formatSite = (w: Record<string, unknown>) => ({
    ...w,
    allowed_hostnames: JSON.parse((w.allowed_hostnames as string) || "[]"),
    excluded_ips: JSON.parse((w.excluded_ips as string) || "[]"),
    excluded_pages: JSON.parse((w.excluded_pages as string) || "[]"),
    pinned_periods: JSON.parse((w.pinned_periods as string) || '["7d","30d"]'),
    share_realtime: Boolean(w.share_realtime),
    share_insights: Boolean(w.share_insights),
  });

  const websites = rows.map(formatSite);

  // Include ws_demo in the switcher for non-demo users so Google & Magic Link users
  // immediately see the full Visitors & Attributed Revenue chart alongside their own site.
  if (user.id !== "usr_demo") {
    const demoRow = await queryOne<Record<string, unknown>>("SELECT * FROM websites WHERE id = 'ws_demo'");
    if (demoRow) {
      const hasOwnEvents = await queryOne<{ cnt: number | string }>(
        "SELECT COUNT(*) as cnt FROM events e JOIN websites w ON e.website_id = w.id WHERE w.user_id = ?",
        [user.id]
      );
      const demoSite = formatSite(demoRow);
      if (Number(hasOwnEvents?.cnt || 0) === 0) {
        websites.unshift(demoSite);
      } else {
        websites.push(demoSite);
      }
    }
  }

  return NextResponse.json({ websites });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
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

  const countRow = await queryOne<{ cnt: number | string }>(
    "SELECT COUNT(*) as cnt FROM websites WHERE user_id = ?",
    [user.id]
  );
  const maxAllowed = user.plan === "growth" ? 30 : user.subscription_status === "trialing" ? 5 : 1;
  if (Number(countRow?.cnt || 0) >= maxAllowed) {
    return NextResponse.json(
      { error: `Plan limit reached (${maxAllowed} website(s) on ${user.plan} plan)` },
      { status: 403 }
    );
  }

  const id = `ws_${crypto.randomBytes(5).toString("hex")}`;
  const shareId = `sh_${crypto.randomBytes(6).toString("hex")}`;
  const nowIso = new Date().toISOString();
  const hostnames = allowed_hostnames.length > 0 ? allowed_hostnames : [domain];

  await execute(
    `INSERT INTO websites (id, user_id, name, domain, allowed_hostnames, timezone, currency, script_type, share_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, user.id, name, domain, JSON.stringify(hostnames), timezone, currency, script_type, shareId, nowIso]
  );

  return NextResponse.json({ ok: true, id, share_id: shareId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const { id, pinned_periods, script_type, timezone, currency, widget_text, widget_color } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await queryOne("SELECT * FROM websites WHERE id = ? AND user_id = ?", [id, user.id]);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (pinned_periods) {
    await execute("UPDATE websites SET pinned_periods = ? WHERE id = ?", [JSON.stringify(pinned_periods), id]);
  }
  if (script_type) {
    await execute("UPDATE websites SET script_type = ? WHERE id = ?", [script_type, id]);
  }
  if (timezone) {
    await execute("UPDATE websites SET timezone = ? WHERE id = ?", [timezone, id]);
  }
  if (currency) {
    await execute("UPDATE websites SET currency = ? WHERE id = ?", [currency, id]);
  }
  if (widget_text !== undefined) {
    await execute("UPDATE websites SET widget_text = ? WHERE id = ?", [widget_text, id]);
  }
  if (widget_color !== undefined) {
    await execute("UPDATE websites SET widget_color = ? WHERE id = ?", [widget_color, id]);
  }
  if (Array.isArray(body.excluded_ips)) {
    await execute("UPDATE websites SET excluded_ips = ? WHERE id = ?", [JSON.stringify(body.excluded_ips), id]);
  }
  if (Array.isArray(body.excluded_pages)) {
    await execute("UPDATE websites SET excluded_pages = ? WHERE id = ?", [JSON.stringify(body.excluded_pages), id]);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await execute("DELETE FROM websites WHERE id = ? AND user_id = ?", [id, user.id]);
  return NextResponse.json({ ok: true });
}
