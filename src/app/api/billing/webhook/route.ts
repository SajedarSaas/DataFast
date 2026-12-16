import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyStripeSignature } from "@/lib/stripe";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: NextRequest) {
  ensureSeeded();
  const rawBody = await req.text();
  const secret = process.env.STRIPE_BILLING_WEBHOOK_SECRET;

  if (secret) {
    const sig = req.headers.get("stripe-signature");
    if (!verifyStripeSignature(rawBody, sig, secret)) {
      return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
    }
  }

  const event = JSON.parse(rawBody);
  const db = getDb();

  if (event.type === "checkout.session.completed") {
    const session = event.data?.object || {};
    const userId = session.client_reference_id || session.metadata?.user_id;
    const plan = session.metadata?.plan === "starter" ? "starter" : "growth";
    const interval = session.metadata?.interval === "yearly" ? "yearly" : "monthly";
    const limit = plan === "growth" ? 100000 : 10000;

    if (userId) {
      db.prepare(
        `UPDATE users
         SET plan = ?, billing_interval = ?, event_limit = ?,
             stripe_customer_id = COALESCE(?, stripe_customer_id),
             stripe_subscription_id = COALESCE(?, stripe_subscription_id),
             subscription_status = 'active'
         WHERE id = ?`
      ).run(plan, interval, limit, session.customer || null, session.subscription || null, userId);
    }
  } else if (event.type === "customer.subscription.updated") {
    const sub = event.data?.object || {};
    if (sub.id) {
      db.prepare("UPDATE users SET subscription_status = ? WHERE stripe_subscription_id = ?").run(
        sub.status || "active",
        sub.id
      );
    }
  } else if (event.type === "customer.subscription.deleted") {
    const sub = event.data?.object || {};
    if (sub.id) {
      db.prepare("UPDATE users SET subscription_status = 'canceled', plan = 'starter', event_limit = 10000 WHERE stripe_subscription_id = ?").run(
        sub.id
      );
    }
  } else if (event.type === "invoice.payment_failed") {
    const inv = event.data?.object || {};
    if (inv.customer) {
      db.prepare("UPDATE users SET subscription_status = 'past_due' WHERE stripe_customer_id = ?").run(
        inv.customer
      );
    }
  }

  return NextResponse.json({ received: true });
}
