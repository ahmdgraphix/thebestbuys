import { catalogSeed } from "@/lib/catalog-seed";
import { siteProductImages } from "@/lib/site-product-images";

export const storeCategories = [
  {
    id: "all",
    label: "All products",
    shortLabel: "Everything",
    subtitle: "The full Best Buys collection",
    icon: "grid",
    themeClass: "t-all",
  },
  {
    id: "seafood",
    label: "Fresh seafood",
    shortLabel: "Seafood",
    subtitle: "A seasonal Chennai catch",
    icon: "fish",
    themeClass: "t-seafood",
  },
  {
    id: "pickles",
    label: "Joiz pickles",
    shortLabel: "Pickles",
    subtitle: "Coastal flavour, jarred",
    icon: "jar",
    themeClass: "t-pickles",
  },
  {
    id: "spices",
    label: "Joiz masalas",
    shortLabel: "Masalas",
    subtitle: "Everyday kitchen blends",
    icon: "spice",
    themeClass: "t-spices",
  },
  {
    id: "oils",
    label: "Graina oils",
    shortLabel: "Oils",
    subtitle: "Cold-pressed cooking essentials",
    icon: "oil",
    themeClass: "t-oils",
  },
  {
    id: "drinks",
    label: "Joiz drinks",
    shortLabel: "Drinks",
    subtitle: "Fruit and milk favourites",
    icon: "drink",
    themeClass: "t-drinks",
  },
  {
    id: "appliances",
    label: "Petros appliances",
    shortLabel: "Appliances",
    subtitle: "Useful kitchen technology",
    icon: "appliance",
    themeClass: "t-appliances",
  },
] as const;

export type StoreCategory = (typeof storeCategories)[number]["id"];
export type ProductSeed = (typeof catalogSeed.products)[number];
export type ProductImageKey = ProductSeed["imageKey"];
export type StockStatus = "available" | "arriving" | "on-request";

const fallbackImages: Record<ProductImageKey, string> = {
  kingFish: "https://thebestbuys.org/wp-content/uploads/2025/06/KING-FISH-2-1-scaled.jpg",
  pomfret: "https://thebestbuys.org/wp-content/uploads/2025/06/WHITE-POMFRET-3-scaled.jpg",
  prawns: "https://thebestbuys.org/wp-content/uploads/2025/08/VENAMI-PRAWNS-1-scaled-1-1.jpg",
  crab: "https://thebestbuys.org/wp-content/uploads/2025/06/SE-ACRAB-1-scaled.jpg",
  squid: "https://thebestbuys.org/wp-content/uploads/2025/06/NEEDLE-SQUID-1-1-1-scaled.jpg",
  pickle:
    "https://petrosglobalexim.com/wp-content/themes/petros-bootstrap/assets/images/corrections/row-23.jpg",
  spices:
    "https://petrosglobalexim.com/wp-content/themes/petros-bootstrap/assets/images/corrections/row-31.jpg",
  coconutOil:
    "https://petrosglobalexim.com/wp-content/themes/petros-bootstrap/assets/images/corrections/row-59.jpg",
  mangoJuice:
    "https://petrosglobalexim.com/wp-content/themes/petros-bootstrap/assets/images/corrections/row-81.jpg",
  inductionStove:
    "https://thebestbuys.org/wp-content/uploads/2026/11/petros-induction-stove-pa02.webp",
  airPurifier: "https://petrosglobalexim.com/wp-content/uploads/products/air_purifier.jpg",
};

// Authentic product imagery imported cleanly from @/lib/site-product-images

const localAliases: [string, string][] = [
  ["seer", "Vanjaram (Tamil) · Neymeen (Malayalam) · Surmai (Hindi, Marathi)"],
  ["pomfret", "Vavval (Tamil) · Avoli (Malayalam) · Paplet (Hindi, Marathi)"],
  ["anchovy", "Nethili (Tamil) · Netholi (Malayalam)"],
  ["mackerel", "Ayila / Kanangeluthi (Tamil) · Bangda (Hindi, Marathi)"],
  ["prawn", "Eral (Tamil) · Chemmeen (Malayalam) · Jhinga (Hindi)"],
  ["squid", "Kanava (Tamil) · Koonthal (Malayalam)"],
  ["crab", "Nandu (Tamil) · Njandu (Malayalam) · Kekda (Hindi)"],
  ["snapper", "Sankara (Tamil) · Chempalli (Malayalam)"],
  ["barracuda", "Sheela (Tamil) · Cheela (Malayalam)"],
  ["lobster", "Singi Eral (Tamil) · Konchu (Malayalam)"],
];

function resolveLocalAlias(name: string, category: string): string {
  if (category !== "seafood") return "";
  const lower = name.toLowerCase();
  const match = localAliases.find(([key]) => lower.includes(key));
  return match ? match[1] : "";
}

// Mark select specialty items as arriving soon or arranged on request for discovery rows
const ARRIVING_IDS = new Set([12, 16, 22, 32]);
const ON_REQUEST_IDS = new Set([27, 29, 56]);

function resolveStockStatus(id: number): StockStatus {
  if (ARRIVING_IDS.has(id)) return "arriving";
  if (ON_REQUEST_IDS.has(id)) return "on-request";
  return "available";
}

export type Product = ProductSeed & {
  image: string;
  fallbackImage: string;
  gallery: string[];
  localAlias: string;
  stockStatus: StockStatus;
  arrivesDay?: string;
  readyInDays?: string;
};

const CATEGORY_ORDER: Record<string, number> = {
  seafood: 1,
  pickles: 2,
  spices: 3,
  oils: 4,
  drinks: 5,
  appliances: 6,
};

const SUBCAT_ORDER: Record<string, number> = {
  Fishes: 1,
  "Prawns, Crabs & Lobster": 2,
  "Seafood Combos": 3,
  "Joiz Seafood Pickles": 4,
  "Blended Masalas": 5,
  "Pure Spice Powders": 6,
  "Graina Oils": 7,
  "Fruit Juices": 8,
  "Milk Drinks": 9,
  "Induction Stoves": 10,
  "Air Purifiers": 11,
};

export const products: Product[] = catalogSeed.products
  .map((product) => {
    const fallback = fallbackImages[product.imageKey];
    const siteUrls = siteProductImages[product.id];
    const primary = siteUrls && siteUrls[0] ? siteUrls[0] : fallback;
    const gallery = siteUrls && siteUrls.length > 0 ? siteUrls : [fallback];
    const stockStatus = resolveStockStatus(product.id);

    return {
      ...product,
      image: primary,
      fallbackImage: fallback,
      gallery,
      localAlias: resolveLocalAlias(product.name, product.category),
      stockStatus,
      ...(stockStatus === "arriving" ? { arrivesDay: "Tomorrow, 6:30 AM" } : {}),
      ...(stockStatus === "on-request" ? { readyInDays: "Ready in 24 hrs" } : {}),
    };
  })
  .sort((a, b) => {
    const catDiff = (CATEGORY_ORDER[a.category] ?? 99) - (CATEGORY_ORDER[b.category] ?? 99);
    if (catDiff !== 0) return catDiff;
    const subDiff = (SUBCAT_ORDER[a.subCat] ?? 99) - (SUBCAT_ORDER[b.subCat] ?? 99);
    if (subDiff !== 0) return subDiff;
    return a.id - b.id;
  });

export type RecipeSeed = (typeof catalogSeed.recipes)[number];
export type Recipe = RecipeSeed & { image: string; fallbackImage: string };

export const recipes: Recipe[] = catalogSeed.recipes.map((recipe) => {
  const firstProduct = products.find((p) => p.id === recipe.bundleIds[0]);
  const fallback = fallbackImages[recipe.imageKey];
  return {
    ...recipe,
    image: firstProduct?.image ?? fallback,
    fallbackImage: fallback,
  };
});

export const brandLogo = "/images/best-buys-logo.png";
export const boyMascot = "/images/boy-mascot.png";
export const girlMascot = "/images/girl-mascot.png";
export const petrosRoboMascot = "/images/petros-robo-mascot.png";

export type StoreOffer = {
  id: string;
  category: StoreCategory;
  big: string;
  title: string;
  desc: string;
  code: string;
  discountFlat: number;
  minOrder: number;
};

export const storeOffers: StoreOffer[] = [
  {
    id: "free-delivery",
    category: "all",
    big: "FREE DELIVERY",
    title: "On orders above ₹999",
    desc: "Chilled Chennai doorstep delivery across all categories",
    code: "",
    discountFlat: 49,
    minOrder: 999,
  },
  {
    id: "first-catch",
    category: "seafood",
    big: "₹150 OFF",
    title: "First seafood order",
    desc: "Fresh Kasimedu catch, cleaned & cut to order",
    code: "KADAL150",
    discountFlat: 150,
    minOrder: 799,
  },
  {
    id: "pickle-duo",
    category: "pickles",
    big: "₹75 OFF",
    title: "Joiz pickle & spice combo",
    desc: "Pair any Joiz pickle jar with masala packs",
    code: "JOIZ75",
    discountFlat: 75,
    minOrder: 450,
  },
  {
    id: "oil-refill",
    category: "oils",
    big: "₹100 OFF",
    title: "Graina cold-pressed oils",
    desc: "Save on 1L & 5L cooking oil packs",
    code: "GRAINA100",
    discountFlat: 100,
    minOrder: 600,
  },
  {
    id: "petros-kitchen",
    category: "appliances",
    big: "₹250 OFF",
    title: "Petros kitchen upgrade",
    desc: "Instant savings on induction stoves & air purifiers",
    code: "PETROS250",
    discountFlat: 250,
    minOrder: 2000,
  },
];

export const deliveryLocations = [
  "Adyar, Chennai",
  "Anna Nagar, Chennai",
  "T. Nagar, Chennai",
  "Velachery, Chennai",
  "Mylapore, Chennai",
  "Besant Nagar, Chennai",
  "OMR / Sholinganallur",
  "ECR / Neelankarai",
] as const;

export const deliverySlots = [
  "Today, 6:00 – 8:00 PM",
  "Tomorrow, 7:00 – 9:00 AM",
  "Tomorrow, 6:00 – 8:00 PM",
] as const;

export const paymentMethods = [
  { id: "upi", label: "UPI", sub: "Pay with GPay, PhonePe, or any UPI app" },
  { id: "card", label: "Card", sub: "Credit or debit card" },
  { id: "netbanking", label: "Net banking", sub: "All major Indian banks" },
  { id: "cod", label: "Cash on delivery", sub: "Pay when your catch arrives" },
] as const;

export const storeLanguages = ["English", "தமிழ்", "తెలుగు", "മലയാളം", "हिन्दी"] as const;

export type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";
export type QuickFilter = "all" | "boneless" | "under-500" | "combos" | "wishlist";
export type SourceFilter = "all" | "thebestbuys.org" | "petrosglobalexim.com";

export const getProductBySlug = (slug: string) => products.find((product) => product.slug === slug);
export const getProductById = (id: number) => products.find((product) => product.id === id);
export const getRecipeById = (id: string) => recipes.find((recipe) => recipe.id === id);

export function getProductsInCategory(category: StoreCategory, sourceProducts: Product[] = products) {
  return category === "all"
    ? sourceProducts
    : sourceProducts.filter((product) => product.category === category);
}

export function getSubCategoriesForCategory(
  category: StoreCategory,
  sourceProducts: Product[] = products,
): string[] {
  const list = getProductsInCategory(category, sourceProducts);
  const seen = new Set<string>();
  for (const item of list) {
    seen.add(item.subCat);
  }
  return Array.from(seen);
}

export function isBonelessOrShellFree(product: Product): boolean {
  const boneLower = product.bone.toLowerCase();
  const badgeLower = product.badge.toLowerCase();
  return (
    boneLower.includes("boneless") ||
    boneLower.includes("shell-free") ||
    boneLower.includes("cartilage") ||
    badgeLower.includes("boneless") ||
    badgeLower.includes("zero pin")
  );
}

export function filterAndSortProducts(options: {
  category: StoreCategory;
  subCategory?: string;
  query?: string;
  quickFilter?: QuickFilter;
  sourceFilter?: SourceFilter;
  sortBy?: SortOption;
  wishlistIds?: number[];
  includeAllStock?: boolean;
  sourceProducts?: Product[];
}): Product[] {
  const {
    category,
    subCategory = "all",
    query = "",
    quickFilter = "all",
    sourceFilter = "all",
    sortBy = "featured",
    wishlistIds = [],
    includeAllStock = true,
    sourceProducts = products,
  } = options;
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = getProductsInCategory(category, sourceProducts).filter((product) => {
    if (!includeAllStock && product.stockStatus !== "available") {
      return false;
    }
    if (sourceFilter !== "all" && product.source !== sourceFilter) {
      return false;
    }
    if (subCategory !== "all" && product.subCat !== subCategory) {
      return false;
    }
    if (quickFilter === "boneless" && !isBonelessOrShellFree(product)) {
      return false;
    }
    if (quickFilter === "under-500" && product.basePrice >= 500) {
      return false;
    }
    if (quickFilter === "combos" && !product.subCat.toLowerCase().includes("combo")) {
      return false;
    }
    if (quickFilter === "wishlist" && !wishlistIds.includes(product.id)) {
      return false;
    }

    if (!normalizedQuery) return true;

    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.tamil.toLowerCase().includes(normalizedQuery) ||
      product.localAlias.toLowerCase().includes(normalizedQuery) ||
      product.subCat.toLowerCase().includes(normalizedQuery) ||
      product.badge.toLowerCase().includes(normalizedQuery) ||
      product.dish.toLowerCase().includes(normalizedQuery) ||
      product.cuts.some((cut) => cut.toLowerCase().includes(normalizedQuery))
    );
  });

  if (sortBy === "price-asc") {
    return [...filtered].sort((a, b) => a.basePrice - b.basePrice);
  }
  if (sortBy === "price-desc") {
    return [...filtered].sort((a, b) => b.basePrice - a.basePrice);
  }
  if (sortBy === "name-asc") {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }
  return filtered;
}

export function getRecipeBundleProducts(recipe: Recipe): Product[] {
  return recipe.bundleIds.flatMap((id) => {
    const product = getProductById(id);
    return product ? [product] : [];
  });
}

export function getRecipeBundleTotal(recipe: Recipe): number {
  return getRecipeBundleProducts(recipe).reduce((sum, product) => sum + product.basePrice, 0);
}

export function getRelatedRecipesForProduct(productId: number): Recipe[] {
  return recipes.filter((recipe) => (recipe.bundleIds as readonly number[]).includes(productId));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((candidate) => candidate.id !== product.id && candidate.category === product.category)
    .slice(0, limit);
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
