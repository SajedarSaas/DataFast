import { NextRequest, NextResponse } from "next/server";
import { execute, queryOne } from "@/lib/db";
import { getRequestOrigin, hashApiKey, SESSION_COOKIE_NAME, signSessionToken, upsertAuthUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const url = new URL(req.url);
  const appUrl = getRequestOrigin(req);
  const token = url.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(`${appUrl}/signin?error=missing_token`);
  }

  const tokenHash = hashApiKey(token);
  const row = await queryOne<{ token_hash: string; email: string; expires_at: string; used_at: string | null }>(
    "SELECT * FROM magic_link_tokens WHERE token_hash = ?",
    [tokenHash]
  );

  if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.redirect(`${appUrl}/signin?error=invalid_or_expired_token`);
  }

  await execute("UPDATE magic_link_tokens SET used_at = ? WHERE token_hash = ?", [
    new Date().toISOString(),
    tokenHash,
  ]);

  const referral = req.cookies.get("nh_ref")?.value || null;
  const user = await upsertAuthUser(row.email, undefined, "magic_link", referral);
  const sessionToken = signSessionToken(user.id, {
    email: user.email,
    name: user.name,
    provider: "magic_link",
  });

  const res = NextResponse.redirect(`${appUrl}/dashboard`);
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
