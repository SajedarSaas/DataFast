import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { verifyStripeSignature } from "@/lib/stripe";

function verifyHmacHex(rawBody: string, sig: string | null, secret: string): boolean {
  if (!sig || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

function verifyShopifyHmac(rawBody: string, sig: string | null, secret: string): boolean {
  if (!sig || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("base64");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  ensureSeeded();
  const { provider } = await context.params;
  const supported = ["stripe", "lemonsqueezy", "polar", "shopify"];
  if (!supported.includes(provider)) {
    return NextResponse.json({ error: "Unsupported payment provider" }, { status: 400 });
  }

  try {
    const rawBody = await req.text();

    // Verify provider webhook signatures when secrets are configured (NFR-16)
    if (provider === "stripe" && process.env.STRIPE_WEBHOOK_SECRET) {
      if (!verifyStripeSignature(rawBody, req.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET)) {
        return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 401 });
      }
    } else if (provider === "lemonsqueezy" && process.env.LEMONSQUEEZY_WEBHOOK_SECRET) {
      if (!verifyHmacHex(rawBody, req.headers.get("x-signature"), process.env.LEMONSQUEEZY_WEBHOOK_SECRET)) {
        return NextResponse.json({ error: "Invalid LemonSqueezy signature" }, { status: 401 });
      }
    } else if (provider === "polar" && process.env.POLAR_WEBHOOK_SECRET) {
      if (!verifyHmacHex(rawBody, req.headers.get("webhook-signature"), process.env.POLAR_WEBHOOK_SECRET)) {
        return NextResponse.json({ error: "Invalid Polar signature" }, { status: 401 });
      }
    } else if (provider === "shopify" && process.env.SHOPIFY_WEBHOOK_SECRET) {
      if (!verifyShopifyHmac(rawBody, req.headers.get("x-shopify-hmac-sha256"), process.env.SHOPIFY_WEBHOOK_SECRET)) {
        return NextResponse.json({ error: "Invalid Shopify signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const metadata = payload.data?.object?.metadata || payload.meta?.custom_data || payload.metadata || {};
    const websiteId = metadata.website_id || "ws_demo";
    const visitorId = metadata.naafahisab_visitor_id || metadata.datafast_visitor_id || null;
    const rawAmount =
      payload.data?.object?.amount_total != null
        ? payload.data.object.amount_total / 100
        : Number(payload.amount || 49);
    const email = payload.data?.object?.customer_email || payload.customer_email || "webhook@customer.io";

    const db = getDb();
    let attributedSource = "Direct";
    let attributedLanding = "/";

    if (visitorId) {
      const visitor = db
        .prepare("SELECT first_source, first_landing_page FROM visitors WHERE id = ?")
        .get(visitorId) as { first_source: string; first_landing_page: string } | undefined;
      if (visitor) {
        attributedSource = visitor.first_source;
        attributedLanding = visitor.first_landing_page;
        db.prepare("UPDATE visitors SET total_revenue = total_revenue + ?, likely_to_buy_score = 100 WHERE id = ?").run(
          rawAmount,
          visitorId
        );
      }
    }

    const pid = `pay_${crypto.randomBytes(8).toString("hex")}`;
    db.prepare(
      `INSERT INTO payments (id, website_id, visitor_id, processor, amount, currency, type, customer_id, customer_email, attributed_source, attributed_campaign, attributed_landing_page, timestamp)
       VALUES (?, ?, ?, ?, ?, 'USD', 'subscription', ?, ?, ?, '', ?, ?)`
    ).run(
      pid,
      websiteId,
      visitorId,
      provider,
      rawAmount,
      `cus_${crypto.randomBytes(4).toString("hex")}`,
      email,
      attributedSource,
      attributedLanding,
      new Date().toISOString()
    );

    return NextResponse.json({ received: true, payment_id: pid, provider });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
