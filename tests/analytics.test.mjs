import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("tracker.js exists and is under 5 KB", () => {
  const trackerPath = path.join(process.cwd(), "public", "tracker.js");
  assert.ok(fs.existsSync(trackerPath), "public/tracker.js should exist");
  const stats = fs.statSync(trackerPath);
  assert.ok(stats.size < 5120, `tracker.js should be < 5KB, got ${stats.size} bytes`);
});

test("llms.txt exists in public/", () => {
  const llmsPath = path.join(process.cwd(), "public", "llms.txt");
  assert.ok(fs.existsSync(llmsPath), "public/llms.txt should exist");
});

test("CLI and MCP server entrypoints exist", () => {
  assert.ok(fs.existsSync(path.join(process.cwd(), "packages", "cli", "bin", "naafahisab.mjs")));
  assert.ok(fs.existsSync(path.join(process.cwd(), "packages", "mcp-server", "index.mjs")));
});

test("API routes exist for collect, payments, webhooks, alerts, integrations, and account", () => {
  const routes = [
    "src/app/api/collect/route.ts",
    "src/app/api/payments/route.ts",
    "src/app/api/webhooks/[provider]/route.ts",
    "src/app/api/v1/analytics/route.ts",
    "src/app/api/v1/websites/route.ts",
    "src/app/api/v1/visitors/route.ts",
    "src/app/api/v1/funnels/route.ts",
    "src/app/api/v1/goals/route.ts",
    "src/app/api/v1/alerts/route.ts",
    "src/app/api/v1/integrations/route.ts",
    "src/app/api/v1/account/route.ts",
    "src/app/api/v1/api-keys/route.ts",
    "src/app/api/auth/google/route.ts",
    "src/app/api/auth/google/callback/route.ts",
    "src/app/api/auth/magic-link/route.ts",
    "src/app/api/auth/magic-link/verify/route.ts",
    "src/app/api/billing/checkout/route.ts",
    "src/app/api/billing/portal/route.ts",
    "src/app/api/billing/webhook/route.ts",
    "src/app/api/v1/mentions/route.ts",
    "src/app/api/v1/gsc/route.ts",
    "src/app/api/v1/import/plausible/route.ts",
    "src/app/api/openapi.json/route.ts",
    "src/app/api/v1/team/route.ts",
    "src/app/api/cron/rollup/route.ts",
  ];
  for (const r of routes) {
    assert.ok(fs.existsSync(path.join(process.cwd(), r)), `Missing route: ${r}`);
  }
});
