# NaafaHisab — Revenue-First Web Analytics

A full-stack DataFast clone built with Next.js 15, React 19, Tailwind CSS v4, and built-in `node:sqlite` (zero external database setup required).

## Folder Structure

```
NaafaHisab/
├── public/
│   ├── tracker.js          # <5KB async tracking script (cookie & cookieless modes)
│   └── llms.txt            # Machine-readable summary for AI agents
├── packages/
│   ├── cli/                # Node CLI (`naafahisab`) wrapping the REST API
│   └── mcp-server/         # MCP stdio server for Cursor, Claude Code, Codex
├── src/
│   ├── app/
│   │   ├── page.tsx        # Marketing landing page + interactive "Try this" demo
│   │   ├── demo/           # Public live demo dashboard
│   │   ├── dashboard/      # Authenticated founder dashboard
│   │   ├── share/[id]/     # Public shareable dashboard (?realtime=1, ?insights=1)
│   │   ├── widgets/[id]/recent/ # Embeddable recent-sales badge
│   │   ├── signin/         # Magic-link, Google OAuth, and 1-click Demo sign-in
│   │   ├── pricing/        # Starter & Growth plans with event-tier slider
│   │   ├── docs/           # Installation, custom goals, REST API, CLI & MCP docs
│   │   ├── changelog/      # Product changelog
│   │   ├── blog/           # Founder playbooks
│   │   ├── affiliates/     # 50% commission affiliate program
│   │   ├── crawlers/       # AI crawler directory
│   │   ├── privacy/        # Privacy Policy
│   │   ├── terms/          # Terms of Service
│   │   ├── dpa/            # GDPR DPA
│   │   └── api/            # Ingestion (/api/collect), Payments, Webhooks, Auth, /api/v1/*
│   ├── components/         # Navbar, Footer, PricingSection, AnalyticsDashboard
│   └── lib/                # SQLite schema (db.ts), seed data (seed.ts), analytics.ts, auth.ts
└── tests/                  # Automated unit/integration tests
```

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page, `/demo` for the live seeded dashboard, or `/signin` to sign in with 1-click Demo mode.
