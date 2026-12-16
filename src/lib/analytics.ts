import { getDb } from "./db";
import { ensureSeeded } from "./seed";

export interface AnalyticsFilter {
  websiteId: string;
  period?: string;
  source?: string;
  country?: string;
  device?: string;
  page?: string;
  campaign?: string;
}

export function getPeriodRange(period = "30d"): {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  bucket: "hour" | "day" | "month";
} {
  const end = new Date();
  let ms = 30 * 86400 * 1000;
  let bucket: "hour" | "day" | "month" = "day";

  if (period === "today") {
    const start = new Date(end);
    start.setHours(0, 0, 0, 0);
    const diff = Math.max(end.getTime() - start.getTime(), 3600000);
    return {
      start,
      end,
      prevStart: new Date(start.getTime() - 86400000),
      prevEnd: new Date(end.getTime() - 86400000),
      bucket: "hour",
    };
  } else if (period === "24h") {
    ms = 86400 * 1000;
    bucket = "hour";
  } else if (period === "7d") {
    ms = 7 * 86400 * 1000;
    bucket = "day";
  } else if (period === "30d") {
    ms = 30 * 86400 * 1000;
    bucket = "day";
  } else if (period === "12m") {
    ms = 365 * 86400 * 1000;
    bucket = "month";
  }

  const start = new Date(end.getTime() - ms);
  const prevEnd = new Date(start.getTime());
  const prevStart = new Date(prevEnd.getTime() - ms);
  return { start, end, prevStart, prevEnd, bucket };
}

function buildSessionWhere(
  filter: AnalyticsFilter,
  startIso: string,
  endIso: string
): { sql: string; params: (string | number)[] } {
  const clauses = ["website_id = ?", "started_at >= ?", "started_at <= ?"];
  const params: (string | number)[] = [filter.websiteId, startIso, endIso];

  if (filter.source) {
    clauses.push("source = ?");
    params.push(filter.source);
  }
  if (filter.country) {
    clauses.push("country = ?");
    params.push(filter.country);
  }
  if (filter.device) {
    clauses.push("device = ?");
    params.push(filter.device);
  }
  if (filter.page) {
    clauses.push("entry_page = ?");
    params.push(filter.page);
  }
  if (filter.campaign) {
    clauses.push("campaign = ?");
    params.push(filter.campaign);
  }
  return { sql: clauses.join(" AND "), params };
}

function buildPaymentWhere(
  filter: AnalyticsFilter,
  startIso: string,
  endIso: string
): { sql: string; params: (string | number)[] } {
  const clauses = ["website_id = ?", "timestamp >= ?", "timestamp <= ?"];
  const params: (string | number)[] = [filter.websiteId, startIso, endIso];
  if (filter.source) {
    clauses.push("attributed_source = ?");
    params.push(filter.source);
  }
  if (filter.campaign) {
    clauses.push("attributed_campaign = ?");
    params.push(filter.campaign);
  }
  if (filter.page) {
    clauses.push("attributed_landing_page = ?");
    params.push(filter.page);
  }
  return { sql: clauses.join(" AND "), params };
}

export function getOverviewMetrics(filter: AnalyticsFilter) {
  ensureSeeded();
  const db = getDb();
  const { start, end, prevStart, prevEnd } = getPeriodRange(filter.period);

  const queryPeriod = (s: Date, e: Date) => {
    const sw = buildSessionWhere(filter, s.toISOString(), e.toISOString());
    const sess = db
      .prepare(
        `SELECT
           COUNT(DISTINCT visitor_id) as visitors,
           COUNT(*) as sessions,
           COALESCE(SUM(pageviews), 0) as pageviews,
           COALESCE(AVG(duration_seconds), 0) as avg_duration,
           COALESCE(AVG(bounced) * 100, 0) as bounce_rate
         FROM sessions WHERE ${sw.sql}`
      )
      .get(...sw.params) as {
      visitors: number;
      sessions: number;
      pageviews: number;
      avg_duration: number;
      bounce_rate: number;
    };

    const pw = buildPaymentWhere(filter, s.toISOString(), e.toISOString());
    const pay = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN type != 'refund' THEN amount ELSE 0 END), 0) as revenue,
           COALESCE(SUM(CASE WHEN type = 'refund' THEN amount ELSE 0 END), 0) as refunds,
           COALESCE(SUM(CASE WHEN type = 'renewal' THEN amount ELSE 0 END), 0) as renewal_revenue,
           COUNT(DISTINCT CASE WHEN type != 'refund' THEN visitor_id END) as paying_visitors,
           COUNT(CASE WHEN type != 'refund' THEN 1 END) as payment_count
         FROM payments WHERE ${pw.sql}`
      )
      .get(...pw.params) as {
      revenue: number;
      refunds: number;
      renewal_revenue: number;
      paying_visitors: number;
      payment_count: number;
    };

    const aiBots = db
      .prepare(
        `SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND is_ai_bot = 1 AND timestamp >= ? AND timestamp <= ?`
      )
      .get(filter.websiteId, s.toISOString(), e.toISOString()) as { cnt: number };

    const visitors = sess.visitors || 0;
    const revenue = Number((pay.revenue - pay.refunds).toFixed(2));
    const conversionRate = visitors > 0 ? Number(((pay.paying_visitors / visitors) * 100).toFixed(2)) : 0;
    const rpv = visitors > 0 ? Number((revenue / visitors).toFixed(2)) : 0;
    const aov = pay.payment_count > 0 ? Number((pay.revenue / pay.payment_count).toFixed(2)) : 0;

    return {
      visitors,
      sessions: sess.sessions || 0,
      pageviews: sess.pageviews || 0,
      revenue,
      refunds: Number(pay.refunds.toFixed(2)),
      renewal_revenue: Number(pay.renewal_revenue.toFixed(2)),
      new_revenue: Number((pay.revenue - pay.renewal_revenue).toFixed(2)),
      paying_visitors: pay.paying_visitors || 0,
      conversion_rate: conversionRate,
      revenue_per_visitor: rpv,
      aov,
      bounce_rate: Number((sess.bounce_rate || 0).toFixed(1)),
      avg_duration: Math.round(sess.avg_duration || 0),
      ai_bot_requests: aiBots.cnt || 0,
    };
  };

  const current = queryPeriod(start, end);
  const previous = queryPeriod(prevStart, prevEnd);

  const delta = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return Number((((curr - prev) / prev) * 100).toFixed(1));
  };

  return {
    current,
    previous,
    deltas: {
      visitors: delta(current.visitors, previous.visitors),
      sessions: delta(current.sessions, previous.sessions),
      pageviews: delta(current.pageviews, previous.pageviews),
      revenue: delta(current.revenue, previous.revenue),
      conversion_rate: delta(current.conversion_rate, previous.conversion_rate),
      revenue_per_visitor: delta(current.revenue_per_visitor, previous.revenue_per_visitor),
      bounce_rate: delta(current.bounce_rate, previous.bounce_rate),
    },
  };
}

export function getTimeSeries(filter: AnalyticsFilter) {
  ensureSeeded();
  const db = getDb();
  const { start, end, bucket } = getPeriodRange(filter.period);
  const sliceLen = bucket === "hour" ? 13 : bucket === "month" ? 7 : 10;

  const sw = buildSessionWhere(filter, start.toISOString(), end.toISOString());
  const sessRows = db
    .prepare(
      `SELECT substr(started_at, 1, ${sliceLen}) as bucket,
              COUNT(DISTINCT visitor_id) as visitors,
              COUNT(*) as sessions,
              COALESCE(SUM(pageviews), 0) as pageviews
       FROM sessions
       WHERE ${sw.sql}
       GROUP BY bucket
       ORDER BY bucket ASC`
    )
    .all(...sw.params) as { bucket: string; visitors: number; sessions: number; pageviews: number }[];

  const pw = buildPaymentWhere(filter, start.toISOString(), end.toISOString());
  const payRows = db
    .prepare(
      `SELECT substr(timestamp, 1, ${sliceLen}) as bucket,
              COALESCE(SUM(CASE WHEN type != 'refund' THEN amount ELSE -amount END), 0) as revenue
       FROM payments
       WHERE ${pw.sql}
       GROUP BY bucket
       ORDER BY bucket ASC`
    )
    .all(...pw.params) as { bucket: string; revenue: number }[];

  const map = new Map<string, { label: string; visitors: number; sessions: number; pageviews: number; revenue: number }>();

  for (const r of sessRows) {
    map.set(r.bucket, {
      label: r.bucket,
      visitors: r.visitors,
      sessions: r.sessions,
      pageviews: r.pageviews,
      revenue: 0,
    });
  }
  for (const p of payRows) {
    const existing = map.get(p.bucket) ?? {
      label: p.bucket,
      visitors: 0,
      sessions: 0,
      pageviews: 0,
      revenue: 0,
    };
    existing.revenue = Number(p.revenue.toFixed(2));
    map.set(p.bucket, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
}

export type BreakdownDimension =
  | "source"
  | "country"
  | "device"
  | "browser"
  | "os"
  | "entry_page"
  | "exit_page"
  | "campaign"
  | "hostname";

export function getBreakdown(filter: AnalyticsFilter, dimension: BreakdownDimension, limit = 12) {
  ensureSeeded();
  const db = getDb();
  const { start, end } = getPeriodRange(filter.period);
  const sw = buildSessionWhere(filter, start.toISOString(), end.toISOString());

  const colMap: Record<BreakdownDimension, string> = {
    source: "source",
    country: "country",
    device: "device",
    browser: "browser",
    os: "os",
    entry_page: "entry_page",
    exit_page: "exit_page",
    campaign: "campaign",
    hostname: "hostname",
  };
  const col = colMap[dimension] ?? "source";

  const rows = db
    .prepare(
      `SELECT
         COALESCE(NULLIF(s.${col}, ''), '(none)') as key_name,
         COUNT(DISTINCT s.visitor_id) as visitors,
         COUNT(*) as sessions,
         COALESCE(SUM(s.pageviews), 0) as pageviews,
         COALESCE((
           SELECT SUM(CASE WHEN p.type != 'refund' THEN p.amount ELSE -p.amount END)
           FROM payments p
           WHERE p.website_id = ?
             AND p.timestamp >= ?
             AND p.timestamp <= ?
             AND p.visitor_id IN (
               SELECT DISTINCT s2.visitor_id FROM sessions s2
               WHERE s2.website_id = ? AND s2.started_at >= ? AND s2.started_at <= ?
                 AND COALESCE(NULLIF(s2.${col}, ''), '(none)') = COALESCE(NULLIF(s.${col}, ''), '(none)')
             )
         ), 0) as revenue
       FROM sessions s
       WHERE ${sw.sql.replace(/\b(website_id|started_at|source|country|device|entry_page|campaign)\b/g, "s.$1")}
       GROUP BY key_name
       ORDER BY visitors DESC
       LIMIT ?`
    )
    .all(
      filter.websiteId,
      start.toISOString(),
      end.toISOString(),
      filter.websiteId,
      start.toISOString(),
      end.toISOString(),
      ...sw.params,
      limit
    ) as {
    key_name: string;
    visitors: number;
    sessions: number;
    pageviews: number;
    revenue: number;
  }[];

  return rows.map((r) => ({
    name: r.key_name,
    visitors: r.visitors,
    sessions: r.sessions,
    pageviews: r.pageviews,
    revenue: Number((r.revenue || 0).toFixed(2)),
    rpv: r.visitors > 0 ? Number(((r.revenue || 0) / r.visitors).toFixed(2)) : 0,
  }));
}

export function getOpportunityInsights(filter: AnalyticsFilter) {
  const sources = getBreakdown(filter, "source", 10);
  const pages = getBreakdown(filter, "entry_page", 10);
  const insights: {
    id: string;
    type: "opportunity" | "warning" | "win";
    title: string;
    description: string;
    metric: string;
  }[] = [];

  if (sources.length > 0) {
    const sortedByRpv = [...sources].sort((a, b) => b.rpv - a.rpv);
    const best = sortedByRpv[0];
    if (best && best.rpv > 0) {
      insights.push({
        id: "ins_top_channel",
        type: "opportunity",
        title: `Double down on ${best.name}`,
        description: `${best.name} generates $${best.rpv.toFixed(2)} per visitor — your highest-converting acquisition channel.`,
        metric: `$${best.rpv.toFixed(2)} RPV`,
      });
    }

    const highTrafficLowRpv = sources.find((s) => s.visitors > 40 && s.rpv < 1.0 && s.name !== best?.name);
    if (highTrafficLowRpv) {
      insights.push({
        id: "ins_low_rpv",
        type: "warning",
        title: `${highTrafficLowRpv.name} has low buyer intent`,
        description: `${highTrafficLowRpv.visitors} visitors arrived from ${highTrafficLowRpv.name} but only generated $${highTrafficLowRpv.rpv.toFixed(2)} RPV. Consider tailoring the landing page.`,
        metric: `$${highTrafficLowRpv.rpv.toFixed(2)} RPV`,
      });
    }
  }

  if (pages.length > 0) {
    const topPage = [...pages].sort((a, b) => b.revenue - a.revenue)[0];
    if (topPage && topPage.revenue > 0) {
      insights.push({
        id: "ins_top_page",
        type: "win",
        title: `${topPage.name} is your #1 revenue entry page`,
        description: `Visitors landing on ${topPage.name} contributed $${topPage.revenue.toLocaleString()} in attributed revenue.`,
        metric: `$${topPage.revenue.toLocaleString()}`,
      });
    }
  }

  return insights;
}

export function getRealtimeData(websiteId: string) {
  ensureSeeded();
  const db = getDb();
  const fiveMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();

  const activeVisitors = db
    .prepare(
      `SELECT v.id, v.first_source, v.country, v.city, v.device, v.browser, v.likely_to_buy_score, v.total_revenue, v.last_seen,
              (SELECT e.path FROM events e WHERE e.visitor_id = v.id ORDER BY e.timestamp DESC LIMIT 1) as current_page
       FROM visitors v
       WHERE v.website_id = ? AND v.last_seen >= ?
       ORDER BY v.last_seen DESC
       LIMIT 25`
    )
    .all(websiteId, fiveMinAgo);

  const recentPayments = db
    .prepare(
      `SELECT id, processor, amount, currency, type, customer_email, attributed_source, timestamp
       FROM payments
       WHERE website_id = ?
       ORDER BY timestamp DESC
       LIMIT 8`
    )
    .all(websiteId);

  return {
    active_count: activeVisitors.length,
    visitors: activeVisitors,
    recent_payments: recentPayments,
  };
}

export function getFunnelsWithStats(websiteId: string) {
  ensureSeeded();
  const db = getDb();
  const funnels = db.prepare("SELECT * FROM funnels WHERE website_id = ? ORDER BY created_at DESC").all(websiteId) as {
    id: string;
    website_id: string;
    name: string;
    steps_json: string;
    created_at: string;
  }[];

  return funnels.map((f) => {
    const steps = JSON.parse(f.steps_json) as { label: string; event_type: string; match: string }[];
    const stepResults = steps.map((step, idx) => {
      let count = 0;
      if (step.event_type === "pageview") {
        const row = db
          .prepare("SELECT COUNT(DISTINCT visitor_id) as cnt FROM events WHERE website_id = ? AND type = 'pageview' AND path = ?")
          .get(websiteId, step.match) as { cnt: number };
        count = row.cnt;
      } else if (step.event_type === "custom") {
        const row = db
          .prepare("SELECT COUNT(DISTINCT visitor_id) as cnt FROM events WHERE website_id = ? AND type = 'custom' AND name = ?")
          .get(websiteId, step.match) as { cnt: number };
        count = row.cnt;
      } else if (step.event_type === "payment") {
        const row = db
          .prepare("SELECT COUNT(DISTINCT visitor_id) as cnt FROM payments WHERE website_id = ? AND type != 'refund'")
          .get(websiteId) as { cnt: number };
        count = row.cnt;
      }
      return { ...step, step_number: idx + 1, count };
    });

    const firstCount = stepResults[0]?.count || 1;
    const enriched = stepResults.map((s, idx) => {
      const prevCount = idx === 0 ? s.count : stepResults[idx - 1].count || 1;
      return {
        ...s,
        conversion_from_start: Number(((s.count / firstCount) * 100).toFixed(1)),
        drop_off_pct: idx === 0 ? 0 : Number((100 - (s.count / prevCount) * 100).toFixed(1)),
      };
    });

    return {
      id: f.id,
      website_id: f.website_id,
      name: f.name,
      steps: enriched,
      created_at: f.created_at,
    };
  });
}

export function getGoalsWithStats(websiteId: string) {
  ensureSeeded();
  const db = getDb();
  const goals = db.prepare("SELECT * FROM goals WHERE website_id = ? ORDER BY created_at DESC").all(websiteId) as {
    id: string;
    website_id: string;
    name: string;
    type: string;
    match_rule: string;
    created_at: string;
  }[];

  return goals.map((g) => {
    let completions = 0;
    if (g.type === "custom_event") {
      const r = db
        .prepare("SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND type = 'custom' AND name = ?")
        .get(websiteId, g.match_rule) as { cnt: number };
      completions = r.cnt;
    } else if (g.type === "pageview") {
      const r = db
        .prepare("SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND type = 'pageview' AND path = ?")
        .get(websiteId, g.match_rule) as { cnt: number };
      completions = r.cnt;
    }
    return { ...g, completions };
  });
}
