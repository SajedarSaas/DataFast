import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashApiKey } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: NextRequest) {
  ensureSeeded();
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashApiKey(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();

  const db = getDb();
  db.prepare(
    "INSERT INTO magic_link_tokens (token_hash, email, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(tokenHash, email, expiresAt, now.toISOString());

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  const verifyUrl = `${appUrl}/api/auth/magic-link/verify?token=${encodeURIComponent(rawToken)}`;

  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || "NaafaHisab <login@naafahisab.com>";

  if (resendKey) {
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [email],
        subject: "Sign in to NaafaHisab",
        html: `<p>Click the link below to sign in to NaafaHisab (expires in 15 minutes):</p>
               <p><a href="${verifyUrl}" style="display:inline-block;padding:12px 20px;background:#e16540;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold;">Sign in to NaafaHisab</a></p>
               <p>Or copy this URL: ${verifyUrl}</p>`,
      }),
    });

    if (!emailRes.ok) {
      return NextResponse.json({ error: "Failed to send magic link email via Resend" }, { status: 502 });
    }
    return NextResponse.json({ ok: true, sent: true });
  }

  // Local dev fallback when RESEND_API_KEY is not configured
  return NextResponse.json({
    ok: true,
    sent: false,
    dev_verify_url: verifyUrl,
    message: "RESEND_API_KEY not set — use the dev_verify_url to complete sign-in locally.",
  });
}
