import { NextRequest, NextResponse } from "next/server";
import { queryAll, queryOne } from "@/lib/db";
import { assertWebsiteOwner, getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await ensureSeeded();
  const { id } = await context.params;

  const visitor = await queryOne<{ id: string; website_id: string }>("SELECT * FROM visitors WHERE id = ?", [id]);
  if (!visitor) {
    return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  }

  if (visitor.website_id !== "ws_demo") {
    const user = await getSessionUser(req);
    if (!user || !(await assertWebsiteOwner(visitor.website_id, user.id))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const [sessions, events, payments] = await Promise.all([
    queryAll("SELECT * FROM sessions WHERE visitor_id = ? ORDER BY started_at ASC", [id]),
    queryAll("SELECT * FROM events WHERE visitor_id = ? ORDER BY timestamp ASC", [id]),
    queryAll("SELECT * FROM payments WHERE visitor_id = ? ORDER BY timestamp ASC", [id]),
  ]);

  return NextResponse.json({ visitor, sessions, events, payments });
}
