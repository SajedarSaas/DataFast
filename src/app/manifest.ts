import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NaafaHisab — Revenue-First Web Analytics",
    short_name: "NaafaHisab",
    description:
      "Discover which marketing channels bring paying customers. Attribute revenue from Stripe, LemonSqueezy, Polar, and Shopify directly to traffic sources.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#E78468",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
