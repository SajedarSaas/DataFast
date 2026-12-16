import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getStripePriceId, stripeRequest } from "@/lib/stripe";
import { getDb } from "@/lib/db";
import type { BillingInterval, PlanTier } from "@/lib/types";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const plan: PlanTier = body.plan === "starter" ? "starter" : "growth";
  const interval: BillingInterval = body.interval === "yearly" ? "yearly" : "monthly";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  const priceId = getStripePriceId(plan, interval);
  if (!process.env.STRIPE_SECRET_KEY || !priceId) {
    // Local dev simulation fallback when Stripe keys are not configured
    const db = getDb();
    const limit = plan === "growth" ? 100000 : 10000;
    db.prepare(
      "UPDATE users SET plan = ?, billing_interval = ?, event_limit = ?, subscription_status = 'active' WHERE id = ?"
    ).run(plan, interval, limit, user.id);

    return NextResponse.json({
      ok: true,
      simulated: true,
      url: `${appUrl}/dashboard?billing=upgraded`,
      message: "STRIPE_SECRET_KEY or price ID not set — plan upgraded locally for testing.",
    });
  }

  const params: Record<string, string> = {
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    success_url: `${appUrl}/dashboard?billing=success`,
    cancel_url: `${appUrl}/pricing?billing=canceled`,
    client_reference_id: user.id,
    "subscription_data[trial_period_days]": "14",
    "metadata[user_id]": user.id,
    "metadata[plan]": plan,
    "metadata[interval]": interval,
  };

  if (user.stripe_customer_id) {
    params.customer = user.stripe_customer_id;
  } else {
    params.customer_email = user.email;
  }

  if (user.referral_code) {
    params["metadata[referral]"] = user.referral_code;
  }

  const stripeRes = await stripeRequest("/checkout/sessions", params);
  if (!stripeRes.ok) {
    return NextResponse.json({ error: "Stripe checkout failed", details: stripeRes.data }, { status: 502 });
  }

  return NextResponse.json({ ok: true, url: stripeRes.data.url });
}
