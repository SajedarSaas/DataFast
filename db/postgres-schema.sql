-- Production PostgreSQL Schema for NaafaHisab (Neon / Supabase / RDS)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  auth_provider TEXT NOT NULL DEFAULT 'magic_link',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  plan TEXT NOT NULL DEFAULT 'growth',
  billing_interval TEXT NOT NULL DEFAULT 'monthly',
  event_limit INTEGER NOT NULL DEFAULT 100000,
  events_used_month INTEGER NOT NULL DEFAULT 0,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT NOT NULL DEFAULT 'trialing',
  referral_code TEXT,
  trial_ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS websites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  allowed_hostnames TEXT NOT NULL DEFAULT '[]',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  currency TEXT NOT NULL DEFAULT 'USD',
  script_type TEXT NOT NULL DEFAULT 'cookie',
  excluded_ips TEXT NOT NULL DEFAULT '[]',
  excluded_pages TEXT NOT NULL DEFAULT '[]',
  pinned_periods TEXT NOT NULL DEFAULT '["7d","30d"]',
  share_id TEXT UNIQUE,
  share_realtime INTEGER NOT NULL DEFAULT 1,
  share_insights INTEGER NOT NULL DEFAULT 1,
  widget_text TEXT NOT NULL DEFAULT 'Powered by NaafaHisab',
  widget_color TEXT NOT NULL DEFAULT '#e16540',
  verified_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  first_source TEXT NOT NULL DEFAULT 'Direct',
  first_referrer TEXT NOT NULL DEFAULT '',
  first_landing_page TEXT NOT NULL DEFAULT '/',
  last_source TEXT NOT NULL DEFAULT 'Direct',
  identified_user_id TEXT,
  identified_name TEXT,
  identified_email TEXT,
  country TEXT NOT NULL DEFAULT 'Unknown',
  region TEXT NOT NULL DEFAULT 'Unknown',
  city TEXT NOT NULL DEFAULT 'Unknown',
  device TEXT NOT NULL DEFAULT 'Desktop',
  browser TEXT NOT NULL DEFAULT 'Chrome',
  os TEXT NOT NULL DEFAULT 'macOS',
  total_revenue DOUBLE PRECISION NOT NULL DEFAULT 0,
  likely_to_buy_score INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL,
  ended_at TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Direct',
  medium TEXT NOT NULL DEFAULT 'none',
  campaign TEXT NOT NULL DEFAULT '',
  referrer TEXT NOT NULL DEFAULT '',
  hostname TEXT NOT NULL DEFAULT '',
  entry_page TEXT NOT NULL DEFAULT '/',
  exit_page TEXT NOT NULL DEFAULT '/',
  device TEXT NOT NULL DEFAULT 'Desktop',
  browser TEXT NOT NULL DEFAULT 'Chrome',
  os TEXT NOT NULL DEFAULT 'macOS',
  country TEXT NOT NULL DEFAULT 'Unknown',
  region TEXT NOT NULL DEFAULT 'Unknown',
  city TEXT NOT NULL DEFAULT 'Unknown',
  pageviews INTEGER NOT NULL DEFAULT 1,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  bounced INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'pageview',
  name TEXT NOT NULL DEFAULT 'pageview',
  url TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '/',
  properties_json TEXT NOT NULL DEFAULT '{}',
  is_ai_bot INTEGER NOT NULL DEFAULT 0,
  bot_name TEXT,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  visitor_id TEXT,
  processor TEXT NOT NULL DEFAULT 'stripe',
  amount DOUBLE PRECISION NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  type TEXT NOT NULL DEFAULT 'one_time',
  customer_id TEXT,
  customer_email TEXT,
  attributed_source TEXT NOT NULL DEFAULT 'Direct',
  attributed_campaign TEXT NOT NULL DEFAULT '',
  attributed_landing_page TEXT NOT NULL DEFAULT '/',
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'custom_event',
  match_rule TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS funnels (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  steps_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  condition TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'slack',
  target TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS integrations (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  connected_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  scopes_json TEXT NOT NULL DEFAULT '["read","write"]',
  last_used TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS social_mentions (
  id TEXT PRIMARY KEY,
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  url TEXT NOT NULL,
  attributed_visits INTEGER NOT NULL DEFAULT 0,
  attributed_revenue DOUBLE PRECISION NOT NULL DEFAULT 0,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS magic_link_tokens (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_website_ts ON events(website_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_sessions_website_ts ON sessions(website_id, started_at);
CREATE INDEX IF NOT EXISTS idx_payments_website_ts ON payments(website_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_visitors_website ON visitors(website_id);
