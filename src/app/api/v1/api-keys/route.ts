import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { execute, queryAll } from "@/lib/db";
import { getSessionUser, hashApiKey } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await queryAll<Record<string, unknown>>(
    "SELECT id, name, key_prefix, scopes_json, last_used, created_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC",
    [user.id]
  );

  return NextResponse.json({
    api_keys: keys.map((k) => ({
      ...k,
      scopes: JSON.parse((k.scopes_json as string) || '["read"]'),
    })),
  });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { name = "API Key", scopes = ["read", "write"] } = body;

  const rawKey = `nh_live_${crypto.randomBytes(16).toString("hex")}`;
  const keyHash = hashApiKey(rawKey);
  const keyPrefix = `${rawKey.slice(0, 14)}...`;
  const id = `key_${crypto.randomBytes(5).toString("hex")}`;

  await execute(
    "INSERT INTO api_keys (id, user_id, name, key_hash, key_prefix, scopes_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, user.id, name, keyHash, keyPrefix, JSON.stringify(scopes), new Date().toISOString()]
  );

  return NextResponse.json({ ok: true, id, raw_key: rawKey, key_prefix: keyPrefix }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  await ensureSeeded();
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await execute("DELETE FROM api_keys WHERE id = ? AND user_id = ?", [id, user.id]);
  return NextResponse.json({ ok: true });
}
