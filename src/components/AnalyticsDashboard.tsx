"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  DollarSign,
  Users,
  TrendingUp,
  Activity,
  Sparkles,
  Globe,
  Monitor,
  Pin,
  Plus,
  Copy,
  Check,
  Key,
  Share2,
  X,
  RefreshCw,
  LogOut,
  Search,
  Moon,
  Sun,
} from "lucide-react";

interface OverviewData {
  current: {
    visitors: number;
    sessions: number;
    pageviews: number;
    revenue: number;
    refunds: number;
    renewal_revenue: number;
    new_revenue: number;
    paying_visitors: number;
    conversion_rate: number;
    revenue_per_visitor: number;
    aov: number;
    bounce_rate: number;
    avg_duration: number;
    ai_bot_requests: number;
  };
  deltas: Record<string, number>;
}

interface BreakdownRow {
  name: string;
  visitors: number;
  sessions: number;
  pageviews: number;
  revenue: number;
  rpv: number;
}

interface TimePoint {
  label: string;
  visitors: number;
  revenue: number;
}

interface AnalyticsPayload {
  websiteId: string;
  period: string;
  quota_exceeded?: boolean;
  overview: OverviewData;
  timeseries: TimePoint[];
  breakdowns: {
    sources: BreakdownRow[];
    pages: BreakdownRow[];
    countries: BreakdownRow[];
    devices: BreakdownRow[];
    browsers: BreakdownRow[];
    campaigns: BreakdownRow[];
  };
  insights: { id: string; type: string; title: string; description: string; metric: string }[];
  realtime: {
    active_count: number;
    visitors: {
      id: string;
      first_source: string;
      country: string;
      city: string;
      device: string;
      browser: string;
      likely_to_buy_score: number;
      total_revenue: number;
      current_page: string;
      last_seen: string;
    }[];
    recent_payments: {
      id: string;
      processor: string;
      amount: number;
      customer_email: string;
      attributed_source: string;
      timestamp: string;
    }[];
  };
  funnels: {
    id: string;
    name: string;
    steps: { label: string; count: number; conversion_from_start: number; drop_off_pct: number }[];
  }[];
  goals: { id: string; name: string; type: string; match_rule: string; completions: number }[];
}

interface WebsiteItem {
  id: string;
  name: string;
  domain: string;
  script_type: string;
  pinned_periods: string[];
  share_id: string | null;
  verified_at: string | null;
}

interface VisitorRow {
  id: string;
  first_source: string;
  first_landing_page: string;
  identified_name: string | null;
  identified_email: string | null;
  country: string;
  device: string;
  total_revenue: number;
  likely_to_buy_score: number;
  last_seen: string;
}

export function AnalyticsDashboard({
  mode,
  shareId,
  initialRealtime = false,
  initialInsights = true,
}: {
  mode: "demo" | "auth" | "share";
  shareId?: string;
  initialRealtime?: boolean;
  initialInsights?: boolean;
}) {
  const [dark, setDark] = useState(false);
  const [websites, setWebsites] = useState<WebsiteItem[]>([]);
  const [websiteId, setWebsiteId] = useState("ws_demo");
  const [period, setPeriod] = useState("30d");
  const [pinnedPeriods, setPinnedPeriods] = useState<string[]>(["7d", "30d"]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<"overview" | "funnels" | "visitors" | "realtime" | "settings">(
    initialRealtime ? "realtime" : "overview"
  );
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  // Visitors & Journeys
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [visitorQuery, setVisitorQuery] = useState("");
  const [selectedJourney, setSelectedJourney] = useState<{
    visitor: VisitorRow;
    events: { id: string; type: string; name: string; path: string; timestamp: string }[];
    payments: { id: string; processor: string; amount: number; timestamp: string }[];
  } | null>(null);

  // Auth / Settings modals
  const [showAddSite, setShowAddSite] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const [newSiteDomain, setNewSiteDomain] = useState("");
  const [addSiteError, setAddSiteError] = useState("");
  const [apiKeys, setApiKeys] = useState<{ id: string; name: string; key_prefix: string; last_used: string | null }[]>([]);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Goals, Funnels, Alerts & Integrations state
  const [goalName, setGoalName] = useState("");
  const [goalType, setGoalType] = useState<"custom_event" | "pageview">("custom_event");
  const [goalRule, setGoalRule] = useState("");
  const [funnelName, setFunnelName] = useState("");
  const [funnelStepsText, setFunnelStepsText] = useState("/, /pricing, signup");
  const [alerts, setAlerts] = useState<{ id: string; name: string; condition: string; channel: string; target: string }[]>([]);
  const [alertName, setAlertName] = useState("");
  const [alertTarget, setAlertTarget] = useState("#revenue-wins");
  const [integrations, setIntegrations] = useState<{ provider: string; status: string }[]>([]);
  const [accountUser, setAccountUser] = useState<{
    email: string;
    plan: string;
    event_limit: number;
    events_used_month: number;
    subscription_status: string;
  } | null>(null);
  const [billingMsg, setBillingMsg] = useState("");
  const [mentions, setMentions] = useState<
    { id: string; platform: string; author: string; content: string; attributed_visits: number; attributed_revenue: number }[]
  >([]);
  const [gscKeywords, setGscKeywords] = useState<
    { keyword: string; clicks: number; impressions: number; ctr: number; position: number; estimated_revenue: number }[]
  >([]);
  const [importMsg, setImportMsg] = useState("");
  const [teamMembers, setTeamMembers] = useState<
    { id: string; email: string; name: string; role: string; status: string }[]
  >([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "viewer">("viewer");
  const [excludedIpsText, setExcludedIpsText] = useState("");
  const [excludedPagesText, setExcludedPagesText] = useState("");
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");
  const [envStatus, setEnvStatus] = useState<Record<string, boolean>>({});
  const [mentionAuthor, setMentionAuthor] = useState("");
  const [mentionPlatform, setMentionPlatform] = useState<"x" | "reddit">("x");
  const [mentionContent, setMentionContent] = useState("");
  const [mentionRev, setMentionRev] = useState("0");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ period });
      if (mode === "share" && shareId) {
        params.set("shareId", shareId);
      } else {
        params.set("websiteId", websiteId);
      }
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      const res = await fetch(`/api/v1/analytics?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        const wid = json.websiteId || websiteId;
        fetch(`/api/v1/mentions?websiteId=${wid}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.mentions) setMentions(d.mentions);
          });
        fetch(`/api/v1/gsc?websiteId=${wid}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.keywords) setGscKeywords(d.keywords);
          });
      }
    } finally {
      setLoading(false);
    }
  }, [websiteId, period, filters, mode, shareId]);

  useEffect(() => {
    if (mode === "auth") {
      fetch("/api/v1/websites")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.websites?.length) {
            setWebsites(d.websites);
            setWebsiteId(d.websites[0].id);
            setPinnedPeriods(d.websites[0].pinned_periods || ["7d", "30d"]);
          }
        });
      fetch("/api/v1/api-keys")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.api_keys) setApiKeys(d.api_keys);
        });
      fetch("/api/auth/session")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.user) setAccountUser(d.user);
        });
    }
  }, [mode]);

  useEffect(() => {
    if (mode === "auth" && websiteId) {
      fetch(`/api/v1/alerts?websiteId=${websiteId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.alerts) setAlerts(d.alerts);
        });
      fetch(`/api/v1/integrations?websiteId=${websiteId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.integrations) setIntegrations(d.integrations);
          if (d?.env_status) setEnvStatus(d.env_status);
        });
      fetch(`/api/v1/team?websiteId=${websiteId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.members) setTeamMembers(d.members);
        });
    }
  }, [mode, websiteId]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    if (tab === "visitors") {
      const params = new URLSearchParams({ websiteId: data?.websiteId || websiteId, q: visitorQuery });
      fetch(`/api/v1/visitors?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.visitors) setVisitors(d.visitors);
        });
    }
  }, [tab, visitorQuery, websiteId, data?.websiteId]);

  const toggleFilter = (key: string, val: string) => {
    setFilters((prev) => {
      if (prev[key] === val) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: val };
    });
  };

  const togglePinPeriod = async (p: string) => {
    const next = pinnedPeriods.includes(p) ? pinnedPeriods.filter((x) => x !== p) : [...pinnedPeriods, p];
    setPinnedPeriods(next);
    if (mode === "auth") {
      await fetch("/api/v1/websites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: websiteId, pinned_periods: next }),
      });
    }
  };

  const simulateTestEvent = async () => {
    await fetch("/api/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        website_id: websiteId,
        type: "pageview",
        name: "pageview",
        path: "/pricing",
        url: "https://naafahisab.com/pricing",
        utm_source: "X (Twitter)",
      }),
    });
    await loadAnalytics();
  };

  const simulatePayment = async () => {
    const collectRes = await fetch("/api/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        website_id: websiteId,
        type: "pageview",
        path: "/pricing",
        utm_source: "X (Twitter)",
      }),
    });
    const collectData = await collectRes.json();
    await fetch("/api/webhooks/stripe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: {
          object: {
            amount_total: 7900,
            customer_email: "buyer@indie.dev",
            metadata: {
              website_id: websiteId,
              naafahisab_visitor_id: collectData.visitor_id,
            },
          },
        },
      }),
    });
    await loadAnalytics();
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalRule) return;
    const res = await fetch("/api/v1/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ website_id: websiteId, name: goalName, type: goalType, match_rule: goalRule }),
    });
    if (res.ok) {
      setGoalName("");
      setGoalRule("");
      await loadAnalytics();
    }
  };

  const handleCreateFunnel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!funnelName) return;
    const steps = funnelStepsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ({
        label: s,
        event_type: s.startsWith("/") ? "pageview" : "custom",
        match: s,
      }));
    if (steps.length < 2) return;
    const res = await fetch("/api/v1/funnels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ website_id: websiteId, name: funnelName, steps }),
    });
    if (res.ok) {
      setFunnelName("");
      await loadAnalytics();
    }
  };

  const toggleIntegration = async (provider: string) => {
    const existing = integrations.find((i) => i.provider === provider);
    const nextStatus = existing?.status === "connected" ? "disconnected" : "connected";
    await fetch("/api/v1/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ website_id: websiteId, provider, status: nextStatus }),
    });
    const d = await fetch(`/api/v1/integrations?websiteId=${websiteId}`).then((r) => r.json());
    if (d?.integrations) setIntegrations(d.integrations);
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertName || !alertTarget) return;
    const res = await fetch("/api/v1/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        website_id: websiteId,
        name: alertName,
        condition: "payment.amount >= 50",
        channel: "slack",
        target: alertTarget,
      }),
    });
    if (res.ok) {
      setAlertName("");
      const d = await fetch(`/api/v1/alerts?websiteId=${websiteId}`).then((r) => r.json());
      if (d?.alerts) setAlerts(d.alerts);
    }
  };

  const toggleScriptMode = async (nextType: "cookie" | "cookieless") => {
    await fetch("/api/v1/websites", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: websiteId, script_type: nextType }),
    });
    setWebsites((prev) => prev.map((w) => (w.id === websiteId ? { ...w, script_type: nextType } : w)));
  };

  const handleCreateWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddSiteError("");
    const res = await fetch("/api/v1/websites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSiteName, domain: newSiteDomain }),
    });
    if (res.ok) {
      const created = await res.json();
      setShowAddSite(false);
      setNewSiteName("");
      setNewSiteDomain("");
      const listRes = await fetch("/api/v1/websites").then((r) => r.json());
      if (listRes?.websites) {
        setWebsites(listRes.websites);
        setWebsiteId(created.id);
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      setAddSiteError(errData.error || "Unable to create website.");
    }
  };

  const handleCreateApiKey = async () => {
    const res = await fetch("/api/v1/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `Key ${new Date().toLocaleDateString()}` }),
    });
    if (res.ok) {
      const d = await res.json();
      setNewRawKey(d.raw_key);
      const list = await fetch("/api/v1/api-keys").then((r) => r.json());
      if (list?.api_keys) setApiKeys(list.api_keys);
    }
  };

  const openJourney = async (vid: string) => {
    const res = await fetch(`/api/v1/visitors/${vid}`);
    if (res.ok) {
      setSelectedJourney(await res.json());
    }
  };

  const currentSite = websites.find((w) => w.id === websiteId);
  const ov = data?.overview.current;
  const deltas = data?.overview.deltas;
  const series = data?.timeseries ?? [];
  const maxVis = Math.max(...series.map((s) => s.visitors), 1);

  return (
    <div className={dark ? "dark min-h-screen bg-[#0b0f17] text-gray-100" : "min-h-screen bg-gray-50 text-gray-900"}>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur-md dark:border-gray-800 dark:bg-[#111827]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e16540] text-white">
                <BarChart3 className="h-4 w-4" />
              </span>
              <span className="hidden sm:inline">NaafaHisab</span>
            </Link>

            {mode === "demo" && (
              <span className="rounded-full bg-[#fdf1ed] px-2.5 py-0.5 text-xs font-semibold text-[#e16540]">
                Public Live Demo
              </span>
            )}
            {mode === "share" && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                Shared Dashboard
              </span>
            )}

            {mode === "auth" && websites.length > 0 && (
              <div className="flex items-center gap-2">
                <select
                  value={websiteId}
                  onChange={(e) => setWebsiteId(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium dark:border-gray-700 dark:bg-gray-900"
                >
                  {websites.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.domain})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowAddSite(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <Plus className="h-3.5 w-3.5" /> Add site
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Period selector + Pin */}
            <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-800 dark:bg-gray-900">
              {["today", "24h", "7d", "30d", "12m"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    period === p
                      ? "bg-white text-gray-900 shadow-xs dark:bg-gray-800 dark:text-white"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
                >
                  {p}
                  {pinnedPeriods.includes(p) && <span className="ml-1 text-[#e16540]">•</span>}
                </button>
              ))}
              <button
                onClick={() => togglePinPeriod(period)}
                title="Pin current period"
                className="px-2 text-gray-400 hover:text-[#e16540]"
              >
                <Pin className={`h-3.5 w-3.5 ${pinnedPeriods.includes(period) ? "fill-[#e16540] text-[#e16540]" : ""}`} />
              </button>
            </div>

            <button
              onClick={loadAnalytics}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => setDark(!dark)}
              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800"
              title="Toggle theme"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {mode === "auth" && (
              <button
                onClick={async () => {
                  await fetch("/api/auth/signout", { method: "POST" });
                  window.location.href = "/";
                }}
                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 sm:px-6">
          {[
            { id: "overview", label: "Overview" },
            { id: "funnels", label: "Funnels & Goals" },
            { id: "visitors", label: "Visitors & Journeys" },
            { id: "realtime", label: `Realtime (${data?.realtime.active_count ?? 0})` },
            ...(mode === "auth" ? [{ id: "settings", label: "Settings & API" }] : []),
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`border-b-2 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                tab === t.id
                  ? "border-[#e16540] text-[#e16540]"
                  : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Over-Quota Gate (FR-14.5) */}
        {mode === "auth" && data?.quota_exceeded && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
            <div>
              <strong>Monthly event quota exceeded.</strong> Events are still being collected, but
              analytics access is restricted until you upgrade your plan.
            </div>
            <button
              onClick={() => setTab("settings")}
              className="rounded-lg bg-[#e16540] px-4 py-2 text-xs font-semibold text-white"
            >
              Upgrade Plan
            </button>
          </div>
        )}

        {/* Active Filters */}
        {Object.keys(filters).length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Filters:</span>
            {Object.entries(filters).map(([k, v]) => (
              <button
                key={k}
                onClick={() => toggleFilter(k, v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#fdf1ed] px-3 py-1 text-xs font-semibold text-[#e16540]"
              >
                {k}: {v} <X className="h-3 w-3" />
              </button>
            ))}
            <button onClick={() => setFilters({})} className="text-xs text-gray-500 underline">
              Clear all
            </button>
          </div>
        )}

        {/* TAB: OVERVIEW */}
        {tab === "overview" && ov && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
              {[
                { label: "Visitors", val: ov.visitors.toLocaleString(), delta: deltas?.visitors, icon: Users },
                { label: "Revenue", val: `$${ov.revenue.toLocaleString()}`, delta: deltas?.revenue, icon: DollarSign, accent: true },
                { label: "Rev / Visitor", val: `$${ov.revenue_per_visitor.toFixed(2)}`, delta: deltas?.revenue_per_visitor, icon: TrendingUp },
                { label: "Conv. Rate", val: `${ov.conversion_rate}%`, delta: deltas?.conversion_rate, icon: Activity },
                { label: "Bounce Rate", val: `${ov.bounce_rate}%`, delta: deltas?.bounce_rate, icon: Globe },
                { label: "AI Bot Hits", val: ov.ai_bot_requests.toLocaleString(), delta: null, icon: Sparkles },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className={`rounded-2xl border p-4 shadow-xs ${
                    kpi.accent
                      ? "border-[#e78468]/40 bg-[#fdf1ed]/50 dark:bg-[#e16540]/10"
                      : "border-gray-200 bg-white dark:border-gray-800 dark:bg-[#161e2e]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400">
                    <span>{kpi.label}</span>
                    <kpi.icon className="h-3.5 w-3.5 text-[#e16540]" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold tracking-tight">{kpi.val}</div>
                  {kpi.delta !== null && kpi.delta !== undefined && (
                    <div
                      className={`mt-1 text-xs font-semibold ${
                        kpi.delta >= 0 ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      {kpi.delta >= 0 ? "+" : ""}
                      {kpi.delta}% vs prev
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Time-Series Chart */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-[#161e2e]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">Visitors & Attributed Revenue</h2>
                  <p className="text-xs text-gray-500">
                    New revenue: ${ov.new_revenue.toLocaleString()} • Renewals: ${ov.renewal_revenue.toLocaleString()} • AOV: ${ov.aov}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#e78468]/40" /> Visitors
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e16540]" /> Revenue ($)
                  </span>
                </div>
              </div>

              <div className="mt-6 flex h-52 items-end gap-1.5 overflow-x-auto pb-2">
                {series.length === 0 ? (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center dark:border-gray-800 dark:bg-gray-900/30">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                      No traffic recorded yet for this period
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Install your tracking script in Settings, or simulate live traffic below:
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={simulateTestEvent}
                        className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#d25530]"
                      >
                        + Simulate Visit
                      </button>
                      <button
                        onClick={simulatePayment}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        + Simulate $79 Sale
                      </button>
                    </div>
                  </div>
                ) : (
                  series.map((pt) => {
                    const hPct = Math.max(6, Math.round((pt.visitors / maxVis) * 100));
                    return (
                      <div key={pt.label} className="group relative flex h-full min-w-[18px] max-w-[42px] flex-1 flex-col items-center justify-end">
                        <div className="pointer-events-none absolute -top-10 z-10 hidden rounded-md bg-gray-900 px-2 py-1 text-[10px] whitespace-nowrap text-white shadow-md group-hover:block">
                          {pt.label}: {pt.visitors} vis • ${pt.revenue}
                        </div>
                        <div
                          style={{ height: `${hPct}%` }}
                          className="w-full rounded-t-md bg-[#e78468]/35 transition group-hover:bg-[#e16540]"
                        />
                        {pt.revenue > 0 && (
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#e16540]" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={async () => {
                      const res = await fetch("/api/v1/import/plausible", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ website_id: websiteId }),
                      });
                      const d = await res.json();
                      if (res.ok) {
                        setImportMsg(`Imported ${d.imported_sessions} historical sessions.`);
                        await loadAnalytics();
                      }
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700"
                  >
                    Import Sample Plausible.io Data
                  </button>
                  <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700">
                    Upload Plausible CSV
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        const lines = text.split(/\r?\n/).filter(Boolean).slice(1, 51);
                        const rows = lines.map((line) => {
                          const [date, source, page, visitors] = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
                          return { date, source: source || "Plausible CSV", page: page || "/", visitors: Number(visitors) || 1 };
                        });
                        const res = await fetch("/api/v1/import/plausible", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ website_id: websiteId, rows }),
                        });
                        const d = await res.json();
                        if (res.ok) {
                          setImportMsg(`Imported ${d.imported_sessions} CSV sessions.`);
                          await loadAnalytics();
                        }
                      }}
                    />
                  </label>
                </div>
                {importMsg && <span className="text-xs text-emerald-600">{importMsg}</span>}
              </div>
            </div>

            {/* Opportunity Insights */}
            {initialInsights && data.insights.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {data.insights.map((ins) => (
                  <div
                    key={ins.id}
                    className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4 dark:border-amber-900/40 dark:bg-amber-950/20"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#e16540]">
                        <Sparkles className="h-3.5 w-3.5" /> Opportunity
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-gray-800 shadow-2xs dark:bg-gray-900 dark:text-gray-100">
                        {ins.metric}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold">{ins.title}</h3>
                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{ins.description}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Breakdowns Grid (Click-to-Filter) */}
            <div className="grid gap-6 lg:grid-cols-2">
              {[
                { title: "Traffic Sources", filterKey: "source", rows: data.breakdowns.sources },
                { title: "Entry Pages", filterKey: "page", rows: data.breakdowns.pages },
                { title: "Countries", filterKey: "country", rows: data.breakdowns.countries },
                { title: "Devices & Browsers", filterKey: "device", rows: data.breakdowns.devices },
              ].map((panel) => (
                <div
                  key={panel.title}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161e2e]"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{panel.title}</h3>
                    <span className="text-xs text-gray-400">Click row to filter</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="grid grid-cols-12 text-[11px] font-semibold uppercase text-gray-400">
                      <div className="col-span-5">Name</div>
                      <div className="col-span-2 text-right">Visitors</div>
                      <div className="col-span-3 text-right">Revenue</div>
                      <div className="col-span-2 text-right">RPV</div>
                    </div>
                    {panel.rows.map((row) => (
                      <button
                        key={row.name}
                        onClick={() => toggleFilter(panel.filterKey, row.name)}
                        className={`grid w-full grid-cols-12 items-center rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                          filters[panel.filterKey] === row.name ? "bg-[#fdf1ed] font-semibold text-[#e16540]" : ""
                        }`}
                      >
                        <div className="col-span-5 truncate font-medium">{row.name}</div>
                        <div className="col-span-2 text-right text-gray-600 dark:text-gray-300">
                          {row.visitors}
                        </div>
                        <div className="col-span-3 text-right font-semibold text-emerald-600">
                          ${row.revenue.toLocaleString()}
                        </div>
                        <div className="col-span-2 text-right text-xs text-gray-500">
                          ${row.rpv.toFixed(2)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Social Mentions & Google Search Console Keywords */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161e2e]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">Social Mentions &amp; X Link Attribution</h3>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Manual / Seeded (X &amp; Reddit API not connected)
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {mentions.map((m) => (
                    <div key={m.id} className="rounded-xl border border-gray-100 p-3 text-sm dark:border-gray-800">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#e16540]">
                          {m.platform.toUpperCase()} • {m.author}
                        </span>
                        <span className="font-bold text-emerald-600">${m.attributed_revenue}</span>
                      </div>
                      <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{m.content}</p>
                      <div className="mt-1 text-[11px] text-gray-400">{m.attributed_visits} attributed visits</div>
                    </div>
                  ))}
                </div>
                {mode === "auth" && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!mentionAuthor || !mentionContent) return;
                      const res = await fetch("/api/v1/mentions", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          website_id: websiteId,
                          platform: mentionPlatform,
                          author: mentionAuthor,
                          content: mentionContent,
                          url: mentionPlatform === "x" ? "https://x.com" : "https://reddit.com",
                          attributed_visits: 1,
                          attributed_revenue: Number(mentionRev) || 0,
                        }),
                      });
                      if (res.ok) {
                        setMentionAuthor("");
                        setMentionContent("");
                        setMentionRev("0");
                        const d = await fetch(`/api/v1/mentions?websiteId=${websiteId}`).then((r) => r.json());
                        if (d?.mentions) setMentions(d.mentions);
                      }
                    }}
                    className="mt-4 space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800"
                  >
                    <div className="text-[11px] font-semibold text-gray-500">Add Mention Manually (Alternative)</div>
                    <div className="flex gap-2">
                      <select
                        value={mentionPlatform}
                        onChange={(e) => setMentionPlatform(e.target.value as "x" | "reddit")}
                        className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
                      >
                        <option value="x">X</option>
                        <option value="reddit">Reddit</option>
                      </select>
                      <input
                        value={mentionAuthor}
                        onChange={(e) => setMentionAuthor(e.target.value)}
                        placeholder="@handle"
                        className="w-28 rounded-lg border border-gray-300 px-2.5 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
                      />
                      <input
                        type="number"
                        value={mentionRev}
                        onChange={(e) => setMentionRev(e.target.value)}
                        placeholder="Rev $"
                        className="w-20 rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={mentionContent}
                        onChange={(e) => setMentionContent(e.target.value)}
                        placeholder="Post text or note..."
                        className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
                      />
                      <button type="submit" className="rounded-lg bg-[#e16540] px-3 py-1 text-xs font-semibold text-white">
                        Add
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161e2e]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">Google Search Console Keywords</h3>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Demo Data (GSC OAuth not integrated)
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="grid grid-cols-12 text-[11px] font-semibold uppercase text-gray-400">
                    <div className="col-span-6">Keyword</div>
                    <div className="col-span-2 text-right">Clicks</div>
                    <div className="col-span-2 text-right">Pos</div>
                    <div className="col-span-2 text-right">Est. Rev</div>
                  </div>
                  {gscKeywords.map((k) => (
                    <div key={k.keyword} className="grid grid-cols-12 items-center py-1.5 text-sm">
                      <div className="col-span-6 truncate font-medium">{k.keyword}</div>
                      <div className="col-span-2 text-right text-gray-600 dark:text-gray-300">{k.clicks}</div>
                      <div className="col-span-2 text-right text-gray-500">#{k.position}</div>
                      <div className="col-span-2 text-right font-semibold text-emerald-600">
                        ${k.estimated_revenue}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Exclusions & Danger Zone */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Exclusions &amp; Data Management</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSettingsSavedMsg("");
                  const excluded_ips = excludedIpsText.split(",").map((s) => s.trim()).filter(Boolean);
                  const excluded_pages = excludedPagesText.split(",").map((s) => s.trim()).filter(Boolean);
                  const res = await fetch("/api/v1/websites", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: websiteId, excluded_ips, excluded_pages }),
                  });
                  if (res.ok) setSettingsSavedMsg("Exclusion rules saved.");
                }}
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded IPs (comma-separated)</label>
                  <input
                    value={excludedIpsText}
                    onChange={(e) => setExcludedIpsText(e.target.value)}
                    placeholder="127.0.0.1, 203.0.113.5"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded Pages (comma-separated)</label>
                  <input
                    value={excludedPagesText}
                    onChange={(e) => setExcludedPagesText(e.target.value)}
                    placeholder="/admin*, /internal"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div className="flex items-center gap-3 sm:col-span-2">
                  <button type="submit" className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#e16540]">
                    Save Exclusions
                  </button>
                  {settingsSavedMsg && <span className="text-xs text-emerald-600">{settingsSavedMsg}</span>}
                </div>
              </form>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <button
                  onClick={async () => {
                    if (!confirm("Delete this website and all its analytics data?")) return;
                    const res = await fetch(`/api/v1/websites?id=${websiteId}`, { method: "DELETE" });
                    if (res.ok) window.location.reload();
                  }}
                  className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Delete Website
                </button>
                <button
                  onClick={async () => {
                    if (!confirm("Permanently delete your account and all websites?")) return;
                    const res = await fetch("/api/v1/account", { method: "DELETE" });
                    if (res.ok) window.location.href = "/";
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: FUNNELS & GOALS */}
        {tab === "funnels" && data && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Conversion Funnels</h2>
              <div className="mt-6 space-y-6">
                {data.funnels.map((f) => (
                  <div key={f.id} className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#e16540]">{f.name}</h3>
                    {f.steps.map((s, idx) => (
                      <div key={s.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span>
                            {idx + 1}. {s.label}
                          </span>
                          <span>
                            {s.count} visitors ({s.conversion_from_start}%)
                            {idx > 0 && <span className="ml-2 text-rose-500">-{s.drop_off_pct}% drop</span>}
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                          <div
                            style={{ width: `${Math.max(4, s.conversion_from_start)}%` }}
                            className="h-full rounded-full bg-[#e16540]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {mode === "auth" && (
                <form onSubmit={handleCreateFunnel} className="mt-6 space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div className="text-xs font-semibold text-gray-500">Create Funnel</div>
                  <input
                    value={funnelName}
                    onChange={(e) => setFunnelName(e.target.value)}
                    placeholder="Funnel name (e.g. Blog to Signup)"
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                  <input
                    value={funnelStepsText}
                    onChange={(e) => setFunnelStepsText(e.target.value)}
                    placeholder="Comma-separated steps: /, /pricing, signup"
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                  <button type="submit" className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white">
                    + Add Funnel
                  </button>
                </form>
              )}
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Tracked Goals</h2>
              <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
                {data.goals.map((g) => (
                  <div key={g.id} className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold">{g.name}</div>
                      <div className="text-xs text-gray-500">
                        {g.type}: <code>{g.match_rule}</code>
                      </div>
                    </div>
                    <span className="rounded-lg bg-[#fdf1ed] px-3 py-1 text-sm font-bold text-[#e16540]">
                      {g.completions}
                    </span>
                  </div>
                ))}
              </div>

              {mode === "auth" && (
                <form onSubmit={handleCreateGoal} className="mt-6 space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div className="text-xs font-semibold text-gray-500">Create Goal</div>
                  <div className="flex gap-2">
                    <input
                      value={goalName}
                      onChange={(e) => setGoalName(e.target.value)}
                      placeholder="Goal name"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                    />
                    <select
                      value={goalType}
                      onChange={(e) => setGoalType(e.target.value as "custom_event" | "pageview")}
                      className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                    >
                      <option value="custom_event">Custom Event</option>
                      <option value="pageview">Pageview</option>
                    </select>
                  </div>
                  <input
                    value={goalRule}
                    onChange={(e) => setGoalRule(e.target.value)}
                    placeholder="Event name or path (e.g. signup or /pricing)"
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                  <button type="submit" className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white">
                    + Add Goal
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB: VISITORS & JOURNEYS */}
        {tab === "visitors" && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Visitor Profiles & Buyer Journeys</h2>
              <div className="flex items-center rounded-xl border border-gray-200 px-3 py-1.5 dark:border-gray-700">
                <Search className="mr-2 h-4 w-4 text-gray-400" />
                <input
                  value={visitorQuery}
                  onChange={(e) => setVisitorQuery(e.target.value)}
                  placeholder="Search email, source, country..."
                  className="bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-xs uppercase text-gray-400 dark:border-gray-800">
                  <tr>
                    <th className="py-3">Visitor</th>
                    <th className="py-3">First Source</th>
                    <th className="py-3">Country / Device</th>
                    <th className="py-3">Likely to Buy</th>
                    <th className="py-3 text-right">LTV Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {visitors.map((v) => (
                    <tr
                      key={v.id}
                      onClick={() => openJourney(v.id)}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="py-3 font-medium">
                        {v.identified_name || v.id}
                        {v.identified_email && (
                          <div className="text-xs text-gray-400">{v.identified_email}</div>
                        )}
                      </td>
                      <td className="py-3">{v.first_source}</td>
                      <td className="py-3 text-gray-500">
                        {v.country} • {v.device}
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            v.likely_to_buy_score >= 75
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {v.likely_to_buy_score}%
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-emerald-600">
                        ${v.total_revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: REALTIME */}
        {tab === "realtime" && data && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
                  Live Visitors ({data.realtime.active_count})
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={simulateTestEvent}
                    className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#d25530]"
                  >
                    + Simulate Visit
                  </button>
                  <button
                    onClick={simulatePayment}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    + Simulate $79 Stripe Sale
                  </button>
                </div>
              </div>
              <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
                {data.realtime.visitors.map((v) => (
                  <div key={v.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <div className="font-semibold">
                        {v.city}, {v.country} <span className="text-xs text-gray-400">({v.device})</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Source: {v.first_source} • Viewing: <code>{v.current_page || "/"}</code>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#fdf1ed] px-2.5 py-0.5 text-xs font-semibold text-[#e16540]">
                      {v.likely_to_buy_score}% intent
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Recent Payments</h2>
              <div className="mt-4 space-y-3">
                {data.realtime.recent_payments.map((p) => (
                  <div key={p.id} className="rounded-xl border border-gray-100 p-3 text-sm dark:border-gray-800">
                    <div className="flex justify-between font-bold">
                      <span className="text-emerald-600">+${p.amount}</span>
                      <span className="text-xs uppercase text-gray-400">{p.processor}</span>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      via {p.attributed_source} • {p.customer_email}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Exclusions & Danger Zone */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Exclusions &amp; Data Management</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSettingsSavedMsg("");
                  const excluded_ips = excludedIpsText.split(",").map((s) => s.trim()).filter(Boolean);
                  const excluded_pages = excludedPagesText.split(",").map((s) => s.trim()).filter(Boolean);
                  const res = await fetch("/api/v1/websites", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: websiteId, excluded_ips, excluded_pages }),
                  });
                  if (res.ok) setSettingsSavedMsg("Exclusion rules saved.");
                }}
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded IPs (comma-separated)</label>
                  <input
                    value={excludedIpsText}
                    onChange={(e) => setExcludedIpsText(e.target.value)}
                    placeholder="127.0.0.1, 203.0.113.5"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded Pages (comma-separated)</label>
                  <input
                    value={excludedPagesText}
                    onChange={(e) => setExcludedPagesText(e.target.value)}
                    placeholder="/admin*, /internal"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div className="flex items-center gap-3 sm:col-span-2">
                  <button type="submit" className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#e16540]">
                    Save Exclusions
                  </button>
                  {settingsSavedMsg && <span className="text-xs text-emerald-600">{settingsSavedMsg}</span>}
                </div>
              </form>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <button
                  onClick={async () => {
                    if (!confirm("Delete this website and all its analytics data?")) return;
                    const res = await fetch(`/api/v1/websites?id=${websiteId}`, { method: "DELETE" });
                    if (res.ok) window.location.reload();
                  }}
                  className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Delete Website
                </button>
                <button
                  onClick={async () => {
                    if (!confirm("Permanently delete your account and all websites?")) return;
                    const res = await fetch("/api/v1/account", { method: "DELETE" });
                    if (res.ok) window.location.href = "/";
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: SETTINGS & API KEYS */}
        {tab === "settings" && mode === "auth" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Installation Snippet */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Tracking Script & Verification</h2>
              <p className="mt-1 text-xs text-gray-500">
                Status:{" "}
                {currentSite?.verified_at ? (
                  <span className="font-semibold text-emerald-600">Verified & Receiving Events</span>
                ) : (
                  <span className="font-semibold text-amber-600">Waiting for first event</span>
                )}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="text-gray-500">Tracking Mode:</span>
                <button
                  onClick={() => toggleScriptMode("cookie")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    currentSite?.script_type !== "cookieless"
                      ? "bg-[#e16540] text-white"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-800"
                  }`}
                >
                  Cookie-based
                </button>
                <button
                  onClick={() => toggleScriptMode("cookieless")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    currentSite?.script_type === "cookieless"
                      ? "bg-[#e16540] text-white"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-800"
                  }`}
                >
                  Cookieless (GDPR)
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
{`<script
  defer
  data-website-id="${websiteId}"${currentSite?.script_type === "cookieless" ? '\n  data-cookieless="true"' : ""}
  src="${typeof window !== "undefined" ? window.location.origin : ""}/tracker.js">
</script>`}
              </pre>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `<script defer data-website-id="${websiteId}" src="${window.location.origin}/tracker.js"></script>`
                    );
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Snippet
                </button>
                <button
                  onClick={simulateTestEvent}
                  className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Send Test Event
                </button>
              </div>
            </div>

            {/* Public Share Link & Recent Sales Widget */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Share2 className="h-4 w-4 text-[#e16540]" /> Public Share & Recent-Sales Widget
              </h2>
              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <div className="text-xs font-medium text-gray-500">Public Share Link</div>
                  <Link
                    href={`/share/${currentSite?.share_id || "demo-public-share"}?realtime=1&insights=1`}
                    className="mt-1 block truncate font-mono text-xs text-[#e16540] underline"
                  >
                    /share/{currentSite?.share_id || "demo-public-share"}?realtime=1&amp;insights=1
                  </Link>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500">Embeddable Recent-Sales Badge</div>
                  <Link
                    href={`/widgets/${websiteId}/recent`}
                    className="mt-1 block truncate font-mono text-xs text-[#e16540] underline"
                  >
                    /widgets/{websiteId}/recent
                  </Link>
                </div>
              </div>
            </div>

            {/* Integrations & Alerts */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Payment & Search Integrations</h2>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                {[
                  { key: "neon_postgres", label: "Neon Postgres" },
                  { key: "google_oauth", label: "Google OAuth" },
                  { key: "resend_email", label: "Resend Email" },
                  { key: "stripe_billing", label: "Stripe Billing" },
                  { key: "upstash_redis", label: "Upstash Redis" },
                ].map((item) => (
                  <span
                    key={item.key}
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      envStatus[item.key] ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.label}: {envStatus[item.key] ? "Live" : "Fallback / Key Missing"}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-2.5">
                {["stripe", "lemonsqueezy", "polar", "shopify", "gsc"].map((prov) => {
                  const connected = integrations.some((i) => i.provider === prov && i.status === "connected");
                  const isGsc = prov === "gsc";
                  return (
                    <div key={prov} className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 px-3.5 py-2.5 text-sm dark:border-gray-800">
                      <div>
                        <div className="font-semibold capitalize">{isGsc ? "Google Search Console" : prov}</div>
                        <div className="text-[11px] text-gray-500">
                          {isGsc
                            ? "Not integrated: requires Search Console OAuth scope (shows sample keywords)"
                            : `Webhook: /api/webhooks/${prov}`}
                        </div>
                      </div>
                      {isGsc ? (
                        <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          Demo Only
                        </span>
                      ) : (
                        <button
                          onClick={() => toggleIntegration(prov)}
                          className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                            connected ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {connected ? "Webhook Active" : "Enable"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={async () => {
                      const res = await fetch("/api/v1/import/plausible", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ website_id: websiteId }),
                      });
                      const d = await res.json();
                      if (res.ok) {
                        setImportMsg(`Imported ${d.imported_sessions} historical sessions.`);
                        await loadAnalytics();
                      }
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700"
                  >
                    Import Sample Plausible.io Data
                  </button>
                  <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700">
                    Upload Plausible CSV
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        const lines = text.split(/\r?\n/).filter(Boolean).slice(1, 51);
                        const rows = lines.map((line) => {
                          const [date, source, page, visitors] = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
                          return { date, source: source || "Plausible CSV", page: page || "/", visitors: Number(visitors) || 1 };
                        });
                        const res = await fetch("/api/v1/import/plausible", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ website_id: websiteId, rows }),
                        });
                        const d = await res.json();
                        if (res.ok) {
                          setImportMsg(`Imported ${d.imported_sessions} CSV sessions.`);
                          await loadAnalytics();
                        }
                      }}
                    />
                  </label>
                </div>
                {importMsg && <span className="text-xs text-emerald-600">{importMsg}</span>}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Revenue & Traffic Alerts</h2>
              <div className="mt-3 space-y-2">
                {alerts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 text-xs dark:border-gray-800">
                    <div>
                      <div className="font-semibold">{a.name}</div>
                      <div className="text-gray-500">
                        {a.channel} → {a.target}
                      </div>
                    </div>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-700">Active</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleCreateAlert} className="mt-4 flex gap-2">
                <input
                  value={alertName}
                  onChange={(e) => setAlertName(e.target.value)}
                  placeholder="Alert name (e.g. Sale > $50)"
                  className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                />
                <input
                  value={alertTarget}
                  onChange={(e) => setAlertTarget(e.target.value)}
                  placeholder="#channel"
                  className="w-28 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                />
                <button type="submit" className="rounded-lg bg-[#e16540] px-3 py-1.5 text-xs font-semibold text-white">
                  Add
                </button>
              </form>
              <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-800">
                <a
                  href="/api/v1/account"
                  download="naafahisab-export.json"
                  className="text-xs font-semibold text-[#e16540] hover:underline"
                >
                  Download GDPR Account Data Export (JSON) →
                </a>
              </div>
            </div>

            {/* Plan & Billing (Stripe Checkout + Portal) */}
            {accountUser && (
              <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold">Plan &amp; Billing</h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Current Plan: <strong className="uppercase text-[#e16540]">{accountUser.plan}</strong> • Status:{" "}
                      <strong>{accountUser.subscription_status}</strong> • Monthly Events:{" "}
                      <strong>
                        {(accountUser.events_used_month || 0).toLocaleString()} /{" "}
                        {accountUser.event_limit.toLocaleString()}
                      </strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        setBillingMsg("");
                        const res = await fetch("/api/billing/checkout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ plan: "growth", interval: "monthly" }),
                        });
                        const d = await res.json();
                        if (d.url && !d.simulated) {
                          window.location.href = d.url;
                        } else {
                          setBillingMsg(d.message || d.error || "Updated plan locally.");
                          const s = await fetch("/api/auth/session").then((r) => r.json());
                          if (s?.user) setAccountUser(s.user);
                        }
                      }}
                      className="rounded-lg bg-[#e16540] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#d25530]"
                    >
                      Upgrade to Growth
                    </button>
                    <button
                      onClick={async () => {
                        setBillingMsg("");
                        const res = await fetch("/api/billing/portal", { method: "POST" });
                        const d = await res.json();
                        if (d.url) {
                          window.location.href = d.url;
                        } else {
                          setBillingMsg(d.error || "Stripe Portal unavailable.");
                        }
                      }}
                      className="rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700"
                    >
                      Manage Billing (Portal)
                    </button>
                  </div>
                </div>
                {billingMsg && <p className="mt-3 text-xs text-[#e16540]">{billingMsg}</p>}
              </div>
            )}

            {/* Team Collaboration */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Team Members</h2>
              <div className="mt-3 divide-y divide-gray-100 text-sm dark:divide-gray-800">
                {teamMembers.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-semibold">{m.name}</span>{" "}
                      <span className="text-xs text-gray-500">({m.email})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium capitalize dark:bg-gray-800">
                        {m.role}
                      </span>
                      {m.role !== "owner" && (
                        <button
                          onClick={async () => {
                            await fetch(`/api/v1/team?id=${m.id}`, { method: "DELETE" });
                            setTeamMembers((prev) => prev.filter((x) => x.id !== m.id));
                          }}
                          className="text-xs text-rose-500 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!inviteEmail) return;
                  const res = await fetch("/api/v1/team", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ website_id: websiteId, email: inviteEmail, role: inviteRole }),
                  });
                  if (res.ok) {
                    setInviteEmail("");
                    const d = await fetch(`/api/v1/team?websiteId=${websiteId}`).then((r) => r.json());
                    if (d?.members) setTeamMembers(d.members);
                  }
                }}
                className="mt-4 flex flex-wrap gap-2"
              >
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as "admin" | "viewer")}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                >
                  <option value="viewer">Viewer</option>
                  <option value="admin">Admin</option>
                </select>
                <button type="submit" className="rounded-lg bg-[#e16540] px-3.5 py-1.5 text-xs font-semibold text-white">
                  Invite Member
                </button>
              </form>
            </div>

            {/* API Keys */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Key className="h-4 w-4 text-[#e16540]" /> Account API Keys (REST, CLI & MCP)
                </h2>
                <button
                  onClick={handleCreateApiKey}
                  className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#e16540]"
                >
                  + Generate API Key
                </button>
              </div>

              {newRawKey && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <strong>New API Key (copy now):</strong> <code>{newRawKey}</code>
                </div>
              )}

              <div className="mt-4 divide-y divide-gray-100 text-sm dark:divide-gray-800">
                {apiKeys.map((k) => (
                  <div key={k.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-semibold">{k.name}</div>
                      <div className="font-mono text-xs text-gray-500">{k.key_prefix}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {k.last_used ? `Used ${new Date(k.last_used).toLocaleDateString()}` : "Never used"}
                      </span>
                      <button
                        onClick={async () => {
                          await fetch(`/api/v1/api-keys?id=${k.id}`, { method: "DELETE" });
                          setApiKeys((prev) => prev.filter((x) => x.id !== k.id));
                        }}
                        className="text-xs text-rose-500 hover:underline"
                      >
                        Revoke
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Exclusions & Danger Zone */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2 dark:border-gray-800 dark:bg-[#161e2e]">
              <h2 className="text-lg font-bold">Exclusions &amp; Data Management</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSettingsSavedMsg("");
                  const excluded_ips = excludedIpsText.split(",").map((s) => s.trim()).filter(Boolean);
                  const excluded_pages = excludedPagesText.split(",").map((s) => s.trim()).filter(Boolean);
                  const res = await fetch("/api/v1/websites", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: websiteId, excluded_ips, excluded_pages }),
                  });
                  if (res.ok) setSettingsSavedMsg("Exclusion rules saved.");
                }}
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded IPs (comma-separated)</label>
                  <input
                    value={excludedIpsText}
                    onChange={(e) => setExcludedIpsText(e.target.value)}
                    placeholder="127.0.0.1, 203.0.113.5"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Excluded Pages (comma-separated)</label>
                  <input
                    value={excludedPagesText}
                    onChange={(e) => setExcludedPagesText(e.target.value)}
                    placeholder="/admin*, /internal"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
                <div className="flex items-center gap-3 sm:col-span-2">
                  <button type="submit" className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#e16540]">
                    Save Exclusions
                  </button>
                  {settingsSavedMsg && <span className="text-xs text-emerald-600">{settingsSavedMsg}</span>}
                </div>
              </form>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <button
                  onClick={async () => {
                    if (!confirm("Delete this website and all its analytics data?")) return;
                    const res = await fetch(`/api/v1/websites?id=${websiteId}`, { method: "DELETE" });
                    if (res.ok) window.location.reload();
                  }}
                  className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Delete Website
                </button>
                <button
                  onClick={async () => {
                    if (!confirm("Permanently delete your account and all websites?")) return;
                    const res = await fetch("/api/v1/account", { method: "DELETE" });
                    if (res.ok) window.location.href = "/";
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Website Modal */}
      {showAddSite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateWebsite}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-[#161e2e]"
          >
            <h3 className="text-lg font-bold">Add a new website</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-500">Website Name</label>
                <input
                  required
                  value={newSiteName}
                  onChange={(e) => setNewSiteName(e.target.value)}
                  placeholder="My SaaS"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Domain</label>
                <input
                  required
                  value={newSiteDomain}
                  onChange={(e) => setNewSiteDomain(e.target.value)}
                  placeholder="mysaas.com"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                />
              </div>
              {addSiteError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {addSiteError}
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddSite(false)}
                className="rounded-lg px-4 py-2 text-sm text-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#e16540] px-4 py-2 text-sm font-semibold text-white"
              >
                Create Website
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Visitor Journey Modal */}
      {selectedJourney && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-[#161e2e]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Visitor Journey: {selectedJourney.visitor.identified_name || selectedJourney.visitor.id}
              </h3>
              <button onClick={() => setSelectedJourney(null)}>
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              First source: {selectedJourney.visitor.first_source} • Total LTV: $
              {selectedJourney.visitor.total_revenue.toFixed(2)}
            </p>
            <div className="mt-5 space-y-3 border-l-2 border-gray-200 pl-4 dark:border-gray-700">
              {selectedJourney.events.map((ev) => (
                <div key={ev.id} className="text-sm">
                  <div className="font-semibold">
                    {ev.type === "pageview" ? `Viewed ${ev.path}` : `Event: ${ev.name}`}
                  </div>
                  <div className="text-xs text-gray-400">{new Date(ev.timestamp).toLocaleString()}</div>
                </div>
              ))}
              {selectedJourney.payments.map((p) => (
                <div key={p.id} className="rounded-lg bg-emerald-50 p-2 text-sm font-semibold text-emerald-700">
                  Paid ${p.amount} via {p.processor} ({new Date(p.timestamp).toLocaleString()})
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
