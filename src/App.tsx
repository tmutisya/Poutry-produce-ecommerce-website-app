/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { PRODUCTS, REVIEWS, ADVANTAGES } from "./data";
import { Product, CartItem, Recipe, OrderResult } from "./types";
import ProductCard from "./components/ProductCard";
import WeeklyCalculator from "./components/WeeklyCalculator";
import DeliveryChecker from "./components/DeliveryChecker";
import {
  ShoppingBag,
  Clock,
  Sparkles,
  Check,
  ChefHat,
  Trash2,
  Calendar,
  Lock,
  MessageSquare,
  Gift,
  HelpCircle,
  Truck,
  Phone,
  MapPin,
  X,
  Plus,
  Minus
} from "lucide-react";

export default function App() {
  // --- Cart State ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // --- AI Recipe Hub State ---
  const [recipePreference, setRecipePreference] = useState("");
  const [recipeTarget, setRecipeTarget] = useState<"broilers" | "eggs" | "either">("either");
  const [recipeResult, setRecipeResult] = useState<Recipe | null>(null);
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [recipeError, setRecipeError] = useState("");

  // --- Checkout / Order Booking State ---
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<OrderResult | null>(null);

  // Checkout inputs
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [checkoutPostcode, setCheckoutPostcode] = useState("");
  const [checkoutTimeSlot, setCheckoutTimeSlot] = useState("Morning Run (8 AM - 12 PM)");

  // --- Filter State ---
  const [activeCategory, setActiveCategory] = useState<"all" | "eggs" | "broilers">("all");

  // Load sample initial recipe on page mount to drive engagement
  useEffect(() => {
    fetchAIRecommendation("Quick Garlic Roast Chicken & Perfect Poached Egg", "either");
  }, []);

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prevCart) => {
      // Check if item already exists with matching option
      const existingIdx = prevCart.findIndex(
        (item) =>
          item.product.id === newItem.product.id &&
          item.isSubscription === newItem.isSubscription
      );

      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += newItem.quantity;
        return updated;
      } else {
        return [...prevCart, newItem];
      }
    });
  };

  const handleAddMultipleToCart = (newItems: CartItem[]) => {
    setCart((prevCart) => {
      let temp = [...prevCart];
      newItems.forEach((newItem) => {
        const existingIdx = temp.findIndex(
          (item) =>
            item.product.id === newItem.product.id &&
            item.isSubscription === newItem.isSubscription
        );
        if (existingIdx > -1) {
          temp[existingIdx].quantity += newItem.quantity;
        } else {
          temp.push(newItem);
        }
      });
      return temp;
    });
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    setCart((prevCart) => {
      const updated = [...prevCart];
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].quantity = newQty;
      }
      return updated;
    });
  };

  const handleRemoveFromCart = (index: number) => {
    setCart((prevCart) => prevCart.filter((_, idx) => idx !== index));
  };

  // Calculate cart metrics
  const cartSubtotal = cart.reduce((accum, item) => {
    const itemPrice = item.isSubscription
      ? item.product.price * 0.9
      : item.product.price;
    return accum + itemPrice * item.quantity;
  }, 0);

  const isFreeDeliveryForCart = cartSubtotal >= 35;
  const cartDeliveryFee = cart.length === 0 ? 0 : isFreeDeliveryForCart ? 0 : 3.00;
  const cartGrandTotal = cartSubtotal + cartDeliveryFee;

  // --- Call Gemini Recipe API ---
  const fetchAIRecommendation = async (userSpec: string, type: "eggs" | "broilers" | "either") => {
    setRecipeLoading(true);
    setRecipeError("");
    try {
      const resp = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType: type,
          specifications: userSpec
        })
      });

      if (!resp.ok) {
        throw new Error("We couldn't reach the AI Farm Hub. Check your internet or API credentials.");
      }

      const data = await resp.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setRecipeResult(data);
    } catch (err: any) {
      setRecipeError(err.message || "Something went wrong creating this customized recipe.");
    } finally {
      setRecipeLoading(false);
    }
  };

  const handleGenerateRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAIRecommendation(recipePreference, recipeTarget);
  };

  // Add items specified by AI recommendations
  const handleAddAIProduct = (itemName: string, count: number) => {
    // Match the product name.
    // Normalized check
    const matchedProduct = PRODUCTS.find(
      (p) =>
        p.name.toLowerCase().includes(itemName.toLowerCase()) ||
        itemName.toLowerCase().includes(p.name.toLowerCase()) ||
        (itemName.toLowerCase().includes("egg") && p.category === "eggs") ||
        (itemName.toLowerCase().includes("broiler") && p.category === "broilers")
    );

    if (matchedProduct) {
      handleAddToCart({
        product: matchedProduct,
        quantity: count || 1,
        isSubscription: false
      });
    } else {
      // Fallback
      handleAddToCart({
        product: PRODUCTS[0],
        quantity: 1,
        isSubscription: false
      });
    }
  };

  // --- Call Order Submission API ---
  const handleProcessCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName || !checkoutPhone || !checkoutAddress || !checkoutPostcode) {
      alert("Please fill in all requested fields for home delivery.");
      return;
    }

    setBookingLoading(true);
    try {
      const orderPayload = {
        customerName: checkoutName,
        phone: checkoutPhone,
        address: checkoutAddress,
        postcode: checkoutPostcode,
        items: cart.map((i) => ({
          id: i.product.id,
          name: i.product.name,
          qty: i.quantity,
          isSubscription: i.isSubscription
        })),
        totalAmount: cartGrandTotal,
        deliverySlot: checkoutTimeSlot
      };

      const resp = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });

      const result: OrderResult = await resp.json();
      setBookingResult(result);
      setCart([]); // Reset basket upon successful booking
    } catch (err: any) {
      alert("Order processing failed: " + err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const filteredProducts = PRODUCTS.filter(
    (p) => activeCategory === "all" || p.category === activeCategory
  );

  return (
    <div className="min-h-screen flex flex-col selection:bg-amber-200 selection:text-amber-900 bg-[#FAF9F6] text-stone-900">
      
      {/* 1. Global Announcement Ticker */}
      <div id="announcement-ticker" className="bg-stone-900 text-stone-100 text-center py-2 px-4 text-xs font-mono tracking-wider flex items-center justify-center gap-2 relative z-50">
        <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>NEXT LOCAL COLD-VAN DEPARTURE: <strong className="text-amber-400 font-bold">TODAY AT 2:00 PM</strong>. FREE HOME DISPATCH FOR ORDERS OVER $35!</span>
      </div>

      {/* 2. Brand Header */}
      <header id="main-header" className="sticky top-0 bg-white/95 backdrop-blur border-b border-stone-200/90 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 text-stone-950 w-10 h-10 rounded-xl flex items-center justify-center shadow-sm relative overflow-hidden group">
              <span className="font-display font-black text-xl tracking-tight group-hover:scale-110 transition-transform">F</span>
              <div className="absolute inset-0 border border-stone-950/10 rounded-xl" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-stone-950 leading-none">
                Feather & Flock
              </h1>
              <span className="text-[10px] font-mono tracking-widest text-stone-500 uppercase">
                Pasture Poultry & Eggs
              </span>
            </div>
          </div>

          {/* Quick Stats Block (Architectural Honesty) */}
          <div className="hidden md:flex items-center gap-6 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Poultry Pens Dispatching Live</span>
            </div>
            <div className="h-4 w-px bg-stone-200" />
            <div className="flex items-center gap-1.5 font-mono">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Harvest Freshness Limit: &lt; 36 Hours</span>
            </div>
          </div>

          {/* Interactive Basket Trigger */}
          <div className="flex items-center gap-3">
            <button
              id="view-basket-button"
              onClick={() => setIsCartOpen(true)}
              className="bg-stone-950 hover:bg-amber-900 text-white flex items-center gap-2.5 py-2.5 px-4 rounded-xl transition-all font-display font-bold text-xs tracking-wide shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">My Farm Basket</span>
              <span className="bg-amber-400 text-stone-950 w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Immersive Hero Landing Section */}
      <section id="hero-landing" className="relative py-12 md:py-20 overflow-hidden bg-gradient-to-b from-white to-[#FAF9F6]">
        {/* Animated fluid blur effect */}
        <div className="blob-backdrop top-10 left-10" />
        <div className="blob-backdrop bottom-10 right-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column Text / Selling Points */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-950 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-amber-200 animate-fade-in shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>100% Organically Raised Premium Sourcing</span>
              </div>

              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-stone-950 tracking-tight leading-[1.05]">
                Harvested at Dawn. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 to-amber-900">
                  Delivered to Your Door by Noon.
                </span>
              </h2>

              <p className="text-stone-700 text-base sm:text-lg leading-relaxed max-w-xl">
                We're a family-owned certified pasture-poultry estate. Our heritage hens forage in sunshine, producing rich, dark-orange egg yolks packed with Omega-3, while our slow-raised broilers offer spectacular, juicy, high-protein family meals. Available for once-off purchases or continuous weekly savings in our custom refrigerated vans.
              </p>

              {/* Conversion Statistics Pills */}
              <div className="grid grid-cols-3 gap-4 py-2 text-stone-900">
                <div className="border-l-2 border-amber-500 pl-3">
                  <span className="block font-display text-2xl font-black font-mono">100%</span>
                  <span className="text-xs text-stone-505 font-medium">Free Range Pasture</span>
                </div>
                <div className="border-l-2 border-amber-500 pl-3">
                  <span className="block font-display text-2xl font-black font-mono">&lt; 36h</span>
                  <span className="text-xs text-stone-505 font-medium">Nest to Kitchen</span>
                </div>
                <div className="border-l-2 border-amber-500 pl-3">
                  <span className="block font-display text-2xl font-black font-mono">0%</span>
                  <span className="text-xs text-stone-505 font-medium">Antibiotics / Grains</span>
                </div>
              </div>

              {/* Action Anchors */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href="#basket-builder"
                  className="bg-amber-500 hover:bg-amber-600 text-stone-950 text-center font-display font-bold text-sm tracking-wide py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4" />
                  Customize My Farm Box
                </a>
                <a
                  href="#produce-catalog"
                  className="bg-white border border-stone-250 text-stone-850 hover:bg-stone-50 text-center font-display font-semibold text-sm tracking-wide py-3.5 px-6 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
                >
                  Browse Flock Produce
                </a>
              </div>
            </div>

            {/* Right Column Featured Visual Container */}
            <div className="lg:col-span-5 relative mt-8 lg:mt-0">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-stone-200/90 aspect-[4/3] sm:aspect-[16/10] lg:aspect-square">
                <img
                  src="https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=600"
                  alt="Feather & Flock Poultry farm fresh eggs forage hens"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex flex-col justify-end p-6" />
                
                {/* Embedded dynamic proof tag */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur p-4 rounded-2xl border border-stone-100 flex items-center gap-3 shadow-md">
                  <div className="bg-amber-100 text-amber-900 w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0">
                    🍳
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold font-display text-stone-900 truncate">
                      Gold-Standard Free-Range Eggs
                    </p>
                    <p className="text-[10px] text-stone-500 font-mono">
                      Harvested today 6:30 AM • Certified Organic
                    </p>
                  </div>
                  <a
                    href="#produce-catalog"
                    className="text-xs font-display font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 py-1.5 px-3 rounded-lg transition-all shrink-0"
                  >
                    Shop
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Core Bento Advantages Banner */}
      <section id="advantages-bento" className="py-12 bg-white border-t border-b border-stone-200/85">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="font-display text-xs font-bold text-amber-800 uppercase tracking-widest font-mono">The Feather & Flock Difference</h3>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-stone-900 mt-1">Why Families Choose Our Pasture Produce</h2>
            <p className="text-stone-600 text-sm mt-1">Direct from local clover grasslands bypassing bulk supermarkets storage weeks.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ADVANTAGES.map((advantage, index) => (
              <div key={index} className="bg-[#FAF9F6] p-6 rounded-2xl border border-stone-200/90 space-y-3 shadow-2xs group hover:border-amber-500/50 transition-all">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl font-bold border border-stone-150 shadow-2xs">
                  {index === 0 ? "🥚" : index === 1 ? "🍀" : "🚛"}
                </div>
                <h3 className="font-display text-lg font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                  {advantage.title}
                </h3>
                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                  {advantage.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Custom Farm Basket Builder (WeeklyCalculator Integration) */}
      <section id="basket-builder" className="py-16 bg-[#FAF9F6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="mb-8 text-center max-w-lg mx-auto">
            <span className="bg-amber-500/10 text-amber-900 py-1 px-3.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-amber-500/20">
              Interactive Basket Configuration
            </span>
            <p className="text-xs text-stone-500 mt-2 font-mono">
              Configure proteins instantly below and unlock exclusive weekly recurring discounts
            </p>
          </div>
          <WeeklyCalculator onAddSelectedItems={handleAddMultipleToCart} />
        </div>
      </section>

      {/* 6. Produce Catalog Section */}
      <section id="produce-catalog" className="py-16 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header & Filter System TO maximize conversions */}
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-10 pb-6 border-b border-stone-100">
            <div>
              <span className="text-amber-800 text-xs font-mono font-bold tracking-widest uppercase">The Farm Pantry</span>
              <h2 className="font-display text-3xl font-extrabold text-stone-900 mt-1">Our Produce Catalog</h2>
              <p className="text-stone-600 text-sm mt-1">Hand-selected, chemical-free items of premium nutritional index.</p>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`py-2 px-4 rounded-xl font-display font-bold text-xs tracking-wide transition-all ${
                  activeCategory === "all"
                    ? "bg-amber-500 text-stone-950 shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                All Produce
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory("eggs")}
                className={`py-2 px-4 rounded-xl font-display font-bold text-xs tracking-wide transition-all ${
                  activeCategory === "eggs"
                    ? "bg-amber-500 text-stone-950 shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Pasture Eggs
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory("broilers")}
                className={`py-2 px-4 rounded-xl font-display font-bold text-xs tracking-wide transition-all ${
                  activeCategory === "broilers"
                    ? "bg-amber-500 text-stone-950 shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Organic Broilers
              </button>
            </div>
          </div>

          {/* Product grid list */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />
            ))}
          </div>

        </div>
      </section>

      {/* 7. Gemini Recipe Expert AI Assistant Section */}
      <section id="ai-recipe-expert" className="py-16 bg-[#F4F3EF] border-t border-b border-stone-200/90 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left AI form picker */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-1.5 bg-amber-200 text-amber-950 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-amber-300">
                <ChefHat className="w-3.5 h-3.5 text-amber-800" />
                <span>Gemini Chef AI Integration</span>
              </div>

              <h2 className="font-display text-3xl font-extrabold text-stone-950">
                What are you cooking tonight?
              </h2>

              <p className="text-stone-700 text-sm leading-relaxed">
                Our resident AI Culinary Expert can generate step-by-step poultry and pasture egg recipes customized to your preferences, then recommend the exact farm cut needed.
              </p>

              <form onSubmit={handleGenerateRecipe} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                
                {/* 1. Category */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2 font-mono">
                    High-Protein Hero
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setRecipeTarget("either")}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all border ${
                        recipeTarget === "either"
                          ? "bg-amber-500 border-amber-500 text-stone-950"
                          : "bg-transparent border-stone-250 text-stone-600 hover:text-stone-950"
                      }`}
                    >
                      Surprise Me
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipeTarget("eggs")}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all border ${
                        recipeTarget === "eggs"
                          ? "bg-amber-500 border-amber-500 text-stone-950"
                          : "bg-transparent border-stone-250 text-stone-600 hover:text-stone-950"
                      }`}
                    >
                      Pasture Eggs
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipeTarget("broilers")}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all border ${
                        recipeTarget === "broilers"
                          ? "bg-amber-500 border-amber-500 text-stone-950"
                          : "bg-transparent border-stone-250 text-stone-600 hover:text-stone-950"
                      }`}
                    >
                      Organic Broilers
                    </button>
                  </div>
                </div>

                {/* 2. Text Input */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 font-mono">
                    Culinary Specifications (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={recipePreference}
                    onChange={(e) => setRecipePreference(e.target.value)}
                    placeholder="e.g. Gluten-free roast option, creamy carbonara under 15 mins, or super crisp protein deep-fries"
                    className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 font-sans text-stone-900"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={recipeLoading}
                  className="w-full bg-stone-950 text-white hover:bg-amber-900 font-display font-bold text-xs tracking-wider py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {recipeLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                      <span>Consulting AI Farm Hub...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Formulate Chef Recipe</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Recipe Showcase Output */}
            <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-3xl border border-stone-200/95 shadow-sm relative min-h-[400px] flex flex-col justify-between">
              
              {/* Error overlay or state */}
              {recipeError && (
                <div className="inset-0 bg-red-50 p-6 rounded-2xl border border-red-200 flex flex-col items-center justify-center text-center">
                  <p className="text-red-800 text-sm font-semibold">{recipeError}</p>
                  <p className="text-stone-500 text-xs mt-1">Please make sure your GEMINI_API_KEY is configured in Secrets panel.</p>
                </div>
              )}

              {/* Loading Placeholder */}
              {recipeLoading && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur rounded-3xl flex flex-col items-center justify-center text-center p-8 z-20">
                  <span className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <p className="font-display font-extrabold text-stone-900 mt-4 text-base">Gemini Sourcing New Culinary Sensation...</p>
                  <span className="text-stone-505 text-xs font-mono mt-1">Configuring protein proportions, estimating timing ranges</span>
                </div>
              )}

              {recipeResult ? (
                <div className="space-y-6 text-stone-900">
                  {/* Recipe Header info */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-100 pb-4">
                    <div>
                      <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded font-bold">
                        {recipeResult.difficulty} Difficulty
                      </span>
                      <h3 className="font-display text-2xl font-black text-stone-950 mt-1">
                        {recipeResult.title}
                      </h3>
                    </div>
                    {/* timing metrics */}
                    <div className="flex gap-3 text-xs text-stone-505 shrink-0 bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                      <div>
                        <span className="block font-semibold">Prep</span>
                        <span className="font-mono font-bold text-stone-900">{recipeResult.prepTime}</span>
                      </div>
                      <div className="w-px bg-stone-200" />
                      <div>
                        <span className="block font-semibold">Cook</span>
                        <span className="font-mono font-bold text-stone-900">{recipeResult.cookTime}</span>
                      </div>
                      <div className="w-px bg-stone-200" />
                      <div>
                        <span className="block font-semibold">Serves</span>
                        <span className="font-mono font-bold text-stone-900">{recipeResult.servings}</span>
                      </div>
                    </div>
                  </div>

                  {/* Body grid: Ingredients & Directions */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Ingredients list */}
                    <div className="md:col-span-5 space-y-2.5">
                      <h4 className="font-display text-xs font-bold text-stone-850 uppercase tracking-widest">
                        Ingredients List
                      </h4>
                      <ul className="space-y-2 text-xs text-stone-700">
                        {recipeResult.ingredients.map((ing, idx) => (
                          <li key={idx} className="flex gap-1.5 items-start">
                            <span className="text-amber-500">•</span>
                            <span>{ing}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Directions */}
                    <div className="md:col-span-7 space-y-2.5">
                      <h4 className="font-display text-xs font-bold text-stone-850 uppercase tracking-widest">
                        Chef Instructions
                      </h4>
                      <ol className="space-y-3 text-xs text-stone-750 leading-relaxed">
                        {recipeResult.instructions.map((ins, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="bg-stone-150 font-bold font-mono text-stone-900 w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="flex-1">{ins}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* Pro Tip Callout */}
                  <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-4 text-xs text-amber-950 flex items-start gap-2.5">
                    <span className="text-lg">💡</span>
                    <div>
                      <strong className="font-display font-bold">Pro Pasture Poultry Tip: </strong>
                      <span>{recipeResult.proFarmTip}</span>
                    </div>
                  </div>

                  {/* High conversion farm add-on recommendation links */}
                  {recipeResult.farmAddons && recipeResult.farmAddons.length > 0 && (
                    <div className="border-t border-stone-150 pt-5 space-y-3">
                      <h4 className="font-display text-xs font-bold text-stone-850 uppercase tracking-widest">
                        Unlock Gourmet Flavor: Recommended Fresh Farm Addons
                      </h4>
                      <div className="space-y-2">
                        {recipeResult.farmAddons.map((addon, aIdx) => (
                          <div
                            key={aIdx}
                            className="bg-stone-50 border border-stone-200 p-3 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-stone-900 flex items-center gap-1.5">
                                <span className="text-amber-500">🛒</span>
                                {addon.itemName} (Recommended Qty: {addon.quantity})
                              </p>
                              <p className="text-stone-600 text-[11px] leading-snug mt-0.5">
                                {addon.reason}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddAIProduct(addon.itemName, addon.quantity)}
                              className="bg-amber-500 hover:bg-amber-600 text-stone-950 text-[11px] font-display font-bold tracking-wider py-2 px-3.5 rounded-lg transition-all shadow-xs shrink-0 inline-flex items-center gap-1"
                            >
                              <span>Add Recommended</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-12">
                  <div className="bg-amber-100 text-amber-900 w-16 h-16 rounded-full flex items-center justify-center text-3xl">
                    🍳
                  </div>
                  <h3 className="font-display text-xl font-bold text-stone-900">Configure Your Recipe Choice</h3>
                  <p className="text-stone-505 text-xs max-w-sm leading-relaxed">
                    Choose Pasture Eggs, Organic Dressed Broilers, or let the AI Chef build a surprise recipe based on available farm pantry items.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* 8. Delivery Service Checker Widget Section */}
      <section id="delivery-info" className="py-16 bg-white border-b border-stone-200/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-5">
              <span className="text-amber-800 text-xs font-mono font-bold tracking-widest uppercase">Direct-From-Farm Route System</span>
              <h2 className="font-display text-3xl font-extrabold text-[#111]">
                Do We Deliver To Your Neighborhood?
              </h2>
              <p className="text-stone-750 text-sm leading-relaxed">
                To guarantee optimal organic food freshness, we maintain a dedicated in-house delivery fleet. For customer inquiries or to submit manual / customized order plans directly, please reach us on <strong>+254707967165</strong> or email us at <a href="mailto:loooipo433@gmail.com" className="text-amber-800 underline font-semibold">loooipo433@gmail.com</a>.
              </p>

              {/* Feature check lists */}
              <ul className="space-y-3 text-xs sm:text-sm text-stone-750">
                <li className="flex items-start gap-2.5">
                  <span className="bg-emerald-100 text-emerald-800 font-bold scale-90 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0">✓</span>
                  <span><strong>Secure Temperature Seals:</strong> Cold-stored whole pasture birds are checked down to 2°C before delivery.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="bg-emerald-100 text-emerald-800 font-bold scale-90 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0">✓</span>
                  <span><strong>Zero Contact Safe Drop:</strong> Configurable at checkout block for doorstep, garage placement or custom safety boxes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="bg-emerald-100 text-emerald-800 font-bold scale-90 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0">✓</span>
                  <span><strong>Real-time WhatsApp / SMS Alert:</strong> Recieve live status tags the minute our route enters your postal block.</span>
                </li>
              </ul>
            </div>

            <div className="p-0.5 bg-stone-200/80 rounded-2xl">
              <DeliveryChecker />
            </div>

          </div>
        </div>
      </section>

      {/* 9. Testimonial Trust proof Section */}
      <section id="testimonials" className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-amber-800 text-xs font-mono font-bold tracking-widest uppercase block">Proven Satisfaction</span>
            <h2 className="font-display text-3xl font-extrabold text-stone-900 mt-1">Endorsed By Families & Chefs</h2>
            <p className="text-sm text-stone-605 mt-1">Read the verified journey comments from residential homes and commercial kitchens.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((rev) => (
              <div key={rev.id} className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Stars */}
                  <div className="flex gap-1">
                    {[...Array(rev.rating)].map((_, s) => (
                      <span key={s} className="text-amber-500 text-base">★</span>
                    ))}
                  </div>
                  <p className="text-stone-750 text-xs sm:text-sm leading-relaxed italic">
                    "{rev.text}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-stone-100">
                  <div className="w-10 h-10 bg-amber-150 text-amber-950 font-display font-extrabold text-sm rounded-full flex items-center justify-center">
                    {rev.author.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <h4 className="font-display text-xs font-bold text-stone-900">{rev.author}</h4>
                    <p className="text-[10px] text-stone-500 font-mono">{rev.role}</p>
                  </div>
                  <span className="text-[10px] text-stone-400 font-mono ml-auto">{rev.date}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 10. Comprehensive Trust Banner & Footer */}
      <footer className="bg-stone-950 text-stone-400 py-12 border-t border-stone-900 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top Trust columns info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 border-b border-stone-850 pb-8">
            
            <div className="space-y-3">
              <h4 className="font-display font-bold text-stone-100 text-base">Feather & Flock Farm</h4>
              <p className="text-stone-500 text-xs leading-relaxed">
                Est. 2021. Organically raising robust pasture-rotational broilers and free roaming heritage egg layers with no antibiotic formulas.
              </p>
              <p className="text-[10px] font-mono text-amber-400">
                100% Transparency. Traceable Produce.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-display font-bold text-stone-100 text-xs uppercase font-mono tracking-wider">Quick Sourcing</h4>
              <ul className="space-y-1 text-xs">
                <li><a href="#basket-builder" className="hover:text-amber-400 transition-colors">Farm Basket Builder</a></li>
                <li><a href="#produce-catalog" className="hover:text-amber-400 transition-colors">Eggs Catalog</a></li>
                <li><a href="#produce-catalog" className="hover:text-amber-400 transition-colors">Free-range Broilers</a></li>
                <li><a href="#ai-recipe-expert" className="hover:text-amber-400 transition-colors">AI Chef Recipies</a></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-display font-bold text-stone-100 text-xs uppercase font-mono tracking-wider">Delivery Support</h4>
              <ul className="space-y-1 text-xs">
                <li><a href="#delivery-info" className="hover:text-amber-400 transition-colors">Refrigerated Route Maps</a></li>
                <li><span className="text-stone-500">Urgent SMS Helpline: <a href="tel:+254707967165" className="hover:text-amber-400 transition-colors">+254707967165</a></span></li>
                <li><span className="text-stone-500">Email Updates / Orders: <a href="mailto:loooipo433@gmail.com" className="hover:text-amber-400 transition-colors">loooipo433@gmail.com</a></span></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-display font-bold text-stone-100 text-xs uppercase font-mono tracking-wider">Secure Food Sourcing</h4>
              <p className="text-stone-500 text-xs leading-snug">
                Every bird grows at an biological slow rate to guarantee incredible, plump bone-density, tenderness and rich traditional flavor profile.
              </p>
              <div className="bg-stone-900 border border-stone-800 p-2.5 rounded-lg text-[10px] text-amber-500 font-mono">
                ✓ Certified Food Pastures Safe
              </div>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-550 text-center">
            <p>© {new Date().getFullYear()} Feather & Flock Poultry Farm. All rights preserved.</p>
            <p className="font-mono text-[10px]">
              AI Assistant Consultations Powered by Google Gemini-3.5-Flash Mime-Schema Integration.
            </p>
          </div>

        </div>
      </footer>

      {/* 11. Unified Side-Drawer Basket / Shopping Cart Panel Component */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            
            {/* Backdrop overlay */}
            <div
              className="absolute inset-0 bg-stone-900/60 transition-opacity"
              onClick={() => {
                if (!bookingLoading) {
                  setIsCartOpen(false);
                  setIsCheckingOut(false);
                  setBookingResult(null);
                }
              }}
            />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-md">
                <div className="flex h-full flex-col bg-white shadow-2xl border-l border-stone-200">
                  
                  {/* Drawer Header */}
                  <div className="px-6 py-6 bg-stone-950 text-white flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-lg font-bold" id="slide-over-title">
                        {isCheckingOut ? "Checkout & Book Delivery" : "Your Farmstead Basket"}
                      </h2>
                      <p className="text-[10px] text-amber-400 font-mono tracking-wider">
                        FEATHER & FLOCK REFRIGERATED DELIVERY RUN
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartOpen(false);
                        setIsCheckingOut(false);
                        setBookingResult(null);
                      }}
                      className="rounded-lg text-stone-400 hover:text-white hover:bg-stone-900 p-2.5 shrink-0 transition-all border border-stone-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Drawer Body content */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 text-stone-900">
                    
                    {/* Order success confirmation */}
                    {bookingResult ? (
                      <div className="space-y-6 text-center py-8">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-3xl mx-auto border border-emerald-200">
                          ✓
                        </div>
                        
                        <div>
                          <h3 className="font-display text-2xl font-black text-stone-950">Booking Confirmed!</h3>
                          <p className="text-stone-500 font-mono text-xs mt-1">Delivery Reference ID: {bookingResult.orderId}</p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-left space-y-3 text-xs leading-relaxed">
                          <p className="text-stone-750">
                            {bookingResult.message}
                          </p>
                          <div className="border-t border-stone-200 pt-3 flex items-center justify-between">
                            <span className="font-semibold text-stone-600 block uppercase tracking-widest text-[9px]">Calculated Zone</span>
                            <span className="font-bold text-stone-900 font-display">{bookingResult.zoneName}</span>
                          </div>
                          <div className="flex items-center justify-between border-t border-stone-150 pt-3">
                            <span className="font-semibold text-stone-600 block uppercase tracking-widest text-[9px]">Delivering Hours</span>
                            <span className="font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded font-mono">{bookingResult.estimatedTime}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs text-stone-500">
                            We have queued your dispatch run. An expert driver will contact you at your phone number on delivery morning.
                          </p>
                          <p className="text-[11px] text-stone-500 bg-stone-100 p-2.5 rounded-lg border border-stone-200">
                            Need help? Contact support at <a href="mailto:loooipo433@gmail.com" className="text-amber-700 underline font-medium font-mono">loooipo433@gmail.com</a> or call <a href="tel:+254707967165" className="text-amber-700 underline font-medium font-mono">+254707967165</a>.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCartOpen(false);
                              setIsCheckingOut(false);
                              setBookingResult(null);
                            }}
                            className="w-full bg-stone-950 text-white hover:bg-amber-800 font-display font-semibold text-xs tracking-wider py-3 px-4 rounded-xl transition-all"
                          >
                            Return to Farm Shop
                          </button>
                        </div>
                      </div>
                    ) : isCheckingOut ? (
                      /* CHECKOUT FORM VIEW */
                      <form onSubmit={handleProcessCheckout} className="space-y-4">
                        
                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-start gap-2 text-xs text-amber-950 mb-4">
                          <span className="text-lg">🚚</span>
                          <p>
                            We schedule your batch delivery on specific days based on the postcode provided. Type your details below.
                          </p>
                        </div>

                        {/* Name Input */}
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-widest mb-1.5 font-mono">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={checkoutName}
                            onChange={(e) => setCheckoutName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 text-stone-900"
                          />
                        </div>

                        {/* Phone Input (Required for SMS Alerts) */}
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-widest mb-1.5 font-mono flex items-center justify-between">
                            <span>Phone Number (For SMS Alerts)</span>
                            <span className="text-amber-800 font-bold text-[9px]">Highly Required</span>
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              required
                              value={checkoutPhone}
                              onChange={(e) => setCheckoutPhone(e.target.value)}
                              placeholder="e.g. 555-019-2831"
                              className="w-full text-xs p-3 pl-10 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 text-stone-900"
                            />
                            <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                          </div>
                        </div>

                        {/* Delivery Address */}
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-widest mb-1.5 font-mono">
                            Street Address
                          </label>
                          <input
                            type="text"
                            required
                            value={checkoutAddress}
                            onChange={(e) => setCheckoutAddress(e.target.value)}
                            placeholder="e.g. 15 Maple Avenue, Apt 4B"
                            className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 text-stone-900"
                          />
                        </div>

                        {/* Postcode check zone */}
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-widest mb-1.5 font-mono flex items-center justify-between">
                            <span>Postcode Zone Block</span>
                            <span className="text-[9px] font-semibold text-stone-500">e.g. E1, N1, SW, W1</span>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              value={checkoutPostcode}
                              onChange={(e) => setCheckoutPostcode(e.target.value)}
                              placeholder="e.g. E1 6AN"
                              className="w-full text-xs p-3 pl-10 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 font-mono text-stone-900"
                            />
                            <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                          </div>
                        </div>

                        {/* Desired delivery slot */}
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-widest mb-1.5 font-mono">
                            Time Slot Preference
                          </label>
                          <select
                            value={checkoutTimeSlot}
                            onChange={(e) => setCheckoutTimeSlot(e.target.value)}
                            className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-stone-50 text-stone-900"
                          >
                            <option value="Morning Run (8 AM - 12 PM)">Morning Run (8 AM - 12 PM)</option>
                            <option value="Afternoon Run (12 PM - 4 PM)">Afternoon Run (12 PM - 4 PM)</option>
                            <option value="Contactless Safe porch Drop">Contactless Safe porch Drop</option>
                          </select>
                        </div>

                        {/* Total indicator */}
                        <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-2 text-xs">
                          <div className="flex justify-between font-medium">
                            <span className="text-stone-550">Basket Items</span>
                            <span className="font-mono text-stone-950">${cartSubtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium">
                            <span className="text-stone-550">Local Delivery Fee</span>
                            <span className="font-mono text-stone-950">
                              {cartDeliveryFee === 0 ? "FREE" : `$${cartDeliveryFee.toFixed(2)}`}
                            </span>
                          </div>
                          <hr className="border-stone-200/60" />
                          <div className="flex justify-between items-baseline font-bold text-stone-950">
                            <span className="font-display">Total Charge:</span>
                            <span className="font-mono text-xl text-amber-900">${cartGrandTotal.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-4">
                          <button
                            type="button"
                            disabled={bookingLoading}
                            onClick={() => setIsCheckingOut(false)}
                            className="bg-stone-100 hover:bg-stone-200 border border-stone-250 text-stone-700 font-display font-medium text-xs tracking-wider py-3 px-4 rounded-xl transition-all"
                          >
                            Back To Basket
                          </button>
                          
                          <button
                            type="submit"
                            disabled={bookingLoading}
                            className="bg-stone-950 hover:bg-amber-900 text-white font-display font-bold text-xs tracking-wide py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                          >
                            {bookingLoading ? (
                              <>
                                <span className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                                <span>Booking...</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5 text-amber-400" />
                                <span>Complete Booking</span>
                              </>
                            )}
                          </button>
                        </div>

                      </form>
                    ) : cart.length === 0 ? (
                      /* EMPTY BASKET VIEW */
                      <div className="flex flex-col items-center justify-center text-center py-16 space-y-4">
                        <div className="bg-amber-100 text-amber-900 w-16 h-16 rounded-full flex items-center justify-center text-3xl">
                          🥚
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-stone-950">Your Farm Basket is Empty</h3>
                          <p className="text-stone-505 text-xs max-w-xs mt-1 leading-relaxed">
                            Combine delicious breakfast eggs or slow pasture-raised roasting broilers to build the healthy grocery box your family deserves.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCartOpen(false)}
                          className="bg-stone-950 font-display text-xs font-bold text-white py-2.5 px-6 rounded-xl shadow-sm hover:bg-amber-800 transition-all"
                        >
                          Keep Shoping
                        </button>
                      </div>
                    ) : (
                      /* BASKET ITEM LIST VIEW */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs font-mono font-bold border-b border-stone-100 pb-3">
                          <span className="text-stone-550 uppercase tracking-widest">Sourced Items ({cart.length})</span>
                          <span className="text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded uppercase">Freshly Checked</span>
                        </div>

                        {/* List rendering */}
                        <div className="space-y-3.5">
                          {cart.map((item, index) => {
                            const discountedPrice = item.isSubscription
                              ? item.product.price * 0.9
                              : item.product.price;

                            return (
                              <div
                                key={index}
                                className="bg-[#FAF9F6] border border-stone-200 p-3 rounded-xl flex items-start gap-3 relative transition-all hover:bg-white"
                              >
                                {/* Thumbnail */}
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-lg object-cover shrink-0 border border-stone-200"
                                />

                                <div className="flex-1 min-w-0 pr-6 space-y-1">
                                  <h4 className="font-display text-xs font-bold text-stone-950 truncate">
                                    {item.product.name}
                                  </h4>
                                  
                                  <div className="flex items-center gap-1.5 text-[10px]">
                                    <span className="font-mono font-medium text-stone-550">
                                      {item.product.unit}
                                    </span>
                                    {item.isSubscription && (
                                      <span className="bg-amber-200 text-amber-950 font-bold px-1 py-0.5 rounded uppercase tracking-wider">
                                        Weekly (Rec Saving 10%)
                                      </span>
                                    )}
                                  </div>

                                  {/* Multiplied item price */}
                                  <p className="font-mono font-bold text-stone-900 text-xs">
                                    ${(discountedPrice * item.quantity).toFixed(2)}
                                  </p>

                                  {/* Quantity adjustment buttons */}
                                  <div className="flex items-center gap-1.5 pt-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateQuantity(index, -1)}
                                      className="bg-white border border-stone-200 hover:bg-stone-100 w-5 h-5 flex items-center justify-center rounded-md"
                                    >
                                      <Minus className="w-2.5 h-2.5 text-stone-600" />
                                    </button>
                                    <span className="w-5 text-center font-mono font-bold text-xs">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateQuantity(index, 1)}
                                      className="bg-white border border-stone-200 hover:bg-stone-100 w-5 h-5 flex items-center justify-center rounded-md"
                                    >
                                      <Plus className="w-2.5 h-2.5 text-stone-600" />
                                    </button>
                                  </div>

                                </div>

                                {/* Trash bin removal */}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFromCart(index)}
                                  className="absolute top-3 right-3 text-stone-400 hover:text-red-600 p-1 rounded hover:bg-stone-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {/* Free shipping booster gauge */}
                        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs space-y-2 text-amber-950">
                          {isFreeDeliveryForCart ? (
                            <p className="font-semibold flex items-center gap-1.5 text-emerald-800">
                              <span className="text-base">🎉</span> Your basket qualifies for FREE refrigerated delivery dispatch!
                            </p>
                          ) : (
                            <div>
                              <p className="leading-snug">
                                Add <strong className="font-bold text-stone-950 font-mono">${(35 - cartSubtotal).toFixed(2)}</strong> more worth of proteins to unlock <strong className="font-bold text-stone-950 font-display">FREE local cold delivery</strong>.
                              </p>
                              <div className="w-full h-1 bg-amber-200/80 rounded-full mt-2 overflow-hidden">
                                <div
                                  className="bg-amber-600 h-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, (cartSubtotal / 35) * 100)}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Calculation Totals */}
                        <div className="border-t border-stone-150 pt-4 space-y-2 text-xs text-stone-600">
                          <div className="flex justify-between">
                            <span>Sourced Proteins Subtotal</span>
                            <span className="font-mono text-stone-950">${cartSubtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Refrigerated Express Dispatch</span>
                            <span className="font-mono text-stone-950">
                              {cartDeliveryFee === 0 ? (
                                <strong className="text-emerald-700 font-bold font-display">FREE</strong>
                              ) : (
                                `$${cartDeliveryFee.toFixed(2)}`
                              )}
                            </span>
                          </div>
                          <hr className="border-stone-100" />
                          <div className="flex justify-between items-baseline font-bold text-stone-950 py-1">
                            <span className="font-display text-sm">Estimated Total Booking:</span>
                            <span className="font-mono text-2xl text-amber-900">${cartGrandTotal.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Checkout CTAs */}
                        <div className="pt-4 space-y-2">
                          <button
                            type="button"
                            onClick={() => setIsCheckingOut(true)}
                            className="w-full bg-stone-950 text-white hover:bg-amber-900 font-display font-bold text-xs tracking-wide py-3.5 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span>Confirm Delivery Options</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => setIsCartOpen(false)}
                            className="w-full text-center text-xs font-semibold hover:text-[#111] transition-all text-stone-550 border border-stone-200 py-2 rounded-lg"
                          >
                            Continue Browsing
                          </button>
                        </div>

                      </div>
                    )}

                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
