import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { getDb } from "./db";
import { ensureSeeded } from "./seed";
import type { User } from "./types";

const SESSION_COOKIE = "naafahisab_session";

function getSecret(): string {
  return process.env.NAAFAHISAB_SESSION_SECRET || "dev-secret-change-in-production";
}

export function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export interface SessionPayload {
  uid: string;
  email?: string;
  name?: string;
  provider?: "google" | "magic_link" | "demo";
}

export function signSessionToken(
  userId: string,
  meta?: { email?: string; name?: string; provider?: "google" | "magic_link" | "demo" }
): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, email: meta?.email, name: meta?.name, provider: meta?.provider, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed.uid === "string") {
      return {
        uid: parsed.uid,
        email: typeof parsed.email === "string" ? parsed.email : undefined,
        name: typeof parsed.name === "string" ? parsed.name : undefined,
        provider: parsed.provider,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSessionUser(req?: NextRequest): Promise<User | null> {
  ensureSeeded();
  const db = getDb();

  // 1. Check Bearer API Key
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      const hashed = hashApiKey(token);
      const keyRow = db
        .prepare("SELECT id, user_id FROM api_keys WHERE key_hash = ?")
        .get(hashed) as { id: string; user_id: string } | undefined;

      if (keyRow) {
        db.prepare("UPDATE api_keys SET last_used = ? WHERE id = ?").run(
          new Date().toISOString(),
          keyRow.id
        );
        const user = db.prepare("SELECT * FROM users WHERE id = ?").get(keyRow.user_id) as
          | User
          | undefined;
        return user ?? null;
      }
    }
  }

  // 2. Check Session Cookie
  let token: string | undefined;
  if (req) {
    token = req.cookies.get(SESSION_COOKIE)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE)?.value;
  }

  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;

  let user = db.prepare("SELECT * FROM users WHERE id = ?").get(verified.uid) as User | undefined;
  if (!user && verified.email) {
    // Re-hydrate user in this serverless instance's /tmp SQLite from the verified signed cookie
    user = upsertAuthUser(verified.email, verified.name, verified.provider || "google");
  }
  return user ?? null;
}

export function upsertAuthUser(
  email: string,
  name: string | undefined,
  provider: "google" | "magic_link" | "demo",
  referralCode?: string | null
): User {
  ensureSeeded();
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare("SELECT * FROM users WHERE email = ?").get(normalizedEmail) as
    | User
    | undefined;

  if (existing) {
    return existing;
  }

  const uid = `usr_${crypto.randomBytes(6).toString("hex")}`;
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 86400 * 1000).toISOString();
  const displayName = name?.trim() || normalizedEmail.split("@")[0];

  db.prepare(
    `INSERT INTO users (id, email, name, auth_provider, timezone, plan, billing_interval, event_limit, subscription_status, referral_code, trial_ends_at, created_at)
     VALUES (?, ?, ?, ?, 'UTC', 'starter', 'monthly', 10000, 'trialing', ?, ?, ?)`
  ).run(uid, normalizedEmail, displayName, provider, referralCode || null, trialEnd, now.toISOString());

  // Provision starter website
  const wsid = `ws_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    `INSERT INTO websites (id, user_id, name, domain, allowed_hostnames, timezone, currency, script_type, share_id, created_at)
     VALUES (?, ?, ?, ?, ?, 'UTC', 'USD', 'cookie', ?, ?)`
  ).run(
    wsid,
    uid,
    "My Website",
    "example.com",
    JSON.stringify(["example.com"]),
    `share_${crypto.randomBytes(6).toString("hex")}`,
    now.toISOString()
  );

  return db.prepare("SELECT * FROM users WHERE id = ?").get(uid) as unknown as User;
}

export function getRequestOrigin(req: NextRequest): string {
  const fwdHost = req.headers.get("x-forwarded-host");
  const fwdProto = req.headers.get("x-forwarded-proto") || "https";
  if (fwdHost) {
    return `${fwdProto}://${fwdHost}`.replace(/\/$/, "");
  }
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return new URL(req.url).origin.replace(/\/$/, "");
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
