import crypto from "node:crypto";
import { queryOne, withTransaction, type DbRunner } from "./db";

function hashKey(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const globalForSeed = globalThis as unknown as { __naafaSeedPromise?: Promise<void> };

async function insertBatch(
  tx: DbRunner,
  table: string,
  columns: string[],
  rows: unknown[][],
  chunkSize = 150
) {
  if (rows.length === 0) return;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const placeholderRow = `(${columns.map(() => "?").join(", ")})`;
    const sql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES ${chunk.map(() => placeholderRow).join(", ")} ON CONFLICT DO NOTHING`;
    const flatParams = chunk.flat();
    await tx.execute(sql, flatParams);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!globalForSeed.__naafaSeedPromise) {
    globalForSeed.__naafaSeedPromise = runSeed().catch((err) => {
      globalForSeed.__naafaSeedPromise = undefined;
      throw err;
    });
  }
  return globalForSeed.__naafaSeedPromise;
}

async function runSeed(): Promise<void> {
  const existing = await queryOne<{ id: string }>("SELECT id FROM users WHERE id = 'usr_demo'");
  if (existing) return;

  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 86400 * 1000).toISOString();
  const createdAt = new Date(now.getTime() - 45 * 86400 * 1000).toISOString();

  await withTransaction(async (tx) => {
    // 1. Demo User
    await tx.execute(
      `INSERT INTO users (id, email, name, auth_provider, timezone, plan, billing_interval, event_limit, trial_ends_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
      ["usr_demo", "founder@naafahisab.com", "Aarav Sharma", "demo", "UTC", "growth", "monthly", 100000, trialEnd, createdAt]
    );

    // 2. Demo Websites
    await tx.execute(
      `INSERT INTO websites (id, user_id, name, domain, allowed_hostnames, timezone, currency, script_type, excluded_ips, excluded_pages, pinned_periods, share_id, share_realtime, share_insights, widget_text, widget_color, verified_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
      [
        "ws_demo",
        "usr_demo",
        "NaafaHisab SaaS",
        "naafahisab.com",
        JSON.stringify(["naafahisab.com", "app.naafahisab.com", "checkout.naafahisab.com"]),
        "UTC",
        "USD",
        "cookie",
        "[]",
        "[]",
        JSON.stringify(["7d", "30d"]),
        "demo-public-share",
        1,
        1,
        "Powered by NaafaHisab",
        "#e16540",
        createdAt,
        createdAt,
      ]
    );

    await tx.execute(
      `INSERT INTO websites (id, user_id, name, domain, allowed_hostnames, timezone, currency, script_type, excluded_ips, excluded_pages, pinned_periods, share_id, share_realtime, share_insights, widget_text, widget_color, verified_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
      [
        "ws_boilerplate",
        "usr_demo",
        "ShipFast Kit",
        "shipkit.dev",
        JSON.stringify(["shipkit.dev"]),
        "UTC",
        "USD",
        "cookieless",
        "[]",
        "[]",
        JSON.stringify(["7d"]),
        "shipkit-share",
        1,
        1,
        "Verified by NaafaHisab",
        "#e78468",
        createdAt,
        createdAt,
      ]
    );

    // 3. API Key
    await tx.execute(
      `INSERT INTO api_keys (id, user_id, name, key_hash, key_prefix, scopes_json, last_used, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
      [
        "key_demo_1",
        "usr_demo",
        "Claude Code & CLI",
        hashKey("nh_live_demo_key_2026"),
        "nh_live_demo...",
        JSON.stringify(["read", "write", "visitors", "payments"]),
        now.toISOString(),
        createdAt,
      ]
    );

    // 4. Goals & Funnels
    const goals = [
      ["goal_1", "ws_demo", "Account Signup", "custom_event", "signup", createdAt],
      ["goal_2", "ws_demo", "Lead Magnet Download", "custom_event", "lead_magnet", createdAt],
      ["goal_3", "ws_demo", "Checkout Started", "custom_event", "checkout_started", createdAt],
      ["goal_4", "ws_demo", "Pricing Page Visit", "pageview", "/pricing", createdAt],
    ];
    await insertBatch(tx, "goals", ["id", "website_id", "name", "type", "match_rule", "created_at"], goals);

    await tx.execute(
      "INSERT INTO funnels (id, website_id, name, steps_json, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
      [
        "fun_1",
        "ws_demo",
        "Landing to Paid Customer",
        JSON.stringify([
          { label: "Landing Page", event_type: "pageview", match: "/" },
          { label: "Pricing Viewed", event_type: "pageview", match: "/pricing" },
          { label: "Signup Completed", event_type: "custom", match: "signup" },
          { label: "Payment Completed", event_type: "payment", match: "*" },
        ]),
        createdAt,
      ]
    );

    // 5. Integrations, Alerts, Team, Mentions
    await insertBatch(
      tx,
      "integrations",
      ["id", "website_id", "provider", "status", "metadata_json", "connected_at"],
      [
        ["int_1", "ws_demo", "stripe", "connected", JSON.stringify({ account: "acct_naafahisab_live", currency: "USD" }), createdAt],
        ["int_2", "ws_demo", "lemonsqueezy", "connected", JSON.stringify({ store: "NaafaHisab Digital" }), createdAt],
        ["int_3", "ws_demo", "gsc", "connected", JSON.stringify({ property: "sc-domain:naafahisab.com" }), createdAt],
      ]
    );

    await insertBatch(
      tx,
      "alerts",
      ["id", "website_id", "name", "condition", "channel", "target", "enabled", "created_at"],
      [
        ["alt_1", "ws_demo", "New Payment > $99", "payment.amount >= 99", "slack", "#revenue-wins", 1, createdAt],
        ["alt_2", "ws_demo", "Traffic Spike (2x hourly)", "visitors.hourly > 200", "email", "founder@naafahisab.com", 1, createdAt],
      ]
    );

    await insertBatch(
      tx,
      "team_members",
      ["id", "website_id", "email", "name", "role", "status", "created_at"],
      [
        ["tm_1", "ws_demo", "founder@naafahisab.com", "Aarav Sharma", "owner", "active", createdAt],
        ["tm_2", "ws_demo", "maya@naafahisab.com", "Maya Patel", "admin", "active", createdAt],
      ]
    );

    const mentionTs = new Date(now.getTime() - 2 * 86400000).toISOString();
    await insertBatch(
      tx,
      "social_mentions",
      ["id", "website_id", "platform", "author", "content", "url", "attributed_visits", "attributed_revenue", "timestamp"],
      [
        [
          "men_1",
          "ws_demo",
          "x",
          "@marc_builds",
          "Switched from GA4 to NaafaHisab yesterday — finally seeing which tweets actually drive Stripe checkouts.",
          "https://x.com/marc_builds/status/1891234",
          412,
          1480,
          mentionTs,
        ],
        [
          "men_2",
          "ws_demo",
          "reddit",
          "u/indie_saas_dev",
          "In r/SaaS: Using NaafaHisab for revenue attribution. Product Hunt traffic had clicks, but SEO + X drove 80% of LTV.",
          "https://reddit.com/r/SaaS/comments/demo123",
          265,
          890,
          mentionTs,
        ],
      ]
    );

    // 6. Generate 30 days of realistic Visitors, Sessions, Events, and Payments in batches
    const rand = seededRand(20261216);
    const channels = [
      { source: "X (Twitter)", medium: "social", campaign: "founder_launch", weight: 0.24, convRate: 0.068, avgOrder: 79 },
      { source: "Google", medium: "organic", campaign: "web_analytics", weight: 0.28, convRate: 0.045, avgOrder: 69 },
      { source: "Direct", medium: "none", campaign: "", weight: 0.22, convRate: 0.032, avgOrder: 49 },
      { source: "Product Hunt", medium: "referral", campaign: "ph_launch", weight: 0.12, convRate: 0.018, avgOrder: 39 },
      { source: "Reddit", medium: "social", campaign: "r_saas", weight: 0.08, convRate: 0.052, avgOrder: 79 },
      { source: "Newsletter", medium: "email", campaign: "indie_weekly", weight: 0.06, convRate: 0.085, avgOrder: 99 },
    ];
    const countries = [
      { country: "United States", region: "California", city: "San Francisco", w: 0.38 },
      { country: "United Kingdom", region: "England", city: "London", w: 0.14 },
      { country: "Germany", region: "Berlin", city: "Berlin", w: 0.11 },
      { country: "India", region: "Karnataka", city: "Bengaluru", w: 0.12 },
      { country: "Canada", region: "Ontario", city: "Toronto", w: 0.09 },
      { country: "France", region: "Ile-de-France", city: "Paris", w: 0.08 },
      { country: "Australia", region: "NSW", city: "Sydney", w: 0.08 },
    ];
    const devices = ["Desktop", "Desktop", "Desktop", "Mobile", "Tablet"];
    const browsers = ["Chrome", "Safari", "Firefox", "Edge", "Arc"];
    const osList = ["macOS", "Windows", "iOS", "Linux", "Android"];
    const pages = ["/", "/pricing", "/docs", "/blog/revenue-attribution", "/demo", "/changelog"];
    const names = [
      ["Liam Carter", "liam@acme.io"],
      ["Sofia Rossi", "sofia@studio.dev"],
      ["Kenji Sato", "kenji@kumo.jp"],
      ["Elena Vance", "elena@vance.co"],
      ["Noah Brooks", "noah@ship.it"],
      ["Priya Nair", "priya@fintech.in"],
      ["Lucas Meyer", "lucas@berlin.ai"],
    ];

    const pickWeighted = <T extends { weight?: number; w?: number }>(arr: T[]): T => {
      const r = rand();
      let acc = 0;
      for (const item of arr) {
        acc += item.weight ?? item.w ?? 0;
        if (r <= acc) return item;
      }
      return arr[arr.length - 1];
    };

    const visitorRows: unknown[][] = [];
    const sessionRows: unknown[][] = [];
    const eventRows: unknown[][] = [];
    const paymentRows: unknown[][] = [];

    let visitorCounter = 1;
    let sessionCounter = 1;
    let eventCounter = 1;
    let paymentCounter = 1;

    for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
      const dailyVisitors = 26 + Math.floor(rand() * 20) + (dayOffset < 5 ? 8 : 0);
      for (let i = 0; i < dailyVisitors; i++) {
        const ch = pickWeighted(channels);
        const geo = pickWeighted(countries);
        const device = devices[Math.floor(rand() * devices.length)];
        const browser = browsers[Math.floor(rand() * browsers.length)];
        const os = osList[Math.floor(rand() * osList.length)];
        const landing = rand() < 0.55 ? "/" : pages[Math.floor(rand() * pages.length)];

        const minutesAgo =
          dayOffset === 0 && i < 6 ? Math.floor(rand() * 4) : dayOffset * 1440 + Math.floor(rand() * 1400);
        const ts = new Date(now.getTime() - minutesAgo * 60000);
        const tsIso = ts.toISOString();

        const vid = `vis_${visitorCounter++}`;
        const sid = `ses_${sessionCounter++}`;
        const pvCount = rand() < 0.28 ? 1 : 2 + Math.floor(rand() * 4);
        const duration = pvCount === 1 ? 12 : 45 + Math.floor(rand() * 320);
        const endedIso = new Date(ts.getTime() + duration * 1000).toISOString();

        const willBuy = rand() < ch.convRate;
        const willSignup = willBuy || rand() < 0.18;
        const willPricing = willBuy || pvCount >= 2 || rand() < 0.4;
        const identity = willSignup ? names[Math.floor(rand() * names.length)] : null;
        const paymentAmount = willBuy ? ch.avgOrder + (rand() > 0.5 ? 20 : 0) : 0;
        const likelyScore = willBuy
          ? 85 + Math.floor(rand() * 15)
          : willPricing
          ? 55 + Math.floor(rand() * 30)
          : 15 + Math.floor(rand() * 35);

        visitorRows.push([
          vid,
          "ws_demo",
          tsIso,
          endedIso,
          ch.source,
          ch.source === "Direct" ? "" : `https://${ch.source.toLowerCase().replace(/[^a-z]/g, "")}.com`,
          landing,
          ch.source,
          identity ? `u_${vid}` : null,
          identity ? identity[0] : null,
          identity ? identity[1] : null,
          geo.country,
          geo.region,
          geo.city,
          device,
          browser,
          os,
          paymentAmount,
          likelyScore,
        ]);

        const exitPage = willBuy ? "/checkout" : willPricing ? "/pricing" : landing;
        sessionRows.push([
          sid,
          "ws_demo",
          vid,
          tsIso,
          endedIso,
          ch.source,
          ch.medium,
          ch.campaign,
          ch.source === "Direct" ? "" : `https://${ch.source.toLowerCase().replace(/[^a-z]/g, "")}.com`,
          "naafahisab.com",
          landing,
          exitPage,
          device,
          browser,
          os,
          geo.country,
          geo.region,
          geo.city,
          pvCount,
          duration,
          pvCount === 1 ? 1 : 0,
        ]);

        eventRows.push([
          `evt_${eventCounter++}`,
          "ws_demo",
          sid,
          vid,
          "pageview",
          "pageview",
          `https://naafahisab.com${landing}`,
          landing,
          "{}",
          0,
          null,
          tsIso,
        ]);

        if (willPricing && landing !== "/pricing") {
          eventRows.push([
            `evt_${eventCounter++}`,
            "ws_demo",
            sid,
            vid,
            "pageview",
            "pageview",
            "https://naafahisab.com/pricing",
            "/pricing",
            "{}",
            0,
            null,
            new Date(ts.getTime() + 18000).toISOString(),
          ]);
        }

        if (willSignup) {
          eventRows.push([
            `evt_${eventCounter++}`,
            "ws_demo",
            sid,
            vid,
            "custom",
            "signup",
            "https://naafahisab.com/signin",
            "/signin",
            JSON.stringify({ plan: paymentAmount >= 79 ? "growth" : "starter" }),
            0,
            null,
            new Date(ts.getTime() + 35000).toISOString(),
          ]);
        }

        if (willBuy) {
          eventRows.push([
            `evt_${eventCounter++}`,
            "ws_demo",
            sid,
            vid,
            "custom",
            "checkout_started",
            "https://naafahisab.com/checkout",
            "/checkout",
            JSON.stringify({ processor: "stripe" }),
            0,
            null,
            new Date(ts.getTime() + 48000).toISOString(),
          ]);

          const processors = ["stripe", "stripe", "stripe", "lemonsqueezy", "polar"];
          const proc = processors[Math.floor(rand() * processors.length)];
          paymentRows.push([
            `pay_${paymentCounter++}`,
            "ws_demo",
            vid,
            proc,
            paymentAmount,
            "USD",
            rand() < 0.25 ? "renewal" : "subscription",
            `cus_${vid}`,
            identity ? identity[1] : `customer_${vid}@example.com`,
            ch.source,
            ch.campaign,
            landing,
            new Date(ts.getTime() + 62000).toISOString(),
          ]);
        }
      }

      const aiBots = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];
      for (let b = 0; b < 3; b++) {
        const bot = aiBots[Math.floor(rand() * aiBots.length)];
        const botTs = new Date(now.getTime() - dayOffset * 86400000 - Math.floor(rand() * 3600000)).toISOString();
        eventRows.push([
          `evt_${eventCounter++}`,
          "ws_demo",
          `ses_bot_${dayOffset}_${b}`,
          `vis_bot_${dayOffset}_${b}`,
          "pageview",
          "ai_bot_crawl",
          "https://naafahisab.com/llms.txt",
          "/llms.txt",
          JSON.stringify({ bot }),
          1,
          bot,
          botTs,
        ]);
      }
    }

    await insertBatch(
      tx,
      "visitors",
      [
        "id",
        "website_id",
        "first_seen",
        "last_seen",
        "first_source",
        "first_referrer",
        "first_landing_page",
        "last_source",
        "identified_user_id",
        "identified_name",
        "identified_email",
        "country",
        "region",
        "city",
        "device",
        "browser",
        "os",
        "total_revenue",
        "likely_to_buy_score",
      ],
      visitorRows
    );

    await insertBatch(
      tx,
      "sessions",
      [
        "id",
        "website_id",
        "visitor_id",
        "started_at",
        "ended_at",
        "source",
        "medium",
        "campaign",
        "referrer",
        "hostname",
        "entry_page",
        "exit_page",
        "device",
        "browser",
        "os",
        "country",
        "region",
        "city",
        "pageviews",
        "duration_seconds",
        "bounced",
      ],
      sessionRows
    );

    await insertBatch(
      tx,
      "events",
      ["id", "website_id", "session_id", "visitor_id", "type", "name", "url", "path", "properties_json", "is_ai_bot", "bot_name", "timestamp"],
      eventRows
    );

    await insertBatch(
      tx,
      "payments",
      [
        "id",
        "website_id",
        "visitor_id",
        "processor",
        "amount",
        "currency",
        "type",
        "customer_id",
        "customer_email",
        "attributed_source",
        "attributed_campaign",
        "attributed_landing_page",
        "timestamp",
      ],
      paymentRows
    );
  });
}
