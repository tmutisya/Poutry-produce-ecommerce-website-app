/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: "eggs" | "broilers";
  price: number;
  unit: string;
  description: string;
  image: string;
  benefits: string[];
  inStock: boolean;
  bestSeller?: boolean;
  badge?: string;
  nutrition?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  isSubscription: boolean; // True if customer chooses continuous weekly dispatch
}

export interface Recipe {
  title: string;
  difficulty: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
  proFarmTip: string;
  farmAddons: Array<{
    itemName: string;
    quantity: number;
    reason: string;
  }>;
}

export interface OrderResult {
  success: boolean;
  orderId: string;
  deliveryDay: string;
  zoneName: string;
  deliverySlot: string;
  message: string;
  estimatedTime: string;
}
