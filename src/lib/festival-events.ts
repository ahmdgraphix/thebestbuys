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

export type FestivalEventTheme = {
  id: FestivalEventId;
  name: string;
  tagline: string;
  bannerText: string;
  heroBadge: string;
  mascotWish: string;
  promoCode: string;
  emoji: string;
  particle: FestivalParticleKind;
  previewGradient: string;
  stripColors: string[];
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
    tagline: "Standard dynamic category colors",
    bannerText: "Free Chennai delivery over ₹999",
    heroBadge: "Chennai Coastal Catch & Kitchen Mart",
    mascotWish: "Fresh daily catch & pantry picks!",
    promoCode: "",
    emoji: "🌊",
    particle: "none",
    previewGradient: "from-[#CF450D] to-[#FF7043]",
    stripColors: ["#CF450D", "#D99400", "#2F7D4F", "#1D4ED8"],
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
    tagline: "Festive pine green, crimson & gently falling snow",
    bannerText: "Merry Christmas! Free chilled delivery + Holiday Feast Specials",
    heroBadge: "Christmas Holiday Feast Mode",
    mascotWish: "Merry Christmas! Roasts, prawns & spice gift boxes ready!",
    promoCode: "XMAS200",
    emoji: "🎄",
    particle: "snow",
    previewGradient: "from-[#B91C1C] via-[#991B1B] to-[#15803D]",
    stripColors: ["#B91C1C", "#15803D", "#F59E0B", "#B91C1C"],
    cssVars: {
      "--ac": "#b91c1c",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#14532d",
      "--ac-soft": "#fee2e2",
      "--ac-bg": "#fdfaf7",
      "--ac-line": "#fecaca",
    },
  },
  {
    id: "pongal",
    name: "Pongal Harvest",
    tagline: "Warm turmeric gold, sugarcane greens & harvest shimmer",
    bannerText: "Happy Pongal! Traditional Graina cold-pressed oils & festive catch",
    heroBadge: "Thai Pongal Harvest Special",
    mascotWish: "Pongalo Pongal! Cook authentic harvest feasts with Graina & Joiz!",
    promoCode: "PONGAL150",
    emoji: "🌾",
    particle: "harvest",
    previewGradient: "from-[#D97706] via-[#B45309] to-[#2F7D4F]",
    stripColors: ["#D97706", "#EAB308", "#2F7D4F", "#B45309"],
    cssVars: {
      "--ac": "#c26d05",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#78350f",
      "--ac-soft": "#fef3c7",
      "--ac-bg": "#fffdf4",
      "--ac-line": "#fde68a",
    },
  },
  {
    id: "independence",
    name: "Independence Day",
    tagline: "Tricolor saffron, emerald & chakra navy highlights",
    bannerText: "Happy Independence Day! Special Freedom Deals across all 95 items",
    heroBadge: "15 Aug Freedom Celebration",
    mascotWish: "Jai Hind! Celebrate with tricolor coastal family combos!",
    promoCode: "FREEDOM15",
    emoji: "🇮🇳",
    particle: "tricolor",
    previewGradient: "from-[#FF9933] via-[#1D4ED8] to-[#138808]",
    stripColors: ["#FF9933", "#FFFFFF", "#138808", "#000080"],
    cssVars: {
      "--ac": "#e65100",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#138808",
      "--ac-soft": "#fff1e6",
      "--ac-bg": "#fffcf8",
      "--ac-line": "#fed7aa",
    },
  },
  {
    id: "ramadhan",
    name: "Ramadhan Kareem",
    tagline: "Royal emerald, moonlit gold glow & Iftar pantry curation",
    bannerText: "Ramadhan Kareem! Fresh Biriyani prawns, Rooh/Rose drinks & Iftar boxes",
    heroBadge: "Ramadhan Kareem • Iftar Specials",
    mascotWish: "Ramadhan Mubarak! Ready with Seer Biriyani & Joiz rose drinks!",
    promoCode: "IFTAR150",
    emoji: "🌙",
    particle: "crescent",
    previewGradient: "from-[#047857] via-[#065F46] to-[#D97706]",
    stripColors: ["#047857", "#D97706", "#065F46", "#F59E0B"],
    cssVars: {
      "--ac": "#047857",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#064e3b",
      "--ac-soft": "#d1fae5",
      "--ac-bg": "#f4fbf8",
      "--ac-line": "#a7f3d0",
    },
  },
  {
    id: "bakrid",
    name: "Eid al-Adha (Bakrid)",
    tagline: "Deep emerald, warm copper gold & family feast bundles",
    bannerText: "Eid Mubarak! Bakrid Biriyani Masalas, Petros stoves & feast combos",
    heroBadge: "Eid al-Adha / Bakrid Feast Mode",
    mascotWish: "Eid Mubarak! Explore Joiz Mutton, Meat & Biriyani Masalas!",
    promoCode: "EIDFEAST",
    emoji: "🕌",
    particle: "crescent",
    previewGradient: "from-[#065F46] via-[#0F766E] to-[#B45309]",
    stripColors: ["#065F46", "#B45309", "#0F766E", "#F59E0B"],
    cssVars: {
      "--ac": "#0f766e",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#134e4a",
      "--ac-soft": "#ccfbf1",
      "--ac-bg": "#f3faf9",
      "--ac-line": "#99f6e4",
    },
  },
  {
    id: "blackfriday",
    name: "Black Friday Flash",
    tagline: "Bold midnight charcoal, electric crimson & lightning drops",
    bannerText: "BLACK FRIDAY MEGA SALE! Lowest prices of the year on Petros & Seafood",
    heroBadge: "BLACK FRIDAY • MEGA FLASH DROP",
    mascotWish: "Flash Drop Live! Grab Induction Stoves & Jumbo Prawns now!",
    promoCode: "BFMEGA50",
    emoji: "⚡",
    particle: "flash",
    previewGradient: "from-[#0F172A] via-[#1E293B] to-[#E11D48]",
    stripColors: ["#0F172A", "#E11D48", "#FACC15", "#0F172A"],
    cssVars: {
      "--ac": "#e11d48",
      "--ac-ink": "#ffffff",
      "--ac-deep": "#0f172a",
      "--ac-soft": "#ffe4e6",
      "--ac-bg": "#fffafb",
      "--ac-line": "#fecdd3",
    },
  },
  {
    id: "diwali",
    name: "Diwali Lights",
    tagline: "Festive magenta/purple & golden diya sparkles",
    bannerText: "Happy Deepavali! Festive snacks, Petros kitchen gifts & spice boxes",
    heroBadge: "Diwali Festival of Lights",
    mascotWish: "Happy Diwali! Gift Petros kitchen tech & coastal hampers!",
    promoCode: "DIWALI200",
    emoji: "🪔",
    particle: "sparkles",
    previewGradient: "from-[#9333EA] via-[#BE185D] to-[#F59E0B]",
    stripColors: ["#9333EA", "#F59E0B", "#BE185D", "#FACC15"],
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
    tagline: "Midnight indigo, champagne gold & celebration confetti",
    bannerText: "Happy New Year! Party prawn platters & chilled drinks ready",
    heroBadge: "New Year Celebration Drops",
    mascotWish: "Happy New Year! Ring it in with Tiger Prawns & Mocktails!",
    promoCode: "NEWYEAR26",
    emoji: "🎉",
    particle: "sparkles",
    previewGradient: "from-[#312E81] via-[#4F46E5] to-[#EAB308]",
    stripColors: ["#312E81", "#4F46E5", "#EAB308", "#F59E0B"],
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
  return FESTIVAL_EVENTS.find((ev) => ev.id === id) ?? FESTIVAL_EVENTS[0];
}
