import { NextRequest, NextResponse } from "next/server";
import { getRequestOrigin, SESSION_COOKIE_NAME, signSessionToken, upsertAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const appUrl = getRequestOrigin(req);
  const googleError = url.searchParams.get("error");
  if (googleError) {
    return NextResponse.redirect(`${appUrl}/signin?error=${encodeURIComponent(googleError)}`);
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const storedState = req.cookies.get("nh_oauth_state")?.value;

  if (!code || !state || !storedState || state !== storedState) {
    return NextResponse.redirect(`${appUrl}/signin?error=oauth_state_mismatch`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/signin?error=google_not_configured`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appUrl}/signin?error=oauth_token_exchange_failed`);
    }
    const tokenData = await tokenRes.json();

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileRes.ok) {
      return NextResponse.redirect(`${appUrl}/signin?error=oauth_profile_failed`);
    }
    const profile = await profileRes.json();
    if (!profile.email) {
      return NextResponse.redirect(`${appUrl}/signin?error=oauth_no_email`);
    }

    const referral = req.cookies.get("nh_ref")?.value || null;
    const user = await upsertAuthUser(profile.email, profile.name, "google", referral);
    const sessionToken = signSessionToken(user.id, {
      email: user.email,
      name: user.name,
      provider: "google",
    });

    const res = NextResponse.redirect(`${appUrl}/dashboard`);
    res.cookies.delete("nh_oauth_state");
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: appUrl.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.redirect(`${appUrl}/signin?error=oauth_error`);
  }
}
