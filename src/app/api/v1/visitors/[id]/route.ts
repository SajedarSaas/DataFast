import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const { id } = await context.params;
  const db = getDb();

  const visitor = db.prepare("SELECT * FROM visitors WHERE id = ?").get(id);
  if (!visitor) {
    return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  }

  const sessions = db
    .prepare("SELECT * FROM sessions WHERE visitor_id = ? ORDER BY started_at ASC")
    .all(id);
  const events = db
    .prepare("SELECT * FROM events WHERE visitor_id = ? ORDER BY timestamp ASC")
    .all(id);
  const payments = db
    .prepare("SELECT * FROM payments WHERE visitor_id = ? ORDER BY timestamp ASC")
    .all(id);

  return NextResponse.json({ visitor, sessions, events, payments });
}
