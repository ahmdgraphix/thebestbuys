import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  Camera,
  Check,
  ChefHat,
  Compass,
  Copy,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/lib/cart-context";
import { getFestivalTheme } from "@/lib/festival-events";
import {
  boyMascot,
  girlMascot,
  products,
  recipes,
  type StoreCategory,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { FestivalAmbientMesh, FestivalHeroVectorLayer } from "./FestivalArtwork";

type HeroSectionProps = {
  onSelectCategory: (category: StoreCategory) => void;
  onOpenMascot: (initialPrompt?: string) => void;
  onJumpToRecipes: () => void;
  onJumpToScanner: () => void;
  onStartTour: () => void;
};

const heroFish = products.find((p) => p.id === 1);
const heroPickle = products.find((p) => p.id === 30);
const heroOil = products.find((p) => p.id === 49);
const heroStove = products.find((p) => p.id === 52);

const HERO_SLIDES = [
  {
    id: "seafood",
    label: "FRESH TODAY • KASIMEDU HARBOUR",
    title: "Vanjaram & Tiger Prawns",
    sub: "Cleaned, cut to order & chilled to your Chennai doorstep.",
    image: heroFish?.image ?? "",
    fallback: heroFish?.fallbackImage ?? "",
    category: "seafood" as StoreCategory,
    gradient: "from-[#CF450D] to-[#9A2F05]",
  },
  {
    id: "pickles",
    label: "JOIZ COASTAL PANTRY",
    title: "Prawn & Maasi Pickles",
    sub: "Slow-cooked coastal flavour jarred with pure spices.",
    image: heroPickle?.image ?? "",
    fallback: heroPickle?.fallbackImage ?? "",
    category: "pickles" as StoreCategory,
    gradient: "from-[#CC3A2B] to-[#7F150D]",
  },
  {
    id: "oils",
    label: "GRAINA COLD-PRESSED",
    title: "Coconut & Gingelly Oils",
    sub: "Traditional wood-pressed oils for authentic kulambu & fry.",
    image: heroOil?.image ?? "",
    fallback: heroOil?.fallbackImage ?? "",
    category: "oils" as StoreCategory,
    gradient: "from-[#E59E00] to-[#9C6500]",
  },
  {
    id: "appliances",
    label: "PETROS KITCHEN TECH",
    title: "Smart Induction & HEPA Air",
    sub: "2200W rapid-boil stoves & kitchen odor purifiers.",
    image: heroStove?.image ?? "",
    fallback: heroStove?.fallbackImage ?? "",
    category: "appliances" as StoreCategory,
    gradient: "from-[#2F66EE] to-[#16348F]",
  },
] as const;

export function HeroSection({
  onSelectCategory,
  onOpenMascot,
  onJumpToRecipes,
  onJumpToScanner,
  onStartTour,
}: HeroSectionProps) {
  const { adminState, managedProducts } = useStorefront();
  const activeFestival = getFestivalTheme(adminState.settings.activeEvent);
  const isDarkHero = activeFestival.surfaceMode === "dark-editorial";

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((curr) => (curr + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0];

  const handleCopyPromo = async () => {
    if (!activeFestival.promoCode) return;
    try {
      await navigator.clipboard.writeText(activeFestival.promoCode);
      setCopiedCode(true);
      toast.success(`Copied promo code ${activeFestival.promoCode}`);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.info(`Use code ${activeFestival.promoCode} at checkout`);
    }
  };

  return (
    <section
      id="top"
      className={cn(
        "relative overflow-hidden border-b transition-colors duration-300",
        isDarkHero
          ? activeFestival.id === "blackfriday"
            ? "border-rose-500/30 bg-gradient-to-br from-[#09090B] via-[#18181B] to-[#270A16] text-white"
            : "border-indigo-400/25 bg-gradient-to-br from-[#13112C] via-[#1E1B4B] to-[#312E81] text-white"
          : "border-[var(--ac-line)] bg-gradient-to-b from-[var(--ac-soft)]/55 via-[var(--ac-bg)] to-[var(--ac-bg)] text-foreground",
      )}
    >
      {/* Multi-layered Figma/Framer Aura + Bespoke Vector Seasonal Overlay */}
      <FestivalAmbientMesh event={activeFestival} />
      <FestivalHeroVectorLayer eventId={activeFestival.id} />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge
              className={cn(
                "gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold backdrop-blur-md",
                isDarkHero
                  ? "border border-white/15 bg-white/10 text-white"
                  : "bg-[var(--ac-soft)] text-[var(--ac-deep)] hover:bg-[var(--ac-soft)]",
              )}
            >
              <Waves className="size-3.5" />
              {activeFestival.id !== "default"
                ? `${activeFestival.emoji} ${activeFestival.heroBadge}`
                : "Chennai Coastal Catch & Kitchen Mart"}
            </Badge>

            {activeFestival.id !== "default" && (
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                  isDarkHero
                    ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                    : "border-[var(--ac-line)] bg-card/70 text-[var(--ac)]",
                )}
              >
                {activeFestival.campaignTag}
              </Badge>
            )}

            <button
              type="button"
              onClick={onStartTour}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                isDarkHero
                  ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  : "border-[var(--ac-line)] bg-card text-foreground hover:border-[var(--ac)]",
              )}
            >
              <Compass className={cn("size-3.5", isDarkHero ? "text-amber-300" : "text-[var(--ac)]")} />
              Quick tour
            </button>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.06]">
            {adminState.settings.heroHeadline}
          </h1>

          <p
            className={cn(
              "mt-3.5 max-w-xl text-sm leading-relaxed sm:mt-4 sm:text-base lg:text-lg",
              isDarkHero ? "text-slate-300" : "text-muted-foreground",
            )}
          >
            {adminState.settings.heroSubtitle} ({managedProducts.length} live products)
          </p>

          {/* Editorial Seasonal Spotlight Bento Card (when event active) */}
          {activeFestival.id !== "default" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "mt-5 rounded-2xl border p-4 backdrop-blur-xl",
                isDarkHero
                  ? "border-white/15 bg-white/[0.07] shadow-lg"
                  : "border-[var(--ac-line)] bg-card/85 shadow-sm",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p
                    className={cn(
                      "text-[10px] font-extrabold uppercase tracking-wider",
                      isDarkHero ? "text-amber-300" : "text-[var(--ac)]",
                    )}
                  >
                    {activeFestival.styleTag}
                  </p>
                  <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold sm:text-lg">
                    {activeFestival.spotlightTitle}
                  </h2>
                  <p
                    className={cn(
                      "mt-0.5 text-xs",
                      isDarkHero ? "text-slate-300" : "text-muted-foreground",
                    )}
                  >
                    {activeFestival.spotlightSubtitle}
                  </p>
                </div>

                {activeFestival.promoCode && (
                  <button
                    type="button"
                    onClick={() => void handleCopyPromo()}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-extrabold transition-all",
                      isDarkHero
                        ? "border-amber-400/50 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30"
                        : "border-dashed border-[var(--ac)] bg-[var(--ac-soft)] text-[var(--ac-deep)] hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]",
                    )}
                  >
                    {copiedCode ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    <span>{activeFestival.promoCode}</span>
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onSelectCategory(activeFestival.curatedCategory)}
                  className="h-8 gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-bold text-[var(--ac-ink)]"
                >
                  <span>{activeFestival.curatedCtaLabel}</span>
                  <ArrowDownRight className="size-3.5" />
                </Button>
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    isDarkHero ? "text-slate-400" : "text-muted-foreground",
                  )}
                >
                  Tap promo code to copy for checkout
                </span>
              </div>
            </motion.div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
            <Button
              size="lg"
              onClick={() => onSelectCategory("seafood")}
              className="w-full gap-2 rounded-full bg-[var(--ac)] px-6 font-bold text-[var(--ac-ink)] shadow-sm transition-transform hover:scale-[1.02] hover:opacity-95 sm:w-auto"
            >
              Browse Fresh Catch
              <ArrowDownRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onJumpToRecipes}
              className={cn(
                "flex-1 gap-2 rounded-full px-4 font-semibold sm:flex-initial sm:px-5",
                isDarkHero
                  ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  : "border-[var(--ac-line)] bg-card hover:bg-[var(--ac-soft)]",
              )}
            >
              <ChefHat className={cn("size-4", isDarkHero ? "text-amber-300" : "text-[var(--ac)]")} />
              {recipes.length} Recipes
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={onJumpToScanner}
              className={cn(
                "flex-1 gap-2 rounded-full px-4 font-semibold sm:flex-initial",
                isDarkHero
                  ? "text-emerald-300 hover:bg-white/10"
                  : "text-emerald-700 hover:bg-emerald-50",
              )}
            >
              <Camera className="size-4" />
              AI Fridge Scan
            </Button>
          </div>

          {/* Slim Rotating Highlight Strip */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className={cn(
              "mt-6 flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 shadow-2xs backdrop-blur-md",
              isDarkHero
                ? "border-white/15 bg-white/[0.08]"
                : "border-[var(--ac-line)] bg-card/85",
            )}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex min-w-0 items-center gap-3"
              >
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  onError={(e) => {
                    e.currentTarget.src = activeSlide.fallback;
                  }}
                  className="size-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      isDarkHero ? "text-amber-300" : "text-[var(--ac)]",
                    )}
                  >
                    {activeSlide.label}
                  </p>
                  <p className="truncate text-sm font-bold">{activeSlide.title}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden items-center gap-1 sm:flex">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show ${s.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === slideIdx
                        ? "w-4 bg-[var(--ac)]"
                        : isDarkHero
                          ? "w-1.5 bg-white/30"
                          : "w-1.5 bg-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory(activeSlide.category)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                  isDarkHero
                    ? "bg-white/15 text-white hover:bg-[var(--ac)]"
                    : "bg-[var(--ac-soft)] text-[var(--ac-deep)] hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]",
                )}
              >
                View →
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div
            className={cn(
              "relative overflow-hidden rounded-3xl border p-5 shadow-lg backdrop-blur-xl sm:p-6",
              isDarkHero
                ? "border-white/15 bg-white/[0.08] text-white"
                : "border-[var(--ac-line)] bg-card/95 text-foreground",
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between gap-2 border-b pb-4",
                isDarkHero ? "border-white/15" : "border-border/70",
              )}
            >
              <div>
                <p
                  className={cn(
                    "text-xs font-semibold uppercase tracking-wider",
                    isDarkHero ? "text-amber-300" : "text-[var(--ac)]",
                  )}
                >
                  Your Storefront Guides
                </p>
                <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-bold">
                  Meet Kadal &amp; Joiz
                </h2>
              </div>
              <Badge
                variant="secondary"
                className={cn(
                  "gap-1 rounded-full text-[11px] font-semibold",
                  isDarkHero && "bg-white/15 text-white",
                )}
              >
                <ShieldCheck className={cn("size-3.5", isDarkHero ? "text-amber-300" : "text-[var(--ac)]")} />
                Synced Live
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center p-2 text-center">
                <span className="mb-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--ac)] shadow-xs">
                  Catch Guide
                </span>
                <motion.div
                  animate={{ y: [0, -7, 0], rotate: [-1.5, 1.5, -1.5] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ y: -10, scale: 1.05 }}
                  className="relative flex flex-col items-center"
                >
                  <img
                    src={boyMascot}
                    alt="Kadal — Best Buys Boy Mascot"
                    className="h-28 w-auto object-contain [filter:drop-shadow(0_16px_20px_rgba(14,43,51,0.34))_drop-shadow(0_4px_6px_rgba(14,43,51,0.2))] sm:h-36 md:h-40"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.8, 1], opacity: [0.6, 0.28, 0.6] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  className="-mt-1 h-2.5 w-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.45)_0%,transparent_72%)] blur-[2px]"
                />
                <p className="mt-1.5 text-sm font-bold">Kadal</p>
                <p
                  className={cn(
                    "text-[11px]",
                    isDarkHero ? "text-slate-300" : "text-muted-foreground",
                  )}
                >
                  Cuts, Omega-3 &amp; Petros Tech
                </p>
              </div>

              <div className="flex flex-col items-center p-2 text-center">
                <span className="mb-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-600 shadow-xs">
                  Spice Chef
                </span>
                <motion.div
                  animate={{ y: [0, -7, 0], rotate: [1.5, -1.5, 1.5] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
                  whileHover={{ y: -10, scale: 1.05 }}
                  className="relative flex flex-col items-center"
                >
                  <img
                    src={girlMascot}
                    alt="Joiz — Best Buys Girl Mascot"
                    className="h-28 w-auto object-contain [filter:drop-shadow(0_16px_20px_rgba(14,43,51,0.34))_drop-shadow(0_4px_6px_rgba(14,43,51,0.2))] sm:h-36 md:h-40"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.8, 1], opacity: [0.6, 0.28, 0.6] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
                  className="-mt-1 h-2.5 w-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.45)_0%,transparent_72%)] blur-[2px]"
                />
                <p className="mt-1.5 text-sm font-bold">Joiz</p>
                <p
                  className={cn(
                    "text-[11px]",
                    isDarkHero ? "text-slate-300" : "text-muted-foreground",
                  )}
                >
                  Recipes, Masalas &amp; Bundles
                </p>
              </div>
            </div>

            <div
              className={cn(
                "mt-4 flex flex-col gap-2 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between",
                isDarkHero ? "bg-white/10" : "bg-muted/70",
              )}
            >
              <p className="text-xs font-medium">
                {activeFestival.id !== "default"
                  ? `${activeFestival.emoji} ${activeFestival.mascotWish}`
                  : "Need a 15-min prawn dinner or boneless kids' pick?"}
              </p>
              <Button
                size="sm"
                onClick={() => onOpenMascot()}
                className="shrink-0 gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-semibold text-[var(--ac-ink)] hover:opacity-90"
              >
                <Sparkles className="size-3.5" />
                Chat with Mascots
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
