import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://nafahisab.sajedar.com";
  const lastModified = new Date("2026-12-28");

  const routes: Array<{ path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }> = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/demo", priority: 0.9, freq: "weekly" },
    { path: "/pricing", priority: 0.9, freq: "weekly" },
    { path: "/vat-calculator-nepal", priority: 0.9, freq: "monthly" },
    { path: "/cod-profit-calculator", priority: 0.9, freq: "monthly" },
    { path: "/docs", priority: 0.8, freq: "weekly" },
    { path: "/blog", priority: 0.8, freq: "weekly" },
    { path: "/crawlers", priority: 0.7, freq: "monthly" },
    { path: "/changelog", priority: 0.6, freq: "weekly" },
    { path: "/affiliates", priority: 0.6, freq: "monthly" },
    { path: "/privacy", priority: 0.3, freq: "yearly" },
    { path: "/terms", priority: 0.3, freq: "yearly" },
    { path: "/dpa", priority: 0.3, freq: "yearly" },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
