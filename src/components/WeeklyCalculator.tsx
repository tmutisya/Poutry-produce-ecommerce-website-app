/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { CartItem, Product } from "../types";
import { ShoppingBasket, Truck, Percent, Sparkles, Plus, Minus } from "lucide-react";
import { PRODUCTS } from "../data";

interface WeeklyCalculatorProps {
  onAddSelectedItems: (items: CartItem[]) => void;
}

export default function WeeklyCalculator({ onAddSelectedItems }: WeeklyCalculatorProps) {
  const [eggCount, setEggCount] = useState(2); // 2 dozen default
  const [broilerCount, setBroilerCount] = useState(1); // 1 broiler bird default
  const [frequency, setFrequency] = useState<"weekly" | "once">("weekly");
  const [added, setAdded] = useState(false);

  // Grab the actual products from product module
  const eggProd = PRODUCTS.find((p) => p.id === "premium-eggs-dozen") || PRODUCTS[0];
  const broilerProd = PRODUCTS.find((p) => p.id === "broiler-chicken-whole") || PRODUCTS[2];

  // Prices
  const eggPrice = eggProd.price;
  const broilerPrice = broilerProd.price;

  // Real-time calculation
  const totalEggsCost = eggCount * eggPrice;
  const totalBroilersCost = broilerCount * broilerPrice;
  const subtotal = totalEggsCost + totalBroilersCost;

  // Apply 10% subscription discount
  const isSub = frequency === "weekly";
  const finalPrice = isSub ? subtotal * 0.9 : subtotal;
  const discountAmount = isSub ? subtotal * 0.1 : 0;

  // Free delivery threshold check
  const isFreeDelivery = finalPrice >= 35;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : 3.00;
  const grandTotal = finalPrice + deliveryFee;

  const handleAssembleBasket = () => {
    if (eggCount === 0 && broilerCount === 0) return;

    const itemsToAdd: CartItem[] = [];

    if (eggCount > 0) {
      itemsToAdd.push({
        product: {
          ...eggProd,
          name: `Custom Basket: ${eggProd.name}`
        },
        quantity: eggCount,
        isSubscription: isSub
      });
    }

    if (broilerCount > 0) {
      itemsToAdd.push({
        product: {
          ...broilerProd,
          name: `Custom Basket: ${broilerProd.name}`
        },
        quantity: broilerCount,
        isSubscription: isSub
      });
    }

    onAddSelectedItems(itemsToAdd);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="bg-gradient-to-br from-amber-50 to-stone-100 p-6 md:p-8 rounded-3xl border border-stone-200/90 shadow-sm relative overflow-hidden">
      {/* Decorative farm graphics background */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex flex-col lg:flex-row gap-8 items-stretch relative">
        
        {/* Left Interactive Control Panel */}
        <div className="flex-1 space-y-6">
          <div>
            <span className="text-amber-800 text-xs font-mono font-bold tracking-widest uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Quick Configuration
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-stone-900 mt-1">
              Build Your Fresh Farm Basket
            </h2>
            <p className="text-muted text-sm text-stone-600 mt-1">
              Move the sliders to match your household's weekly high-protein fresh grocery requirements.
            </p>
          </div>

          <hr className="border-stone-200" />

          {/* Slider 1: Pasture Eggs Selection */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="bg-amber-100 text-amber-900 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                  🥚
                </span>
                <div>
                  <span className="font-display text-base font-bold text-stone-850">Free-Range Pasture Eggs</span>
                  <span className="text-stone-500 text-xs block">${eggPrice.toFixed(2)} / Dozen</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setEggCount(Math.max(0, eggCount - 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-stone-100 rounded text-stone-600"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center font-mono font-bold text-stone-900 text-sm">
                  {eggCount}
                </span>
                <button
                  type="button"
                  onClick={() => setEggCount(Math.min(10, eggCount + 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-stone-100 rounded text-stone-600"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="10"
                value={eggCount}
                onChange={(e) => setEggCount(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <span className="text-xs font-mono font-semibold text-stone-500 w-16 text-right shrink-0">
                {eggCount * 12} Eggs
              </span>
            </div>
          </div>

          {/* Slider 2: Organic Whole Broilers Selection */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="bg-amber-100 text-amber-900 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                  🍗
                </span>
                <div>
                  <span className="font-display text-base font-bold text-stone-850">Organic Dressed Broilers</span>
                  <span className="text-stone-500 text-xs block">${broilerPrice.toFixed(2)} / Bird (~2.0kg)</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setBroilerCount(Math.max(0, broilerCount - 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-stone-100 rounded text-stone-600"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center font-mono font-bold text-stone-900 text-sm">
                  {broilerCount}
                </span>
                <button
                  type="button"
                  onClick={() => setBroilerCount(Math.min(5, broilerCount + 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-stone-100 rounded text-stone-600"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="5"
                value={broilerCount}
                onChange={(e) => setBroilerCount(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <span className="text-xs font-mono font-semibold text-stone-500 w-16 text-right shrink-0">
                {broilerCount} Chicken
              </span>
            </div>
          </div>

          <hr className="border-stone-200" />

          {/* Freq selection to boost ARR */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider pl-1 block">
              Choose Delivery Frequency
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFrequency("once")}
                className={`py-3 px-4 rounded-xl border font-semibold text-xs tracking-wide transition-all ${
                  frequency === "once"
                    ? "bg-stone-900 border-stone-900 text-white shadow-sm"
                    : "bg-white border-stone-200 text-stone-700 hover:border-stone-300"
                }`}
              >
                Deliver Once
              </button>
              <button
                type="button"
                onClick={() => setFrequency("weekly")}
                className={`py-3 px-4 rounded-xl border font-semibold text-xs tracking-wide transition-all relative ${
                  frequency === "weekly"
                    ? "bg-stone-900 border-stone-900 text-white shadow-sm"
                    : "bg-white border-stone-200 text-stone-700 hover:border-stone-300"
                }`}
              >
                Weekly Subscription
                {frequency !== "weekly" && (
                  <span className="absolute -top-2 right-2 bg-amber-500 text-stone-950 font-bold font-mono text-[9px] px-1.5 py-0.5 rounded-full animate-bounce">
                    10% Off
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Financial Calculation & Reassuring Summary */}
        <div className="w-full lg:w-80 bg-white rounded-2xl border border-stone-200/95 p-6 flex flex-col justify-between shadow-sm relative">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-stone-900 text-lg">Basket Summary</h3>
            
            <div className="space-y-2 text-sm text-stone-600">
              <div className="flex justify-between">
                <span>Eggs ({eggCount} doz)</span>
                <span className="font-mono text-stone-950">${totalEggsCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Broilers ({broilerCount} birds)</span>
                <span className="font-mono text-stone-950">${totalBroilersCost.toFixed(2)}</span>
              </div>

              {isSub && (
                <div className="flex justify-between text-amber-700 font-semibold bg-amber-50 p-2 rounded border border-amber-100">
                  <span className="flex items-center gap-1 text-xs">
                    <Percent className="w-3 h-3" /> Sub discount (10%)
                  </span>
                  <span className="font-mono text-xs">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <hr className="border-stone-100" />

              <div className="flex justify-between text-stone-850">
                <span>Deliver Fee</span>
                <span className="font-mono">
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-semibold font-display text-xs">FREE</span>
                  ) : (
                    `$${deliveryFee.toFixed(2)}`
                  )}
                </span>
              </div>
            </div>

            {/* Delivery threshold bar converter */}
            <div className="bg-stone-50 p-3 rounded-lg border border-stone-100 text-center">
              {isFreeDelivery ? (
                <p className="text-xs text-emerald-700 font-semibold flex items-center justify-center gap-1.5 leading-tight">
                  <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Your basket unlocks FREE delivery!
                </p>
              ) : (
                <div>
                  <p className="text-xs text-stone-600 font-medium">
                    Add <span className="font-bold text-stone-900">${(35 - finalPrice).toFixed(2)}</span> more to unlock <span className="font-bold text-emerald-600">FREE local delivery</span>.
                  </p>
                  <div className="w-full h-1.5 bg-stone-200 mt-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (finalPrice / 35) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-stone-150 mt-6 md:mt-0">
            <div className="flex justify-between items-baseline mb-4">
              <span className="text-sm text-stone-500 font-medium">Estimated Total:</span>
              <span className="text-3xl font-black font-display text-stone-950 font-mono">
                ${grandTotal.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              disabled={eggCount === 0 && broilerCount === 0}
              onClick={handleAssembleBasket}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 ${
                eggCount === 0 && broilerCount === 0
                  ? "bg-stone-100 border border-stone-200 text-stone-400 cursor-not-allowed"
                  : added
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-stone-950 hover:bg-amber-600 hover:shadow-md"
              }`}
            >
              <ShoppingBasket className="w-4 h-4" />
              <span>{added ? "Custom Basket Loaded!" : "Load Custom Basket"}</span>
            </button>

            <span className="text-[10px] text-stone-400 block text-center mt-2">
              Cancel or change items anytime instantly via client panel
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
