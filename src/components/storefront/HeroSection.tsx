import { useEffect, useState } from "react";
import { ArrowDownRight, Camera, ChefHat, Compass, ShieldCheck, Sparkles, Waves } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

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
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((curr) => (curr + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[var(--ac-line)] bg-gradient-to-b from-[var(--ac-soft)]/55 via-[var(--ac-bg)] to-[var(--ac-bg)] transition-colors duration-300"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <Badge className="gap-1.5 rounded-full bg-[var(--ac-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--ac-deep)] hover:bg-[var(--ac-soft)]">
              <Waves className="size-3.5" />
              {activeFestival.id !== "default"
                ? `${activeFestival.emoji} ${activeFestival.heroBadge}`
                : "Chennai Coastal Catch & Kitchen Mart"}
            </Badge>
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-card px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-[var(--ac)]"
            >
              <Compass className="size-3.5 text-[var(--ac)]" />
              Quick tour
            </button>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.08]">
            {adminState.settings.heroHeadline}
          </h1>

          <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base lg:text-lg">
            {adminState.settings.heroSubtitle} ({managedProducts.length} live products)
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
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
              className="flex-1 gap-2 rounded-full border-[var(--ac-line)] bg-card px-4 font-semibold hover:bg-[var(--ac-soft)] sm:flex-initial sm:px-5"
            >
              <ChefHat className="size-4 text-[var(--ac)]" />
              {recipes.length} Recipes
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={onJumpToScanner}
              className="flex-1 gap-2 rounded-full px-4 font-semibold text-emerald-700 hover:bg-emerald-50 sm:flex-initial"
            >
              <Camera className="size-4" />
              AI Fridge Scan
            </Button>
          </div>

          {/* Slim Rotating Highlight Strip */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-[var(--ac-line)] bg-card/85 px-4 py-3 shadow-2xs"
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
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ac)]">
                    {activeSlide.label}
                  </p>
                  <p className="truncate text-sm font-bold text-foreground">{activeSlide.title}</p>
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
                      idx === slideIdx ? "w-4 bg-[var(--ac)]" : "w-1.5 bg-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory(activeSlide.category)}
                className="rounded-full bg-[var(--ac-soft)] px-3 py-1 text-xs font-bold text-[var(--ac-deep)] transition-colors hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]"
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
          <div className="relative overflow-hidden rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ac)]">
                  Your Storefront Guides
                </p>
                <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-bold text-foreground">
                  Meet Kadal &amp; Joiz
                </h2>
              </div>
              <Badge variant="secondary" className="gap-1 rounded-full text-[11px] font-semibold">
                <ShieldCheck className="size-3.5 text-[var(--ac)]" />
                Saved in browser
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center p-2 text-center">
                <span className="mb-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--ac)] shadow-xs">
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
                <p className="mt-1.5 text-sm font-bold text-foreground">Kadal</p>
                <p className="text-[11px] text-muted-foreground">Cuts, Omega-3 &amp; Petros Tech</p>
              </div>

              <div className="flex flex-col items-center p-2 text-center">
                <span className="mb-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-600 shadow-xs">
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
                <p className="mt-1.5 text-sm font-bold text-foreground">Joiz</p>
                <p className="text-[11px] text-muted-foreground">Recipes, Masalas &amp; Bundles</p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 rounded-2xl bg-muted/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-medium text-foreground">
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
