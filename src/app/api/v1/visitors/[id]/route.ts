import { NextRequest, NextResponse } from "next/server";
import { queryAll, queryOne } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await ensureSeeded();
  const { id } = await context.params;

  const visitor = await queryOne("SELECT * FROM visitors WHERE id = ?", [id]);
  if (!visitor) {
    return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  }

  const [sessions, events, payments] = await Promise.all([
    queryAll("SELECT * FROM sessions WHERE visitor_id = ? ORDER BY started_at ASC", [id]),
    queryAll("SELECT * FROM events WHERE visitor_id = ? ORDER BY timestamp ASC", [id]),
    queryAll("SELECT * FROM payments WHERE visitor_id = ? ORDER BY timestamp ASC", [id]),
  ]);

  return NextResponse.json({ visitor, sessions, events, payments });
}
