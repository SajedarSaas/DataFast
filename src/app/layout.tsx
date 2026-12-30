import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nafahisab.sajedar.com"),
  title: {
    default: "NaafaHisab — Revenue-First Web Analytics for Founders",
    template: "%s | NaafaHisab",
  },
  description:
    "Discover which marketing channels bring paying customers. Attribute revenue from Stripe, LemonSqueezy, Polar, and Shopify directly to traffic sources with a <5KB privacy-first script, REST API, and MCP server.",
  keywords: [
    "revenue attribution",
    "web analytics",
    "SaaS analytics",
    "Stripe analytics",
    "cookieless analytics",
    "revenue per visitor",
    "MCP analytics server",
    "Nepal VAT calculator",
    "COD profit calculator Nepal",
    "NaafaHisab",
  ],
  authors: [{ name: "NaafaHisab", url: "https://nafahisab.sajedar.com" }],
  creator: "NaafaHisab",
  publisher: "Sajedar.com",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "NaafaHisab",
    title: "NaafaHisab — Revenue-First Web Analytics for Founders",
    description:
      "From first click to customer. Attribute revenue from Stripe, LemonSqueezy, Polar, and Shopify directly to traffic sources.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NaafaHisab — Revenue-First Web Analytics for Founders",
    description:
      "Answer which marketing channels bring paying customers with revenue-first web analytics.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#E78468",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=window.location.hostname.toLowerCase();var u="https://seo.153.76.249.224.sslip.io/api/telemetry/ingest";var s="2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618";var t=Date.now(),m=0;window.addEventListener("scroll",function(){var x=document.documentElement.scrollHeight-window.innerHeight;if(x>0){var p=Math.min(100,Math.round((window.scrollY/x)*100));if(p>m)m=p;}},{passive:true});function send(e,ex){ex=ex||{};fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Telemetry-Secret":s},body:JSON.stringify({host:h,event_type:e,path:window.location.pathname||"/",referrer:document.referrer||"",device_type:window.innerWidth<768?"mobile":"desktop",screen_res:window.screen.width+"x"+window.screen.height,language:navigator.language||"en",scroll_pct:m,duration_sec:Math.round((Date.now()-t)/1000),target_id:ex.targetId||"",metadata:ex.metadata||{}}),keepalive:true}).catch(function(){});}send("pageview");setInterval(function(){send("heartbeat");},30000);document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("a, button"):null;if(!el)return;var href=el.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|m\\.me|facebook\\.com\\/messages|tel:/.test(href)||el.dataset.trackCta){send("cta_click",{targetId:el.id||el.dataset.trackCta||"outbound_contact_click",metadata:{href:href,label:(el.innerText||"").trim().slice(0,50)}});}});})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#E78468]/20 selection:text-[#e16540]">
        {children}
      </body>
    </html>
  );
}
