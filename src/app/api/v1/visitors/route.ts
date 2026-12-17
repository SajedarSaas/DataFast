import { NextRequest, NextResponse } from "next/server";
import { queryAll } from "@/lib/db";
import { assertWebsiteOwner, getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId") || "ws_demo";
  const q = (url.searchParams.get("q") || "").trim();
  const limit = Math.min(Number(url.searchParams.get("limit") || 30), 100);

  if (websiteId !== "ws_demo") {
    const user = await getSessionUser(req);
    if (!user || !(await assertWebsiteOwner(websiteId, user.id))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let rows;
  if (q) {
    const like = `%${q}%`;
    rows = await queryAll(
      `SELECT * FROM visitors
       WHERE website_id = ?
         AND (id LIKE ? OR identified_email LIKE ? OR identified_name LIKE ? OR first_source LIKE ? OR country LIKE ?)
       ORDER BY total_revenue DESC, last_seen DESC
       LIMIT ?`,
      [websiteId, like, like, like, like, like, limit]
    );
  } else {
    rows = await queryAll(
      `SELECT * FROM visitors
       WHERE website_id = ?
       ORDER BY total_revenue DESC, last_seen DESC
       LIMIT ?`,
      [websiteId, limit]
    );
  }

  return NextResponse.json({ visitors: rows });
}
