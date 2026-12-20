# Sajedar Unified Telemetry Integration

## 1. Environment Variables
Add these to your `.env` (or Vercel deployment environment):

```env
TELEMETRY_URL=https://sajedar.com/api/telemetry/ingest
TELEMETRY_SECRET=2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618
TELEMETRY_HOST=<your-subdomain>.sajedar.com
```

*(For Next.js/Vite client-side bundles, prefix as needed, e.g. `NEXT_PUBLIC_TELEMETRY_URL` / `VITE_TELEMETRY_URL`.)*

## 2. API Endpoint & Authentication
- **Method:** `POST`
- **URL:** `https://sajedar.com/api/telemetry/ingest`
- **Headers:**
  - `Content-Type: application/json`
  - `X-Telemetry-Secret: 2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618`

## 3. Payload Schema
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `host` | `string` | Mandatory | Exact lowercased canonical subdomain (e.g., `link.sajedar.com`). Never send `localhost`. |
| `event_type` | `string` | Mandatory | `'pageview'`, `'heartbeat'`, `'scroll'`, `'cta_click'`, or `'conversion'` |
| `path` | `string` | Mandatory | Relative URL path starting with `/` (e.g., `/`, `/pricing`) |
| `referrer` | `string` | Optional | `document.referrer` |
| `device_type` | `string` | Optional | `'mobile'`, `'desktop'`, or `'tablet'` |
| `screen_res` | `string` | Optional | `'WIDTHxHEIGHT'` (e.g., `'1920x1080'`) |
| `scroll_pct` | `integer` | Optional | Max vertical scroll depth (`0`–`100`) |
| `duration_sec` | `integer` | Optional | Dwell time on page in seconds |
| `target_id` | `string` | For clicks | CTA identifier (e.g., `'whatsapp_agent_click'`) |
| `metadata` | `object` | Optional | Key-value data; for WhatsApp/call clicks, include `{"href": "https://wa.me/..."}` |
