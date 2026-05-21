import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent startup failures if key is absent
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Recipe Expert API (Gemini Powered)
app.post("/api/recipe", async (req, res) => {
  try {
    const { requestType, specifications } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a culinary expert for Feather & Flock Poultry Farm. 
Generate a spectacular, step-by-step recipe that highlights either farm-fresh eggs or premium broiler chicken.
Client requested: "${specifications || "Surprise me with something amazing"}"
Request Type: "${requestType || "either"}"

Include:
- A catchy and appetizing recipe title.
- Clear list of ingredients.
- Concise, easy steps.
- Prep time and Cook time.
- A recommended matching Feather & Flock produce addon (e.g., "Premium Broiler Chicken (Whole Dressed)" or "Gold-Standard Free-Range Eggs (Dozen)") with a custom quantity and a highly persuasive conversion recommendation explaining why farm-fresh ingredients make this dish shine.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Uniquely appealing title for the recipe" },
            difficulty: { type: Type.STRING, description: "Easy, Medium, or Chef Level" },
            prepTime: { type: Type.STRING, description: "Active prep duration (e.g., 15 mins)" },
            cookTime: { type: Type.STRING, description: "Oven/stove duration (e.g., 45 mins)" },
            servings: { type: Type.STRING, description: "Portion count" },
            ingredients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Precise measurements and ingredient items",
            },
            instructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Numbered steps for pristine results",
            },
            proFarmTip: { type: Type.STRING, description: "A chef's secret tip for poultry or egg handle/cooking" },
            farmAddons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemName: { type: Type.STRING, description: "Match exactly: 'Premium Broiler (Whole Dressed)' or 'Gold-Standard Free-Range Eggs (Dozen)'" },
                  quantity: { type: Type.INTEGER, description: "Recommended purchase count" },
                  reason: { type: Type.STRING, description: "Persuasive sales-driving reason" },
                },
                required: ["itemName", "quantity", "reason"],
              },
            },
          },
          required: [
            "title",
            "difficulty",
            "prepTime",
            "cookTime",
            "servings",
            "ingredients",
            "instructions",
            "proFarmTip",
            "farmAddons",
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini recipe generative error:", error);
    res.status(500).json({
      error: error.message || "Failed to generate recipe from Feather & Flock AI Hub",
    });
  }
});

// 2. Local Delivery & Order Submissions API
app.post("/api/orders", (req, res) => {
  try {
    const { customerName, phone, address, postcode, items, totalAmount, deliverySlot, isSubscription } = req.body;

    if (!customerName || !phone || !address || !postcode || !items || !items.length) {
      return res.status(400).json({ error: "Missing required details to schedule delivery." });
    }

    // Determine delivery days based on postcode zone
    // Standard mock zone mapping
    const zone = postcode.trim().toUpperCase().slice(0, 2);
    let deliveryDay = "Wednesday";
    let zoneName = "Central Delivery Zone";

    if (["E1", "E2", "E3", "N1", "N2", "EC"].includes(zone)) {
      deliveryDay = "Tuesday & Thursday";
      zoneName = "Zone A (Metro North & East)";
    } else if (["W1", "W2", "WC", "SW"].includes(zone)) {
      deliveryDay = "Monday & Friday";
      zoneName = "Zone B (Metro West & South)";
    } else {
      deliveryDay = "Saturday Morning";
      zoneName = "Zone C (Outer Circle & Suburbs)";
    }

    const orderId = `FF-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    res.json({
      success: true,
      orderId,
      deliveryDay,
      zoneName,
      deliverySlot,
      message: `Thank you, ${customerName}! Your order has been successfully scheduled for our upcoming delivery run on ${deliveryDay}.`,
      estimatedTime: `${deliverySlot || "Morning Run (8 AM - 12 PM)"}`,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to complete delivery booking." });
  }
});

// Server boot with Vite loading
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Feather & Flock Server booting at http://localhost:${PORT}`);
  });
}

start();
