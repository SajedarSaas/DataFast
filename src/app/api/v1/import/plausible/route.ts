import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { website_id, plausible_domain = "imported-site.com", rows } = body;
  if (!website_id) return NextResponse.json({ error: "website_id required" }, { status: 400 });

  const sampleRows =
    Array.isArray(rows) && rows.length > 0
      ? rows
      : [
          { date: new Date(Date.now() - 86400000 * 3).toISOString(), source: "Google", page: "/", visitors: 12 },
          { date: new Date(Date.now() - 86400000 * 2).toISOString(), source: "X (Twitter)", page: "/pricing", visitors: 8 },
        ];

  let imported = 0;
  for (const row of sampleRows) {
    const count = Math.min(Number(row.visitors || 1), 25);
    for (let i = 0; i < count; i++) {
      const vid = `vis_imp_${crypto.randomBytes(5).toString("hex")}`;
      const sid = `ses_imp_${crypto.randomBytes(5).toString("hex")}`;
      const ts = row.date || new Date().toISOString();

      await execute(
        `INSERT INTO visitors (id, website_id, first_seen, last_seen, first_source, first_landing_page, last_source, total_revenue, likely_to_buy_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 20)`,
        [vid, website_id, ts, ts, row.source || "Plausible Import", row.page || "/", row.source || "Plausible Import"]
      );

      await execute(
        `INSERT INTO sessions (id, website_id, visitor_id, started_at, ended_at, source, hostname, entry_page, exit_page, pageviews, duration_seconds, bounced)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 45, 0)`,
        [sid, website_id, vid, ts, ts, row.source || "Plausible Import", plausible_domain, row.page || "/", row.page || "/"]
      );

      imported++;
    }
  }

  return NextResponse.json({ ok: true, imported_sessions: imported });
}
