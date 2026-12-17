import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, signSessionToken, upsertAuthUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { mode = "demo", email = "founder@naafahisab.com", name } = body;

  const user = await upsertAuthUser(
    email,
    name,
    mode === "google" ? "google" : mode === "magic_link" ? "magic_link" : "demo"
  );

  const token = signSessionToken(user.id, {
    email: user.email,
    name: user.name,
    provider: user.auth_provider,
  });
  const res = NextResponse.json({ ok: true, user });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
