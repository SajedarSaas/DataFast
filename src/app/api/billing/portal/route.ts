import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { stripeRequest } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  if (!process.env.STRIPE_SECRET_KEY || !user.stripe_customer_id) {
    return NextResponse.json({
      ok: false,
      error: "No active Stripe customer linked yet. Upgrade via Checkout first or configure STRIPE_SECRET_KEY.",
    }, { status: 400 });
  }

  const stripeRes = await stripeRequest("/billing_portal/sessions", {
    customer: user.stripe_customer_id,
    return_url: `${appUrl}/dashboard`,
  });

  if (!stripeRes.ok) {
    return NextResponse.json({ error: "Failed to create billing portal session" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, url: stripeRes.data.url });
}
