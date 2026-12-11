import type { StoreCategory } from "@/lib/storefront-data";

export type FestivalEventId =
  | "default"
  | "christmas"
  | "pongal"
  | "independence"
  | "ramadhan"
  | "bakrid"
  | "blackfriday"
  | "diwali"
  | "newyear";

export type FestivalParticleKind =
  | "none"
  | "snow"
  | "harvest"
  | "tricolor"
  | "crescent"
  | "flash"
  | "sparkles";

export type FestivalSurfaceMode = "light" | "dark-editorial";

export type FestivalEventTheme = {
  id: FestivalEventId;
  name: string;
  tagline: string;
  styleTag: string;
  surfaceMode: FestivalSurfaceMode;
  bannerText: string;
  heroBadge: string;
  spotlightTitle: string;
  spotlightSubtitle: string;
  curatedCategory: StoreCategory;
  curatedCtaLabel: string;
  campaignTag: string;
  mascotWish: string;
  promoCode: string;
  emoji: string;
  particle: FestivalParticleKind;
  previewGradient: string;
  stripColors: string[];
  meshColors: [string, string, string];
  cssVars: {
    "--ac": string;
    "--ac-ink": string;
    "--ac-deep": string;
    "--ac-soft": string;
    "--ac-bg": string;
    "--ac-line": string;
  };
};

export const FESTIVAL_EVENTS: FestivalEventTheme[] = [
  {
    id: "default",
    name: "Everyday Best Buys",
    tagline: "Signature coastal editorial palette synced to each product category",
    styleTag: "Editorial Coastal",
    surfaceMode: "light",
    bannerText: "Free Chennai delivery over ₹999",
    heroBadge: "Chennai Coastal Catch & Kitchen Mart",
    spotlightTitle: "Kasimedu Morning Catch • Grade A+",
    spotlightSubtitle: "Cleaned, cut to order & chilled at 0–2°C straight to your kitchen.",
    curatedCategory: "seafood",
    curatedCtaLabel: "Explore Fresh Catch",
    campaignTag: "Daily Catch Live",
    mascotWish: "Fresh daily catch & pantry picks!",
    promoCode: "",
    emoji: "🌊",
    particle: "none",
    previewGradient: "from-[#CF450D] via-[#E55B22] to-[#FF7043]",
    stripColors: ["#CF450D", "#D99400", "#2F7D4F", "#1D4ED8"],
    meshColors: ["#CF450D", "#FF8A50", "#136F78"],
    cssVars: {
      "--ac": "#cf450d",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#8f2c05",
      "--ac-soft": "#ffeadb",
      "--ac-bg": "#fff9f5",
      "--ac-line": "#f3cdb8",
    },
  },
  {
    id: "christmas",
    name: "Christmas Feast",
    tagline: "Frosted pine & cranberry glassmorphism with fairy string-lights & snow",
    styleTag: "Winter Glassmorphism",
    surfaceMode: "light",
    bannerText: "Merry Christmas! Free chilled delivery + Holiday Feast Specials",
    heroBadge: "Christmas Holiday Feast Mode",
    spotlightTitle: "Holiday Roast & Tiger Prawn Platters",
    spotlightSubtitle: "Zero-chemical Jumbo Prawns, Pomfret grills & Petros induction hampers.",
    curatedCategory: "seafood",
    curatedCtaLabel: "Shop Holiday Platters",
    campaignTag: "Dec 20 – Dec 26 Edition",
    mascotWish: "Merry Christmas! Roasts, prawns & spice gift boxes ready!",
    promoCode: "XMAS200",
    emoji: "🎄",
    particle: "snow",
    previewGradient: "from-[#991B1B] via-[#B91C1C] to-[#15803D]",
    stripColors: ["#B91C1C", "#15803D", "#F59E0B", "#B91C1C"],
    meshColors: ["#DC2626", "#16A34A", "#FBBF24"],
    cssVars: {
      "--ac": "#b91c1c",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#14532d",
      "--ac-soft": "#fee2e2",
      "--ac-bg": "#fcfaf8",
      "--ac-line": "#fecaca",
    },
  },
  {
    id: "pongal",
    name: "Pongal Harvest",
    tagline: "Sacred Kolam geometry, golden sunrays & sugarcane heritage warmth",
    styleTag: "Heritage Sunbeam",
    surfaceMode: "light",
    bannerText: "Happy Pongal! Traditional Graina cold-pressed oils & festive catch",
    heroBadge: "Thai Pongal Harvest Special",
    spotlightTitle: "Cold-Pressed Graina & Harvest Feast",
    spotlightSubtitle: "Wood-pressed gingelly oil, pure spice powders & family Sunday seafood.",
    curatedCategory: "oils",
    curatedCtaLabel: "Shop Harvest Oils",
    campaignTag: "Thai Pongal Week",
    mascotWish: "Pongalo Pongal! Cook authentic harvest feasts with Graina & Joiz!",
    promoCode: "PONGAL150",
    emoji: "🌾",
    particle: "harvest",
    previewGradient: "from-[#B45309] via-[#D97706] to-[#2F7D4F]",
    stripColors: ["#D97706", "#EAB308", "#2F7D4F", "#B45309"],
    meshColors: ["#F59E0B", "#16A34A", "#FDE047"],
    cssVars: {
      "--ac": "#c26d05",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#78350f",
      "--ac-soft": "#fef3c7",
      "--ac-bg": "#fffdf5",
      "--ac-line": "#fde68a",
    },
  },
  {
    id: "independence",
    name: "Independence Day",
    tagline: "Fluid tricolor silk waves, spinning Ashoka Chakra filigree & bold Swiss type",
    styleTag: "Tricolor Swiss Grid",
    surfaceMode: "light",
    bannerText: "Happy Independence Day! Special Freedom Deals across all 95 items",
    heroBadge: "15 Aug Freedom Celebration",
    spotlightTitle: "Freedom Feast & Proudly Indian Kitchen",
    spotlightSubtitle: "Celebrating coastal fishermen & Petros Indian kitchen innovation.",
    curatedCategory: "all",
    curatedCtaLabel: "Explore All 95 Deals",
    campaignTag: "Aug 15 Edition",
    mascotWish: "Jai Hind! Celebrate with tricolor coastal family combos!",
    promoCode: "FREEDOM15",
    emoji: "🇮🇳",
    particle: "tricolor",
    previewGradient: "from-[#EA580C] via-[#1D4ED8] to-[#15803D]",
    stripColors: ["#FF9933", "#FFFFFF", "#138808", "#000080"],
    meshColors: ["#FF9933", "#138808", "#1D4ED8"],
    cssVars: {
      "--ac": "#e65100",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#138808",
      "--ac-soft": "#fff1e6",
      "--ac-bg": "#fffcf9",
      "--ac-line": "#fed7aa",
    },
  },
  {
    id: "ramadhan",
    name: "Ramadhan Kareem",
    tagline: "Swaying brass Fanoos lanterns, emerald velvet arch & crescent gold filigree",
    styleTag: "Royal Lantern Luxury",
    surfaceMode: "light",
    bannerText: "Ramadhan Kareem! Fresh Biriyani prawns, rose drinks & Iftar boxes",
    heroBadge: "Ramadhan Kareem • Iftar Specials",
    spotlightTitle: "Suhoor & Iftar Coastal Table",
    spotlightSubtitle: "Biriyani Tiger Prawns, Joiz chilled milk drinks & cold-pressed oils.",
    curatedCategory: "drinks",
    curatedCtaLabel: "Explore Iftar Drinks",
    campaignTag: "Blessed Month Curation",
    mascotWish: "Ramadhan Mubarak! Ready with Seer Biriyani & Joiz rose drinks!",
    promoCode: "IFTAR150",
    emoji: "🌙",
    particle: "crescent",
    previewGradient: "from-[#064E3B] via-[#047857] to-[#D97706]",
    stripColors: ["#047857", "#D97706", "#065F46", "#F59E0B"],
    meshColors: ["#059669", "#D97706", "#047857"],
    cssVars: {
      "--ac": "#047857",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#064e3b",
      "--ac-soft": "#d1fae5",
      "--ac-bg": "#f5fbf8",
      "--ac-line": "#a7f3d0",
    },
  },
  {
    id: "bakrid",
    name: "Eid al-Adha (Bakrid)",
    tagline: "Islamic geometric arch framing, burnished copper gold & teal hospitality",
    styleTag: "Arabesque Gold",
    surfaceMode: "light",
    bannerText: "Eid Mubarak! Bakrid Biriyani Masalas, Petros stoves & feast combos",
    heroBadge: "Eid al-Adha / Bakrid Feast Mode",
    spotlightTitle: "Royal Biriyani & Feast Prep Collection",
    spotlightSubtitle: "Pure Joiz Garam Masala, Chillies & 2200W Petros stoves for family gatherings.",
    curatedCategory: "spices",
    curatedCtaLabel: "Shop Feast Masalas",
    campaignTag: "Eid Mubarak Celebration",
    mascotWish: "Eid Mubarak! Explore Joiz Mutton, Meat & Biriyani Masalas!",
    promoCode: "EIDFEAST",
    emoji: "🕌",
    particle: "crescent",
    previewGradient: "from-[#065F46] via-[#0F766E] to-[#B45309]",
    stripColors: ["#065F46", "#B45309", "#0F766E", "#F59E0B"],
    meshColors: ["#0F766E", "#D97706", "#115E59"],
    cssVars: {
      "--ac": "#0f766e",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#134e4a",
      "--ac-soft": "#ccfbf1",
      "--ac-bg": "#f4faf9",
      "--ac-line": "#99f6e4",
    },
  },
  {
    id: "blackfriday",
    name: "Black Friday Flash",
    tagline: "Framer-style obsidian dark editorial canvas, neon ticker & crimson drop badges",
    styleTag: "Obsidian Dark Bento",
    surfaceMode: "dark-editorial",
    bannerText: "BLACK FRIDAY MEGA SALE! Lowest prices of the year on Petros & Seafood",
    heroBadge: "BLACK FRIDAY • MEGA FLASH DROP",
    spotlightTitle: "Up to 40% Off Petros Tech & Jumbo Catch",
    spotlightSubtitle: "Limited midnight drops • Instant checkout price locks while harbor stocks last.",
    curatedCategory: "appliances",
    curatedCtaLabel: "Grab Flash Deals",
    campaignTag: "LIVE DROP • 48H ONLY",
    mascotWish: "Flash Drop Live! Grab Induction Stoves & Jumbo Prawns now!",
    promoCode: "BFMEGA50",
    emoji: "⚡",
    particle: "flash",
    previewGradient: "from-[#09090B] via-[#18181B] to-[#E11D48]",
    stripColors: ["#09090B", "#E11D48", "#FACC15", "#09090B"],
    meshColors: ["#E11D48", "#F59E0B", "#4F46E5"],
    cssVars: {
      "--ac": "#e11d48",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#18181b",
      "--ac-soft": "#ffe4e6",
      "--ac-bg": "#f8fafc",
      "--ac-line": "#fecdd3",
    },
  },
  {
    id: "diwali",
    name: "Diwali Lights",
    tagline: "Animated glowing clay Diyas, marigold toran bunting & amethyst mandala shimmer",
    styleTag: "Luminous Mandala",
    surfaceMode: "light",
    bannerText: "Happy Deepavali! Festive snacks, Petros kitchen gifts & spice boxes",
    heroBadge: "Diwali Festival of Lights",
    spotlightTitle: "Deepavali Gifting & Festive Hamper Studio",
    spotlightSubtitle: "Gift Petros Air Purifiers, Graina Cold-Pressed Oils & gourmet coastal jars.",
    curatedCategory: "pickles",
    curatedCtaLabel: "Explore Festive Gifts",
    campaignTag: "Festival of Lights",
    mascotWish: "Happy Diwali! Gift Petros kitchen tech & coastal hampers!",
    promoCode: "DIWALI200",
    emoji: "🪔",
    particle: "sparkles",
    previewGradient: "from-[#7E22CE] via-[#BE185D] to-[#F59E0B]",
    stripColors: ["#9333EA", "#F59E0B", "#BE185D", "#FACC15"],
    meshColors: ["#9333EA", "#F59E0B", "#DB2777"],
    cssVars: {
      "--ac": "#9333ea",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#581c87",
      "--ac-soft": "#f3e8ff",
      "--ac-bg": "#fdfaff",
      "--ac-line": "#e9d5ff",
    },
  },
  {
    id: "newyear",
    name: "New Year Bash",
    tagline: "Champagne gold aurora, geometric confetti ribbons & party platter showcase",
    styleTag: "Champagne Aurora",
    surfaceMode: "dark-editorial",
    bannerText: "Happy New Year! Party prawn platters & chilled drinks ready",
    heroBadge: "New Year Celebration Drops",
    spotlightTitle: "Midnight Party Platters & Mixers",
    spotlightSubtitle: "Ring in 2027 with Jumbo Tiger Prawns, Crab Pepper Fry & Joiz coolers.",
    curatedCategory: "seafood",
    curatedCtaLabel: "Shop Party Platters",
    campaignTag: "NYE 2027 Countdown",
    mascotWish: "Happy New Year! Ring it in with Tiger Prawns & Mocktails!",
    promoCode: "NEWYEAR26",
    emoji: "🎉",
    particle: "sparkles",
    previewGradient: "from-[#1E1B4B] via-[#4338CA] to-[#CA8A04]",
    stripColors: ["#312E81", "#4F46E5", "#EAB308", "#F59E0B"],
    meshColors: ["#6366F1", "#EAB308", "#EC4899"],
    cssVars: {
      "--ac": "#4338ca",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#312e81",
      "--ac-soft": "#e0e7ff",
      "--ac-bg": "#f7f8ff",
      "--ac-line": "#c7d2fe",
    },
  },
];

export function getFestivalTheme(id: FestivalEventId): FestivalEventTheme {
  return FESTIVAL_EVENTS.find((ev) => ev.id === id) ?? FESTIVAL_EVENTS[0]!;
}
