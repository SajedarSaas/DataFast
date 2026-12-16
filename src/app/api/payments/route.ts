import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      website_id,
      visitor_id = null,
      processor = "custom",
      amount,
      currency = "USD",
      type = "one_time",
      customer_id = null,
      customer_email = null,
    } = body;

    if (!website_id || typeof amount !== "number") {
      return NextResponse.json({ error: "website_id and numeric amount are required" }, { status: 400 });
    }

    const db = getDb();
    let attributedSource = "Direct";
    let attributedLanding = "/";

    if (visitor_id) {
      const visitor = db
        .prepare("SELECT first_source, first_landing_page FROM visitors WHERE id = ? AND website_id = ?")
        .get(visitor_id, website_id) as { first_source: string; first_landing_page: string } | undefined;
      if (visitor) {
        attributedSource = visitor.first_source;
        attributedLanding = visitor.first_landing_page;
        if (type !== "refund") {
          db.prepare("UPDATE visitors SET total_revenue = total_revenue + ?, likely_to_buy_score = 100 WHERE id = ?").run(
            amount,
            visitor_id
          );
        }
      }
    }

    const pid = `pay_${crypto.randomBytes(8).toString("hex")}`;
    const nowIso = new Date().toISOString();

    db.prepare(
      `INSERT INTO payments (id, website_id, visitor_id, processor, amount, currency, type, customer_id, customer_email, attributed_source, attributed_campaign, attributed_landing_page, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?)`
    ).run(pid, website_id, visitor_id, processor, amount, currency, type, customer_id, customer_email, attributedSource, attributedLanding, nowIso);

    return NextResponse.json({ ok: true, payment_id: pid, attributed_source: attributedSource }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payment payload" }, { status: 400 });
  }
}
