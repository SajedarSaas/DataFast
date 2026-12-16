#!/usr/bin/env node
/**
 * NaafaHisab MCP Server (JSON-RPC 2.0 over stdio)
 * Exposes: naafahisab_analytics_overview, naafahisab_analytics_countries,
 *          naafahisab_visitors_search, naafahisab_visitors_get
 */
import readline from "node:readline";

const baseUrl = process.env.NAAFAHISAB_URL || "http://localhost:3000";
const apiKey = process.env.NAAFAHISAB_API_KEY || "nh_live_demo_key_2026";

const TOOLS = [
  {
    name: "naafahisab_analytics_overview",
    description: "Get revenue, visitors, conversion rate, and RPV overview for a website.",
    inputSchema: {
      type: "object",
      properties: {
        websiteId: { type: "string", default: "ws_demo" },
        period: { type: "string", default: "30d" },
      },
    },
  },
  {
    name: "naafahisab_analytics_countries",
    description: "Get country breakdown with visitors and attributed revenue.",
    inputSchema: {
      type: "object",
      properties: {
        websiteId: { type: "string", default: "ws_demo" },
        period: { type: "string", default: "30d" },
      },
    },
  },
  {
    name: "naafahisab_visitors_search",
    description: "Search visitor profiles by email, name, source, or country.",
    inputSchema: {
      type: "object",
      properties: {
        websiteId: { type: "string", default: "ws_demo" },
        q: { type: "string", default: "" },
      },
    },
  },
  {
    name: "naafahisab_visitors_get",
    description: "Get full event and payment journey for a specific visitor ID.",
    inputSchema: {
      type: "object",
      properties: {
        visitorId: { type: "string" },
      },
      required: ["visitorId"],
    },
  },
];

async function callApi(path) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  return res.json();
}

async function handleToolCall(name, args = {}) {
  const websiteId = args.websiteId || "ws_demo";
  const period = args.period || "30d";

  if (name === "naafahisab_analytics_overview") {
    return callApi(`/api/v1/analytics?websiteId=${websiteId}&period=${period}`);
  }
  if (name === "naafahisab_analytics_countries") {
    return callApi(`/api/v1/analytics?websiteId=${websiteId}&period=${period}&dimension=country`);
  }
  if (name === "naafahisab_visitors_search") {
    return callApi(`/api/v1/visitors?websiteId=${websiteId}&q=${encodeURIComponent(args.q || "")}`);
  }
  if (name === "naafahisab_visitors_get") {
    return callApi(`/api/v1/visitors/${encodeURIComponent(args.visitorId)}`);
  }
  throw new Error(`Unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }

  const send = (result, error) => {
    const msg = error
      ? { jsonrpc: "2.0", id: req.id, error }
      : { jsonrpc: "2.0", id: req.id, result };
    process.stdout.write(JSON.stringify(msg) + "\n");
  };

  try {
    if (req.method === "initialize") {
      send({
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "naafahisab-mcp", version: "1.0.0" },
      });
    } else if (req.method === "tools/list") {
      send({ tools: TOOLS });
    } else if (req.method === "tools/call") {
      const data = await handleToolCall(req.params?.name, req.params?.arguments);
      send({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
    } else if (req.id !== undefined) {
      send({});
    }
  } catch (err) {
    send(null, { code: -32000, message: err.message });
  }
});
