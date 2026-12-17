import { NextResponse } from "next/server";
import { isPostgres, queryOne } from "@/lib/db";

export async function GET() {
  try {
    await queryOne("SELECT 1");
    return NextResponse.json({
      status: "ok",
      service: "naafahisab",
      database: isPostgres() ? "neon-postgres" : "sqlite",
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json({ status: "error", error: String(e) }, { status: 500 });
  }
}
