"use client";

import { useState } from "react";

export default function CodProfitCalculatorClient() {
  const [price, setPrice] = useState("1800");
  const [cost, setCost] = useState("750");
  const [shipping, setShipping] = useState("150");
  const [adCpa, setAdCpa] = useState("220");
  const [rtoPct, setRtoPct] = useState("15");

  const p = Number(price) || 0;
  const c = Number(cost) || 0;
  const s = Number(shipping) || 0;
  const a = Number(adCpa) || 0;
  const r = Math.min(99, Math.max(0, Number(rtoPct) || 0)) / 100;

  const deliveredRate = 1 - r;
  const netPerOrder = deliveredRate * (p - c - s) - r * s - a;
  const marginPct = p > 0 ? (netPerOrder / (p * deliveredRate || 1)) * 100 : 0;

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["Selling Price (Rs.)", price, setPrice],
          ["Product Cost (Rs.)", cost, setCost],
          ["Courier / Delivery Fee (Rs.)", shipping, setShipping],
          ["Ad Cost per Order / CPA (Rs.)", adCpa, setAdCpa],
          ["RTO / Return Rate (%)", rtoPct, setRtoPct],
        ].map(([label, val, setter]) => (
          <label key={label as string} className="block text-sm font-medium text-gray-700">
            {label as string}
            <input
              type="number"
              min="0"
              value={val as string}
              onChange={(e) => (setter as (v: string) => void)(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-300 px-3 py-2 text-base"
            />
          </label>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="text-xs text-gray-500">Expected Net Profit / Order</div>
          <div
            className={`mt-1 text-2xl font-bold ${
              netPerOrder >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            Rs. {netPerOrder.toFixed(0)}
          </div>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="text-xs text-gray-500">Effective Margin (Delivered Rev)</div>
          <div className="mt-1 text-2xl font-bold text-gray-900">{marginPct.toFixed(1)}%</div>
        </div>
      </div>
    </div>
  );
}
