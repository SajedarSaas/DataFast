#!/usr/bin/env node
/**
 * NaafaHisab CLI — Query analytics, visitors, and send server-side events.
 * Usage:
 *   NAAFAHISAB_API_KEY=nh_live_demo_key_2026 node packages/cli/bin/naafahisab.mjs overview --website ws_demo --period 30d
 */

const baseUrl = process.env.NAAFAHISAB_URL || "http://localhost:3000";
const apiKey = process.env.NAAFAHISAB_API_KEY || "nh_live_demo_key_2026";

const [, , cmd = "help", ...rest] = process.argv;

function getFlag(name, fallback) {
  const idx = rest.indexOf(`--${name}`);
  return idx !== -1 && rest[idx + 1] ? rest[idx + 1] : fallback;
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Error:", data);
    process.exit(1);
  }
  return data;
}

async function main() {
  const websiteId = getFlag("website", "ws_demo");
  const period = getFlag("period", "30d");

  if (cmd === "overview") {
    const data = await apiFetch(`/api/v1/analytics?websiteId=${websiteId}&period=${period}`);
    console.log(JSON.stringify(data.overview, null, 2));
  } else if (cmd === "visitors") {
    const q = getFlag("q", "");
    const data = await apiFetch(`/api/v1/visitors?websiteId=${websiteId}&q=${encodeURIComponent(q)}`);
    console.log(JSON.stringify(data.visitors, null, 2));
  } else if (cmd === "funnels") {
    const data = await apiFetch(`/api/v1/funnels?websiteId=${websiteId}`);
    console.log(JSON.stringify(data.funnels, null, 2));
  } else {
    console.log(`NaafaHisab CLI
Commands:
  overview   --website <id> --period <24h|7d|30d|12m>
  visitors   --website <id> --q <search>
  funnels    --website <id>
`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
