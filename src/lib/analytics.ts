import { queryAll, queryOne } from "./db";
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

export async function getOverviewMetrics(filter: AnalyticsFilter) {
  await ensureSeeded();
  const { start, end, prevStart, prevEnd } = getPeriodRange(filter.period);

  const queryPeriod = async (s: Date, e: Date) => {
    const sw = buildSessionWhere(filter, s.toISOString(), e.toISOString());
    const sess = await queryOne<{
      visitors: number | string;
      sessions: number | string;
      pageviews: number | string;
      avg_duration: number | string;
      bounce_rate: number | string;
    }>(
      `SELECT
         COUNT(DISTINCT visitor_id) as visitors,
         COUNT(*) as sessions,
         COALESCE(SUM(pageviews), 0) as pageviews,
         COALESCE(AVG(duration_seconds), 0) as avg_duration,
         COALESCE(AVG(bounced) * 100, 0) as bounce_rate
       FROM sessions WHERE ${sw.sql}`,
      sw.params
    );

    const pw = buildPaymentWhere(filter, s.toISOString(), e.toISOString());
    const pay = await queryOne<{
      revenue: number | string;
      refunds: number | string;
      renewal_revenue: number | string;
      paying_visitors: number | string;
      payment_count: number | string;
    }>(
      `SELECT
         COALESCE(SUM(CASE WHEN type != 'refund' THEN amount ELSE 0 END), 0) as revenue,
         COALESCE(SUM(CASE WHEN type = 'refund' THEN amount ELSE 0 END), 0) as refunds,
         COALESCE(SUM(CASE WHEN type = 'renewal' THEN amount ELSE 0 END), 0) as renewal_revenue,
         COUNT(DISTINCT CASE WHEN type != 'refund' THEN visitor_id END) as paying_visitors,
         COUNT(CASE WHEN type != 'refund' THEN 1 END) as payment_count
       FROM payments WHERE ${pw.sql}`,
      pw.params
    );

    const aiBots = await queryOne<{ cnt: number | string }>(
      `SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND is_ai_bot = 1 AND timestamp >= ? AND timestamp <= ?`,
      [filter.websiteId, s.toISOString(), e.toISOString()]
    );

    const visitors = Number(sess?.visitors || 0);
    const revGross = Number(pay?.revenue || 0);
    const refunds = Number(pay?.refunds || 0);
    const renewalRev = Number(pay?.renewal_revenue || 0);
    const payingVisitors = Number(pay?.paying_visitors || 0);
    const paymentCount = Number(pay?.payment_count || 0);

    const revenue = Number((revGross - refunds).toFixed(2));
    const conversionRate = visitors > 0 ? Number(((payingVisitors / visitors) * 100).toFixed(2)) : 0;
    const rpv = visitors > 0 ? Number((revenue / visitors).toFixed(2)) : 0;
    const aov = paymentCount > 0 ? Number((revGross / paymentCount).toFixed(2)) : 0;

    return {
      visitors,
      sessions: Number(sess?.sessions || 0),
      pageviews: Number(sess?.pageviews || 0),
      revenue,
      refunds: Number(refunds.toFixed(2)),
      renewal_revenue: Number(renewalRev.toFixed(2)),
      new_revenue: Number((revGross - renewalRev).toFixed(2)),
      paying_visitors: payingVisitors,
      conversion_rate: conversionRate,
      revenue_per_visitor: rpv,
      aov,
      bounce_rate: Number(Number(sess?.bounce_rate || 0).toFixed(1)),
      avg_duration: Math.round(Number(sess?.avg_duration || 0)),
      ai_bot_requests: Number(aiBots?.cnt || 0),
    };
  };

  const [current, previous] = await Promise.all([queryPeriod(start, end), queryPeriod(prevStart, prevEnd)]);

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

export async function getTimeSeries(filter: AnalyticsFilter) {
  await ensureSeeded();
  const { start, end, bucket } = getPeriodRange(filter.period);
  const sliceLen = bucket === "hour" ? 13 : bucket === "month" ? 7 : 10;

  const sw = buildSessionWhere(filter, start.toISOString(), end.toISOString());
  const sessRows = await queryAll<{
    bucket: string;
    visitors: number | string;
    sessions: number | string;
    pageviews: number | string;
  }>(
    `SELECT SUBSTR(CAST(started_at AS TEXT), 1, ${sliceLen}) as bucket,
            COUNT(DISTINCT visitor_id) as visitors,
            COUNT(*) as sessions,
            COALESCE(SUM(pageviews), 0) as pageviews
     FROM sessions
     WHERE ${sw.sql}
     GROUP BY bucket
     ORDER BY bucket ASC`,
    sw.params
  );

  const pw = buildPaymentWhere(filter, start.toISOString(), end.toISOString());
  const payRows = await queryAll<{ bucket: string; revenue: number | string }>(
    `SELECT SUBSTR(CAST(timestamp AS TEXT), 1, ${sliceLen}) as bucket,
            COALESCE(SUM(CASE WHEN type != 'refund' THEN amount ELSE -amount END), 0) as revenue
     FROM payments
     WHERE ${pw.sql}
     GROUP BY bucket
     ORDER BY bucket ASC`,
    pw.params
  );

  const map = new Map<string, { label: string; visitors: number; sessions: number; pageviews: number; revenue: number }>();

  for (const r of sessRows) {
    map.set(r.bucket, {
      label: r.bucket,
      visitors: Number(r.visitors),
      sessions: Number(r.sessions),
      pageviews: Number(r.pageviews),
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
    existing.revenue = Number(Number(p.revenue).toFixed(2));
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

export async function getBreakdown(filter: AnalyticsFilter, dimension: BreakdownDimension, limit = 12) {
  await ensureSeeded();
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

  const startIso = start.toISOString();
  const endIso = end.toISOString();

  const [rows, revRows] = await Promise.all([
    queryAll<{
      key_name: string;
      visitors: number | string;
      sessions: number | string;
      pageviews: number | string;
    }>(
      `SELECT
         COALESCE(NULLIF(${col}, ''), '(none)') as key_name,
         COUNT(DISTINCT visitor_id) as visitors,
         COUNT(*) as sessions,
         COALESCE(SUM(pageviews), 0) as pageviews
       FROM sessions
       WHERE ${sw.sql}
       GROUP BY COALESCE(NULLIF(${col}, ''), '(none)')
       ORDER BY visitors DESC
       LIMIT ?`,
      [...sw.params, limit]
    ),
    queryAll<{ key_name: string; revenue: number | string }>(
      `SELECT
         COALESCE(NULLIF(s.${col}, ''), '(none)') as key_name,
         COALESCE(SUM(CASE WHEN p.type != 'refund' THEN p.amount ELSE -p.amount END), 0) as revenue
       FROM payments p
       JOIN (
         SELECT DISTINCT visitor_id, ${col}
         FROM sessions
         WHERE ${sw.sql}
       ) s ON p.visitor_id = s.visitor_id
       WHERE p.website_id = ? AND p.timestamp >= ? AND p.timestamp <= ?
       GROUP BY COALESCE(NULLIF(s.${col}, ''), '(none)')`,
      [...sw.params, filter.websiteId, startIso, endIso]
    ),
  ]);

  const revMap = new Map<string, number>();
  for (const rv of revRows) {
    revMap.set(rv.key_name, Number(Number(rv.revenue || 0).toFixed(2)));
  }

  return rows.map((r) => {
    const visitors = Number(r.visitors || 0);
    const revenue = revMap.get(r.key_name) ?? 0;
    return {
      name: r.key_name,
      visitors,
      sessions: Number(r.sessions || 0),
      pageviews: Number(r.pageviews || 0),
      revenue,
      rpv: visitors > 0 ? Number((revenue / visitors).toFixed(2)) : 0,
    };
  });
}

export async function getOpportunityInsights(filter: AnalyticsFilter) {
  const [sources, pages] = await Promise.all([
    getBreakdown(filter, "source", 10),
    getBreakdown(filter, "entry_page", 10),
  ]);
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

export async function getRealtimeData(websiteId: string) {
  await ensureSeeded();
  const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();

  const [activeVisitors, recentPayments] = await Promise.all([
    queryAll(
      `SELECT v.id, v.first_source, v.country, v.city, v.device, v.browser, v.likely_to_buy_score, v.total_revenue, v.last_seen,
              (SELECT e.path FROM events e WHERE e.visitor_id = v.id ORDER BY e.timestamp DESC LIMIT 1) as current_page
       FROM visitors v
       WHERE v.website_id = ? AND v.last_seen >= ?
       ORDER BY v.last_seen DESC
       LIMIT 25`,
      [websiteId, fifteenMinAgo]
    ),
    queryAll(
      `SELECT id, processor, amount, currency, type, customer_email, attributed_source, timestamp
       FROM payments
       WHERE website_id = ?
       ORDER BY timestamp DESC
       LIMIT 8`,
      [websiteId]
    ),
  ]);

  return {
    active_count: activeVisitors.length,
    visitors: activeVisitors,
    recent_payments: recentPayments,
  };
}

export async function getFunnelsWithStats(websiteId: string) {
  await ensureSeeded();
  const funnels = await queryAll<{
    id: string;
    website_id: string;
    name: string;
    steps_json: string;
    created_at: string;
  }>("SELECT * FROM funnels WHERE website_id = ? ORDER BY created_at DESC", [websiteId]);

  const results = [];
  for (const f of funnels) {
    const steps = JSON.parse(f.steps_json) as { label: string; event_type: string; match: string }[];
    const stepResults: { label: string; event_type: string; match: string; step_number: number; count: number }[] = [];
    for (let idx = 0; idx < steps.length; idx++) {
      const step = steps[idx];
      let count = 0;
      if (step.event_type === "pageview") {
        const row = await queryOne<{ cnt: number | string }>(
          "SELECT COUNT(DISTINCT visitor_id) as cnt FROM events WHERE website_id = ? AND type = 'pageview' AND path = ?",
          [websiteId, step.match]
        );
        count = Number(row?.cnt || 0);
      } else if (step.event_type === "custom") {
        const row = await queryOne<{ cnt: number | string }>(
          "SELECT COUNT(DISTINCT visitor_id) as cnt FROM events WHERE website_id = ? AND type = 'custom' AND name = ?",
          [websiteId, step.match]
        );
        count = Number(row?.cnt || 0);
      } else if (step.event_type === "payment") {
        const row = await queryOne<{ cnt: number | string }>(
          "SELECT COUNT(DISTINCT visitor_id) as cnt FROM payments WHERE website_id = ? AND type != 'refund'",
          [websiteId]
        );
        count = Number(row?.cnt || 0);
      }
      stepResults.push({ ...step, step_number: idx + 1, count });
    }

    const firstCount = stepResults[0]?.count || 1;
    const enriched = stepResults.map((s, idx) => {
      const prevCount = idx === 0 ? s.count : stepResults[idx - 1].count || 1;
      return {
        ...s,
        conversion_from_start: Number(((s.count / firstCount) * 100).toFixed(1)),
        drop_off_pct: idx === 0 ? 0 : Number((100 - (s.count / prevCount) * 100).toFixed(1)),
      };
    });

    results.push({
      id: f.id,
      website_id: f.website_id,
      name: f.name,
      steps: enriched,
      created_at: f.created_at,
    });
  }

  return results;
}

export async function getGoalsWithStats(websiteId: string) {
  await ensureSeeded();
  const goals = await queryAll<{
    id: string;
    website_id: string;
    name: string;
    type: string;
    match_rule: string;
    created_at: string;
  }>("SELECT * FROM goals WHERE website_id = ? ORDER BY created_at DESC", [websiteId]);

  return Promise.all(
    goals.map(async (g) => {
      let completions = 0;
      if (g.type === "custom_event") {
        const r = await queryOne<{ cnt: number | string }>(
          "SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND type = 'custom' AND name = ?",
          [websiteId, g.match_rule]
        );
        completions = Number(r?.cnt || 0);
      } else if (g.type === "pageview") {
        const r = await queryOne<{ cnt: number | string }>(
          "SELECT COUNT(*) as cnt FROM events WHERE website_id = ? AND type = 'pageview' AND path = ?",
          [websiteId, g.match_rule]
        );
        completions = Number(r?.cnt || 0);
      }
      return { ...g, completions };
    })
  );
}
