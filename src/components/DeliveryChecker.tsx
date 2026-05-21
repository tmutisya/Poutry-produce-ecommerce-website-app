/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { DELIVERY_ZONES } from "../data";
import { MapPin, Calendar, Clock, Smile, Search } from "lucide-react";

export default function DeliveryChecker() {
  const [postcode, setPostcode] = useState("");
  const [result, setResult] = useState<{
    found: boolean;
    zone: string;
    days: string;
    charge: number;
    prefix: string;
  } | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postcode.trim()) return;

    const trimmed = postcode.trim().toUpperCase();
    // Try to find matching prefix in first 2-3 characters of input
    const match = DELIVERY_ZONES.find((z) =>
      trimmed.startsWith(z.prefix)
    );

    if (match) {
      setResult({
        found: true,
        zone: match.zone,
        days: match.days,
        charge: match.charge,
        prefix: match.prefix
      });
    } else {
      // Default to outer suburbs fallback
      const otherMatch = DELIVERY_ZONES.find((z) => z.prefix === "Other")!;
      setResult({
        found: true,
        zone: otherMatch.zone,
        days: otherMatch.days,
        charge: otherMatch.charge,
        prefix: "Other Areas"
      });
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm relative">
      <h3 className="font-display font-bold text-lg text-stone-900 mb-2 flex items-center gap-2">
        <MapPin className="text-amber-600 w-5 h-5 shrink-0" />
        Fresh Home Delivery Checker
      </h3>
      <p className="text-stone-600 text-xs leading-relaxed mb-4">
        We deliver in custom refrigerated vans direct from the farm. Type your starting postcode block (e.g. E1, SW, N1) to view delivery days.
      </p>

      <form onSubmit={handleCheck} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="e.g. E1, SW1, NW"
            className="w-full text-xs py-2.5 pl-3 pr-8 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono text-stone-900 bg-stone-50"
          />
          <Search className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-3" />
        </div>
        <button
          type="submit"
          className="bg-stone-950 hover:bg-amber-800 text-white font-display font-semibold text-xs tracking-wide px-4 rounded-xl transition-all shadow-sm"
        >
          Check
        </button>
      </form>

      {/* Lookup result display */}
      {result && (
        <div className="mt-4 p-3 bg-stone-50 border border-stone-250 rounded-xl space-y-2.5 animate-fade-in text-stone-900">
          <div className="flex items-center justify-between text-xs font-bold border-b border-stone-150 pb-2">
            <span className="text-stone-600 uppercase tracking-widest text-[10px]">Zone Match</span>
            <span className="font-mono text-amber-900 bg-amber-100 px-2 py-0.5 rounded uppercase">
              {result.prefix}
            </span>
          </div>

          <p className="text-xs font-semibold text-stone-850">
            {result.zone}
          </p>

          <div className="space-y-1.5 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>
                Schedule: <strong className="text-stone-900 font-bold">{result.days}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Slot: <strong>8:00 AM - 1:00 PM Slot</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Smile className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Standard Fee: <strong className="text-stone-900 font-bold">${result.charge.toFixed(2)}</strong> (or <strong className="text-emerald-700 font-semibold font-display">FREE above $35</strong>)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
