import crypto from "node:crypto";
import type { BillingInterval, PlanTier } from "./types";

export function getStripePriceId(plan: PlanTier, interval: BillingInterval): string | undefined {
  if (plan === "starter" && interval === "monthly") return process.env.STRIPE_STARTER_MONTHLY_PRICE_ID;
  if (plan === "starter" && interval === "yearly") return process.env.STRIPE_STARTER_YEARLY_PRICE_ID;
  if (plan === "growth" && interval === "monthly") return process.env.STRIPE_GROWTH_MONTHLY_PRICE_ID;
  if (plan === "growth" && interval === "yearly") return process.env.STRIPE_GROWTH_YEARLY_PRICE_ID;
  return undefined;
}

export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const [k, v] = kv.split("=");
      return [k, v];
    })
  );
  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1) return false;

  // Reject webhooks older than 5 minutes
  const ageSeconds = Math.floor(Date.now() / 1000) - Number(timestamp);
  if (Number.isNaN(ageSeconds) || Math.abs(ageSeconds) > 300) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");
  if (v1.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
}

export async function stripeRequest(
  endpoint: string,
  params: Record<string, string>
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return { ok: false, status: 503, data: { error: "STRIPE_SECRET_KEY not configured" } };
  }

  const res = await fetch(`https://api.stripe.com/v1${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });
  const data = (await res.json()) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}
