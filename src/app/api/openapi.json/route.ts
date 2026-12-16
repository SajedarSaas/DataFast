import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "NaafaHisab Analytics API",
      version: "1.0.0",
      description: "Revenue-first web analytics REST API for founders, CLI, and MCP agents.",
    },
    servers: [{ url: "/api" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", description: "API key (nh_live_...)" },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/collect": { post: { summary: "Ingest pageview, custom goal, or identify event" } },
      "/payments": { post: { summary: "Record custom payment tied to visitor ID" } },
      "/v1/analytics": { get: { summary: "Query overview KPIs, timeseries, breakdowns, insights, and realtime" } },
      "/v1/visitors": { get: { summary: "Search visitor profiles" } },
      "/v1/visitors/{id}": { get: { summary: "Get full visitor journey timeline" } },
      "/v1/funnels": { get: { summary: "List funnels with drop-off stats" }, post: { summary: "Create funnel" } },
      "/v1/goals": { get: { summary: "List goals" }, post: { summary: "Create goal" } },
      "/v1/mentions": { get: { summary: "List X & Reddit mentions" }, post: { summary: "Record social mention" } },
      "/v1/gsc": { get: { summary: "Get Google Search Console keywords with estimated revenue" } },
      "/v1/import/plausible": { post: { summary: "Import historical Plausible.io data" } },
    },
  });
}
