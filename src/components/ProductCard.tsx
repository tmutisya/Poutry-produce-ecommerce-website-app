/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Product, CartItem } from "../types";
import { Check, ShoppingBag, Radio, ShieldCheck, Zap } from "lucide-react";

interface ProductCardProps {
  key?: string;
  product: Product;
  onAddToCart: (item: CartItem) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [isSubscription, setIsSubscription] = useState(false);
  const [added, setAdded] = useState(false);

  // Subscription triggers 10% discount to boost monthly recurrent conversion
  const finalPrice = isSubscription ? product.price * 0.9 : product.price;

  const handleAdd = () => {
    onAddToCart({
      product,
      quantity: 1,
      isSubscription
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col group h-full">
      {/* Image & Badge Header */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Subtle decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        
        {/* Left top accent badge */}
        {product.badge && (
          <span className="absolute top-4 left-4 font-display text-xs font-semibold uppercase tracking-wider bg-amber-500 text-stone-950 px-3 py-1 rounded-full shadow-sm">
            {product.badge}
          </span>
        )}

        {/* Right top price tag */}
        <div className="absolute bottom-4 left-4 text-white">
          <p className="text-xs text-stone-200/90 font-mono tracking-wider font-medium">{product.unit}</p>
        </div>
      </div>

      {/* Content Form Body */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-2">
          <h3 className="font-display text-xl font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
            {product.name}
          </h3>
        </div>

        <p className="text-sm text-stone-600 leading-relaxed mb-4 flex-1">
          {product.description}
        </p>

        {/* Bullet benefits */}
        <div className="space-y-2 mb-5">
          {product.benefits.map((benefit, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-stone-700">
              <span className="text-amber-600 mt-0.5 shrink-0">✓</span>
              <span>{benefit}</span>
            </div>
          ))}
        </div>

        {/* Nutrition values pills */}
        {product.nutrition && (
          <div className="flex flex-wrap gap-1.5 mb-5 border-t border-b border-stone-100 py-3">
            {product.nutrition.map((nut, index) => (
              <span
                key={index}
                className="bg-amber-50 text-[10px] font-mono text-amber-950 font-medium px-2 py-0.5 rounded border border-amber-100"
              >
                {nut}
              </span>
            ))}
          </div>
        )}

        {/* Conversion Option: Once vs Recurring subscription */}
        <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 mb-5 text-stone-900">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-xs font-semibold text-stone-600 uppercase tracking-widest pl-1">
              Select Delivery Plan
            </span>
            <span className="text-[10px] font-mono bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
              Save 10% on Subscriptions
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsSubscription(false)}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                !isSubscription
                  ? "bg-white border-stone-900 text-stone-950 shadow-sm"
                  : "bg-transparent border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              <Radio className={`w-3.5 h-3.5 shrink-0 ${!isSubscription ? "text-amber-600" : ""}`} />
              Buy Once
            </button>

            <button
              type="button"
              onClick={() => setIsSubscription(true)}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                isSubscription
                  ? "bg-white border-stone-900 text-stone-950 shadow-sm"
                  : "bg-transparent border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              <Radio className={`w-3.5 h-3.5 shrink-0 ${isSubscription ? "text-amber-600" : ""}`} />
              Weekly Delivery
            </button>
          </div>
        </div>

        {/* Call to Action Bar */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-stone-500 font-mono line-through block leading-none">
              {isSubscription ? `$${product.price.toFixed(2)}` : ""}
            </span>
            <span className="text-2xl font-bold font-display text-stone-900">
              ${finalPrice.toFixed(2)}
            </span>
            <span className="text-xs text-stone-400 block font-light">
              {isSubscription ? "/ week" : "/ single"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-display font-bold text-sm tracking-wide transition-all duration-200 ${
              added
                ? "bg-emerald-600 focus:ring-2 focus:ring-emerald-400 text-white"
                : "bg-stone-900 text-white hover:bg-amber-900 focus:ring-2 focus:ring-stone-500 hover:shadow-md"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4 text-emerald-100" />
                <span>Added to Basket</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>{isSubscription ? "Subscribe" : "Add to Cart"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
