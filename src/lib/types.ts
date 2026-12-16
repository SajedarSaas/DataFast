export type PlanTier = "starter" | "growth";
export type BillingInterval = "monthly" | "yearly";
export type ScriptType = "cookie" | "cookieless";
export type MemberRole = "owner" | "admin" | "viewer";
export type PaymentProcessor = "stripe" | "lemonsqueezy" | "polar" | "shopify" | "custom";
export type PaymentType = "one_time" | "subscription" | "renewal" | "refund";

export interface User {
  id: string;
  email: string;
  name: string;
  auth_provider: "google" | "magic_link" | "demo";
  timezone: string;
  plan: PlanTier;
  billing_interval: BillingInterval;
  event_limit: number;
  events_used_month: number;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: "trialing" | "active" | "past_due" | "canceled";
  referral_code: string | null;
  trial_ends_at: string;
  created_at: string;
}

export interface Website {
  id: string;
  user_id: string;
  name: string;
  domain: string;
  allowed_hostnames: string[];
  timezone: string;
  currency: string;
  script_type: ScriptType;
  excluded_ips: string[];
  excluded_pages: string[];
  pinned_periods: string[];
  share_id: string | null;
  share_realtime: boolean;
  share_insights: boolean;
  widget_text: string;
  widget_color: string;
  verified_at: string | null;
  created_at: string;
}

export interface Visitor {
  id: string;
  website_id: string;
  first_seen: string;
  last_seen: string;
  first_source: string;
  first_referrer: string;
  first_landing_page: string;
  last_source: string;
  identified_user_id: string | null;
  identified_name: string | null;
  identified_email: string | null;
  country: string;
  region: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  total_revenue: number;
  likely_to_buy_score: number;
}

export interface Session {
  id: string;
  website_id: string;
  visitor_id: string;
  started_at: string;
  ended_at: string;
  source: string;
  medium: string;
  campaign: string;
  referrer: string;
  hostname: string;
  entry_page: string;
  exit_page: string;
  device: string;
  browser: string;
  os: string;
  country: string;
  region: string;
  city: string;
  pageviews: number;
  duration_seconds: number;
  bounced: number;
}

export interface AnalyticsEvent {
  id: string;
  website_id: string;
  session_id: string;
  visitor_id: string;
  type: "pageview" | "custom" | "identify";
  name: string;
  url: string;
  path: string;
  properties_json: string;
  is_ai_bot: number;
  bot_name: string | null;
  timestamp: string;
}

export interface Payment {
  id: string;
  website_id: string;
  visitor_id: string | null;
  processor: PaymentProcessor;
  amount: number;
  currency: string;
  type: PaymentType;
  customer_id: string | null;
  customer_email: string | null;
  attributed_source: string;
  attributed_campaign: string;
  attributed_landing_page: string;
  timestamp: string;
}

export interface Goal {
  id: string;
  website_id: string;
  name: string;
  type: "custom_event" | "pageview" | "revenue";
  match_rule: string;
  created_at: string;
}

export interface FunnelStep {
  label: string;
  event_type: "pageview" | "custom" | "payment";
  match: string;
}

export interface Funnel {
  id: string;
  website_id: string;
  name: string;
  steps: FunnelStep[];
  created_at: string;
}

export interface Alert {
  id: string;
  website_id: string;
  name: string;
  condition: string;
  channel: "email" | "slack" | "webhook";
  target: string;
  enabled: boolean;
  created_at: string;
}

export interface ApiKey {
  id: string;
  user_id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  last_used: string | null;
  created_at: string;
}

export interface Integration {
  id: string;
  website_id: string;
  provider: "stripe" | "lemonsqueezy" | "polar" | "shopify" | "gsc" | "plausible";
  status: "connected" | "disconnected";
  metadata_json: string;
  connected_at: string;
}

export interface SocialMention {
  id: string;
  website_id: string;
  platform: "x" | "reddit";
  author: string;
  content: string;
  url: string;
  attributed_visits: number;
  attributed_revenue: number;
  timestamp: string;
}
