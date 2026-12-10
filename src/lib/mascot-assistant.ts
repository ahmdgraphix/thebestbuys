import {
  formatINR,
  getProductById,
  getRecipeBundleProducts,
  getRecipeBundleTotal,
  isBonelessOrShellFree,
  products,
  recipes,
  type Product,
  type Recipe,
} from "@/lib/storefront-data";

export const MASCOT_CHAT_STORAGE_KEY = "bestbuys:mascot-chat:v1";

export type MascotSpeaker = "kadal" | "joiz";

export type MascotChatMessage = {
  id: string;
  role: "user" | "assistant";
  speaker?: MascotSpeaker;
  text: string;
  productIds?: number[];
  recipeIds?: string[];
  createdAt: string;
};

export const MASCOT_PROFILES: Record<MascotSpeaker, { name: string; title: string }> = {
  kadal: {
    name: "Kadal",
    title: "Fresh Catch & Kitchen Tech Guide",
  },
  joiz: {
    name: "Joiz",
    title: "Chennai Recipe & Pantry Chef",
  },
};

export const MASCOT_QUICK_PROMPTS = [
  "15-min prawn dinner recipe",
  "How do I cook Madras Vanjiram Tawa Fry?",
  "Boneless seafood for kids",
  "Complete biryani bundle",
  "Seafood under ₹500",
  "Best Joiz pickles & drinks",
] as const;

export function createInitialMascotMessages(): MascotChatMessage[] {
  return [
    {
      id: "welcome-1",
      role: "assistant",
      speaker: "joiz",
      text: "Vanakkam! I'm **Joiz**, and alongside **Kadal**, we're your Best Buys kitchen & catch guides. Ask us for a Chennai seafood recipe, cut advice, boneless picks for kids, or a one-tap ingredient bundle!",
      recipeIds: ["r1", "r3"],
      productIds: [1, 20, 30],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function parseStoredMascotChat(raw: string): MascotChatMessage[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createInitialMascotMessages();
    }
    const valid = parsed.filter((item): item is MascotChatMessage => {
      if (item === null || typeof item !== "object") return false;
      const msg = item as Record<string, unknown>;
      return (
        typeof msg["id"] === "string" &&
        (msg["role"] === "user" || msg["role"] === "assistant") &&
        typeof msg["text"] === "string" &&
        typeof msg["createdAt"] === "string"
      );
    });
    return valid.length > 0 ? valid : createInitialMascotMessages();
  } catch {
    return createInitialMascotMessages();
  }
}

function scoreRecipeMatch(recipe: Recipe, query: string): number {
  let score = 0;
  const haystacks = [
    recipe.title,
    recipe.tamil,
    recipe.format,
    recipe.mealTime,
    recipe.ingredients,
    recipe.bundleLabel,
    ...recipe.tags,
  ].map((s) => s.toLowerCase());

  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9\u0b80-\u0bff]+/)
    .filter((t) => t.length >= 2);

  for (const token of tokens) {
    for (const hay of haystacks) {
      if (hay.includes(token)) {
        score += 2;
      }
    }
  }
  if (query.toLowerCase().includes(recipe.title.toLowerCase())) {
    score += 10;
  }
  return score;
}

function scoreProductMatch(product: Product, query: string): number {
  let score = 0;
  const haystacks = [
    product.name,
    product.tamil,
    product.subCat,
    product.category,
    product.badge,
    product.dish,
    product.bone,
    ...product.cuts,
  ].map((s) => s.toLowerCase());

  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9\u0b80-\u0bff]+/)
    .filter((t) => t.length >= 2);

  for (const token of tokens) {
    for (const hay of haystacks) {
      if (hay.includes(token)) {
        score += 2;
      }
    }
  }
  return score;
}

function formatRecipeGuide(recipe: Recipe): string {
  const bundleProducts = getRecipeBundleProducts(recipe);
  const total = getRecipeBundleTotal(recipe);
  const itemsList = bundleProducts
    .map((p) => `- **${p.name}** (${p.unit}) — ${formatINR(p.basePrice)}`)
    .join("\n");

  return [
    `**${recipe.title}** (*${recipe.tamil}*)`,
    `Ready in **${recipe.time}** • ${recipe.protein} • ${recipe.omega3} • ${recipe.kcal}`,
    "",
    `**Key ingredients:** ${recipe.ingredients}`,
    "",
    `**Quick cooking method:**`,
    recipe.format === "Tawa Fry"
      ? "1. Pat the catch dry and rub with Joiz masalas, turmeric, and crushed garlic for 15 mins.\n2. Heat Graina oil on medium-high (or Petros Induction Sear mode) and shallow-fry 3–4 mins per side with curry leaves."
      : recipe.format === "Kuzhambu"
        ? "1. Temper shallots, garlic, and curry leaves in Graina Gingelly Oil.\n2. Simmer tamarind extract with Joiz masalas until oil separates, then gently poach the cleaned catch for 8–10 mins."
        : recipe.format === "Biryani"
          ? "1. Sauté shallots, whole spices, and Joiz Biriyani Masala in Graina Coconut Oil.\n2. Layer parboiled Seeraga Samba rice with the marinated prawns and dum-cook for 12–15 mins."
          : "1. Whisk curd, lemon, and Joiz Tandoori Masala into a thick marinade.\n2. Coat the pomfret and squid rings for 20 mins and grill on high heat until charred at the edges.",
    "",
    `**One-tap bundle (${formatINR(total)}):**`,
    itemsList,
  ].join("\n");
}

export function generateMascotReply(userQuery: string): Omit<MascotChatMessage, "id" | "createdAt"> {
  const q = userQuery.trim().toLowerCase();

  // 1. Check for specific recipe intent or dish match
  const scoredRecipes = recipes
    .map((recipe) => ({ recipe, score: scoreRecipeMatch(recipe, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const isRecipeIntent =
    q.includes("recipe") ||
    q.includes("cook") ||
    q.includes("how to") ||
    q.includes("make") ||
    q.includes("dinner") ||
    q.includes("lunch") ||
    q.includes("biryani") ||
    q.includes("kulambu") ||
    q.includes("kuzhambu") ||
    q.includes("tawa") ||
    q.includes("thokku") ||
    q.includes("grill");

  if (scoredRecipes.length > 0 && (isRecipeIntent || scoredRecipes[0]!.score >= 6)) {
    const topRecipe = scoredRecipes[0]!.recipe;
    return {
      role: "assistant",
      speaker: "joiz",
      text: formatRecipeGuide(topRecipe),
      recipeIds: [topRecipe.id],
      productIds: [...topRecipe.bundleIds],
    };
  }

  // 2. Boneless / kids-friendly intent
  if (q.includes("boneless") || q.includes("kid") || q.includes("shell-free") || q.includes("no bone")) {
    const bonelessPicks = products.filter((p) => p.category === "seafood" && isBonelessOrShellFree(p)).slice(0, 4);
    return {
      role: "assistant",
      speaker: "kadal",
      text: "For stress-free family meals and kids, here are our **100% boneless, shell-free, or zero-pin-bone** coastal picks—ready to cook straight from the pack:",
      productIds: bonelessPicks.map((p) => p.id),
      recipeIds: ["r3"],
    };
  }

  // 3. Budget / under 500 intent
  if (q.includes("under 500") || q.includes("under ₹500") || q.includes("budget") || q.includes("cheap") || q.includes("affordable")) {
    const budgetPicks = products
      .filter((p) => p.category === "seafood" && p.basePrice < 500)
      .sort((a, b) => a.basePrice - b.basePrice)
      .slice(0, 4);
    return {
      role: "assistant",
      speaker: "kadal",
      text: "Great value from today's Kasimedu harbour catch! All of these fresh seafood packs are **under ₹500**:",
      productIds: budgetPicks.map((p) => p.id),
    };
  }

  // 4. High omega-3 / protein / healthy intent
  if (q.includes("omega") || q.includes("protein") || q.includes("healthy") || q.includes("diet") || q.includes("gym")) {
    const healthyPicks = [7, 1, 20, 14].flatMap((id) => {
      const p = getProductById(id);
      return p ? [p] : [];
    });
    return {
      role: "assistant",
      speaker: "kadal",
      text: "Looking for clean coastal nutrition? **Indian Mackerel (2.6g Omega-3)** and **White Prawns (24g Protein)** are our top nutrition powerhouses:",
      productIds: healthyPicks.map((p) => p.id),
      recipeIds: ["r1"],
    };
  }

  // 5. Appliances / induction / air purifier
  if (q.includes("appliance") || q.includes("stove") || q.includes("induction") || q.includes("purifier") || q.includes("petros")) {
    const appliancePicks = products.filter((p) => p.category === "appliances").slice(0, 4);
    return {
      role: "assistant",
      speaker: "kadal",
      text: "Our **Petros kitchen & home appliances** come with a 1-year warranty. The **PLM-CB05 (2200W)** has 8 smart Indian cooking presets, and the **M05T HEPA H13 Air Purifier** clears kitchen smoke and cooking odors fast:",
      productIds: appliancePicks.map((p) => p.id),
    };
  }

  // 6. Pickles, masalas, oils, drinks
  if (q.includes("pickle") || q.includes("drink") || q.includes("juice") || q.includes("milk") || q.includes("oil") || q.includes("masala") || q.includes("spice")) {
    const pantryMatches = products
      .map((p) => ({ p, score: scoreProductMatch(p, q) }))
      .filter((entry) => entry.score > 0 && entry.p.category !== "seafood")
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.p);

    const picks =
      pantryMatches.length > 0
        ? pantryMatches
        : products.filter((p) => p.category === "pickles" || p.category === "drinks").slice(0, 4);

    return {
      role: "assistant",
      speaker: "joiz",
      text: "Here are our bestselling **Joiz pantry & Graina cold-pressed** picks that pair beautifully with coastal meals and curd rice:",
      productIds: picks.map((p) => p.id),
    };
  }

  // 7. General product search fallback
  const matchedProducts = products
    .map((p) => ({ p, score: scoreProductMatch(p, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.p);

  if (matchedProducts.length > 0) {
    const firstProduct = matchedProducts[0]!;
    const relatedRecipes = recipes
      .filter((r) => (r.bundleIds as readonly number[]).includes(firstProduct.id))
      .map((r) => r.id);

    return {
      role: "assistant",
      speaker: firstProduct.category === "seafood" || firstProduct.category === "appliances" ? "kadal" : "joiz",
      text: `I found **${matchedProducts.length}** great match${matchedProducts.length > 1 ? "es" : ""} in our Best Buys catalog. **${firstProduct.name}** (*${firstProduct.tamil}*) is especially popular for **${firstProduct.dish}**:`,
      productIds: matchedProducts.map((p) => p.id),
      ...(relatedRecipes.length > 0 ? { recipeIds: relatedRecipes } : {}),
    };
  }

  // 8. Friendly fallback with curated bestsellers
  return {
    role: "assistant",
    speaker: "joiz",
    text: "I can help you pick fresh Chennai seafood cuts, suggest 15–30 minute recipes, or build a spice & oil bundle! Try asking about **Vanjiram**, **boneless fish for kids**, **prawns under ₹500**, or **Sunday biryani**.",
    productIds: [1, 20, 30, 47],
    recipeIds: ["r1", "r3"],
  };
}
