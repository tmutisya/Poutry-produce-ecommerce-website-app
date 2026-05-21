/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from "./types";

export const PRODUCTS: Product[] = [
  {
    id: "premium-eggs-dozen",
    name: "Gold-Standard Free-Range Eggs (Dozen)",
    category: "eggs",
    price: 6.50,
    unit: "Dozen (12 Eggs)",
    description: "Harvested daily from our heritage hens foraging on fresh lush pastures. High in Omega-3 with exceptionally rich, dark golden yolks.",
    image: "https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&q=80&w=600",
    benefits: [
      "100% pasture-raised & outdoors-loving hens",
      "Hand-collected at dawn, delivered within 36 hours",
      "Robust shells with no chemically-induced washes"
    ],
    inStock: true,
    bestSeller: true,
    badge: "Most Popular",
    nutrition: ["6.3g Protein / Egg", "Zero synthetic chemicals", "Rich in Lutein and Vitamins D & E"]
  },
  {
    id: "eggs-tray-30",
    name: "Farmstead Tray Eggs (30-Pack Tray)",
    category: "eggs",
    price: 14.50,
    unit: "Flats (30 Eggs)",
    description: "Perfect for active family kitchens, pastry chefs, and breakfast connoisseurs. Nestled safely in biodegradable honeycomb trays.",
    image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&q=80&w=600",
    benefits: [
      "Bulk tray saving of over 25% vs single cartons",
      "Excellent foaming strength for premium baking",
      "Cushioned secure delivery box to prevent hairline cracks"
    ],
    inStock: true,
    badge: "Best Value",
    nutrition: ["High culinary grade", "Superb yolk elasticity", "Ideal high-protein meal preps"]
  },
  {
    id: "broiler-chicken-whole",
    name: "Organic Pasture Broiler (Whole Dressed)",
    category: "broilers",
    price: 18.00,
    unit: "Whole Bird (~2.0 kg)",
    description: "Raise-slow broilers with regular foraging rotations on fresh clover soil. Exceptionally juicy breast meat with rich, traditional poultry flavor.",
    image: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&q=80&w=600",
    benefits: [
      "No antibiotics, no growth-accelerating hormones",
      "Air-chilled to capture lean premium muscle juices",
      "Fully dressed, clean, truss-ready for immediate roasting"
    ],
    inStock: true,
    bestSeller: true,
    badge: "Plump & Tender",
    nutrition: ["22.5g Protein per serve", "Low saturated fats vs caged birds", "Unmatched natural juicy texture"]
  },
  {
    id: "broiler-cuts-portioned",
    name: "Prime Butcher's Cuts Box",
    category: "broilers",
    price: 23.50,
    unit: "1.8 kg Mixed Box",
    description: "Sealed culinary variety box featuring surgically butchered skin-on breast fillets, plump thighs, and juicy meat drumsticks in separate packs.",
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=600",
    benefits: [
      "Individually vacuum-sealed for custom portion cooking",
      "Ready to freeze - lasts 12 months in home freezer",
      "Quick marinade-ready preps saving dinner prep hours"
    ],
    inStock: true,
    badge: "Chef's Cut",
    nutrition: ["Clean skin-on boneless cuts", "Zero added saltwater brine plumping", "Sourced from young pasture birds"]
  }
];

export const REVIEWS = [
  {
    id: "rev1",
    author: "Elena Rostov",
    role: "Local Home Cook & Mom",
    rating: 5,
    text: "I haven't tasted eggs like this since visiting my grandmother's village. The yolks are literally dark orange, almost red! And the broiler was so tender, it fell off the bone during Sunday roast. Local delivery was right on time.",
    date: "2 Days ago"
  },
  {
    id: "rev2",
    author: "Chef Marcus G.",
    role: "Proprietor, Oak Room Bistro",
    rating: 5,
    text: "For our baking and egg recipes, yolk purity and structural integrity are non-negotiable. Feather & Flock's 30-egg trays are consistently pristine and hold an incredible whip. The wholesale broiler cuts fry exceptionally crisp.",
    date: "1 Week ago"
  },
  {
    id: "rev3",
    author: "David Vance",
    role: "Fitness & Nutrition Specialist",
    rating: 5,
    text: "Having a recurring weekly subscription of free-range eggs and whole broilers has completely streamlined my protein intake. The delivery is consistently contactless and cold-insulated. Phenomenal quality.",
    date: "3 Weeks ago"
  }
];

export const ADVANTAGES = [
  {
    title: "Unmatched Morning Harvest",
    desc: "Your eggs are sorted, naturally sanitized, and packed on the very morning of dispatch to secure maximum farm freshness."
  },
  {
    title: "100% Free-Range Pasture Grown",
    desc: "Our broilers and hens play, forage, and sunbathe daily in chemical-free pesticide-free clover grasslands."
  },
  {
    title: "Guaranteed Local Cold Chain",
    desc: "Delivered directly from our pens to your doors in custom refrigerated vans. Never sits on warm wholesale shelves."
  }
];

export const DELIVERY_ZONES = [
  { prefix: "E1", zone: "Zone A (Metro North & East)", days: "Tuesday & Thursday Delivery", charge: 2.50 },
  { prefix: "N1", zone: "Zone A (Metro North & East)", days: "Tuesday & Thursday Delivery", charge: 2.50 },
  { prefix: "W1", zone: "Zone B (Metro West & South)", days: "Monday & Friday Delivery", charge: 3.00 },
  { prefix: "SW", zone: "Zone B (Metro West & South)", days: "Monday & Friday Delivery", charge: 3.00 },
  { prefix: "Other", zone: "Zone C (Outer Surburbs & Surrounding)", days: "Saturday Morning Delivery", charge: 5.00 }
];
