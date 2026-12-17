import { NextRequest, NextResponse } from "next/server";
import { execute } from "@/lib/db";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  await execute("DELETE FROM magic_link_tokens WHERE expires_at < ?", [now.toISOString()]);

  if (now.getUTCDate() === 1) {
    await execute("UPDATE users SET events_used_month = 0");
  }

  return NextResponse.json({ ok: true, ran_at: now.toISOString() });
}
