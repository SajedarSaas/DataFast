"use client";

import { useState } from "react";

export default function VatCalculatorClient() {
  const [amount, setAmount] = useState("1000");
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const num = Math.max(0, Number(amount) || 0);
  const net = mode === "exclusive" ? num : num / 1.13;
  const vat = mode === "exclusive" ? num * 0.13 : num - net;
  const gross = mode === "exclusive" ? num + vat : num;

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("exclusive")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            mode === "exclusive" ? "bg-[#e16540] text-white" : "bg-gray-100 text-gray-700"
          }`}
        >
          Add 13% VAT (Exclusive)
        </button>
        <button
          type="button"
          onClick={() => setMode("inclusive")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            mode === "inclusive" ? "bg-[#e16540] text-white" : "bg-gray-100 text-gray-700"
          }`}
        >
          Remove 13% VAT (Inclusive)
        </button>
      </div>

      <label className="mt-5 block text-sm font-medium text-gray-700">
        Amount (NPR)
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-base"
        />
      </label>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="text-xs text-gray-500">Net Amount</div>
          <div className="mt-1 text-xl font-bold text-gray-900">Rs. {net.toFixed(2)}</div>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="text-xs text-gray-500">13% VAT</div>
          <div className="mt-1 text-xl font-bold text-[#e16540]">Rs. {vat.toFixed(2)}</div>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="text-xs text-gray-500">Total (Incl. VAT)</div>
          <div className="mt-1 text-xl font-bold text-gray-900">Rs. {gross.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}
