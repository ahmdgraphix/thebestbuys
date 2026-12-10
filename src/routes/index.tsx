import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { AskUsSheet } from "@/components/storefront/AskUsSheet";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CatchToDoorstepSection } from "@/components/storefront/CatchToDoorstepSection";
import { CatalogSection } from "@/components/storefront/CatalogSection";
import { FestivalEffects } from "@/components/storefront/FestivalEffects";
import { FridgeScannerSection } from "@/components/storefront/FridgeScannerSection";
import { HeroSection } from "@/components/storefront/HeroSection";
import { MarathonAccountSheet } from "@/components/storefront/MarathonAccountSheet";
import { MascotAssistant } from "@/components/storefront/MascotAssistant";
import { OffersSheet } from "@/components/storefront/OffersSheet";
import { ProductDetailDialog } from "@/components/storefront/ProductDetailDialog";
import { RecipesSection } from "@/components/storefront/RecipesSection";
import { SplashLoader } from "@/components/storefront/SplashLoader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { TOUR_STORAGE_KEY, WelcomeTour } from "@/components/storefront/WelcomeTour";
import { useStorefront } from "@/lib/cart-context";
import { getFestivalTheme } from "@/lib/festival-events";
import {
  storeCategories,
  type Product,
  type QuickFilter,
  type SortOption,
  type StoreCategory,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Best Buys — Fresh Chennai Seafood, Joiz Pantry & Petros Kitchen" },
      {
        name: "description",
        content:
          "Browse 56 curated coastal seafood cuts, Joiz pickles and masalas, Graina oils, Joiz drinks, and Petros kitchen appliances with AI Fridge Scanner & Kadal & Joiz recipe guidance.",
      },
      {
        property: "og:title",
        content: "Best Buys — Fresh Chennai Seafood, Joiz Pantry & Petros Kitchen",
      },
      {
        property: "og:description",
        content:
          "Browse 56 curated coastal seafood cuts, Joiz pickles and masalas, Graina oils, Joiz drinks, and Petros kitchen appliances with AI Fridge Scanner & Kadal & Joiz recipe guidance.",
      },
    ],
  }),
  component: BestBuysStorefront,
});

function BestBuysStorefront() {
  const { adminState } = useStorefront();
  const [category, setCategory] = useState<StoreCategory>("all");
  const [subCategory, setSubCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [portionMultiplier, setPortionMultiplier] = useState<1 | 2 | 3>(1);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mascotOpen, setMascotOpen] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
  const [marathonOpen, setMarathonOpen] = useState(false);
  const [askUsOpen, setAskUsOpen] = useState(false);
  const [askUsText, setAskUsText] = useState("");
  const [splashOpen, setSplashOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  useEffect(() => {
    const done = window.localStorage.getItem(TOUR_STORAGE_KEY);
    if (!done) {
      setSplashOpen(true);
    }
  }, []);

  const handleDismissSplash = useCallback((skipTour = false) => {
    setSplashOpen(false);
    if (!skipTour) {
      const done = window.localStorage.getItem(TOUR_STORAGE_KEY);
      if (!done) {
        setTourOpen(true);
      }
    }
  }, []);

  const handleReplaySplashAndTour = useCallback(() => {
    window.localStorage.removeItem(TOUR_STORAGE_KEY);
    setSplashOpen(true);
  }, []);

  const activeThemeClass =
    storeCategories.find((c) => c.id === category)?.themeClass ?? "t-all";
  const activeFestival = getFestivalTheme(adminState.settings.activeEvent);

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleWorkspaceSwitch = useCallback(
    (tab: "store" | "recipes" | "scanner") => {
      const target = tab === "store" ? "catalog" : tab === "recipes" ? "recipes" : "scanner";
      scrollToSection(target);
    },
    [scrollToSection],
  );

  const handleCategoryChange = useCallback(
    (nextCategory: StoreCategory) => {
      setCategory(nextCategory);
      setSubCategory("all");
      scrollToSection("catalog");
    },
    [scrollToSection],
  );

  const handleResetFilters = useCallback(() => {
    setCategory("all");
    setSubCategory("all");
    setSearchQuery("");
    setQuickFilter("all");
    setSortBy("featured");
    setPortionMultiplier(1);
  }, []);

  const handleOpenMascot = useCallback((prompt?: string) => {
    if (prompt) {
      setPendingPrompt(prompt);
    }
    setMascotOpen(true);
  }, []);

  const handleConsumePendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  const handleOpenAskUs = useCallback((initialText?: string) => {
    setAskUsText(initialText ?? "");
    setAskUsOpen(true);
  }, []);

  return (
    <div
      style={
        activeFestival.id !== "default"
          ? (activeFestival.cssVars as React.CSSProperties)
          : undefined
      }
      className={cn(
        "theme-root flex min-h-screen flex-col bg-[var(--ac-bg)] text-foreground",
        activeThemeClass,
      )}
    >
      <FestivalEffects event={activeFestival} />
      <SplashLoader open={splashOpen} onDismiss={handleDismissSplash} />

      <StoreHeader
        category={category}
        onCategoryChange={handleCategoryChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onOpenMascot={() => handleOpenMascot()}
        onOpenOffers={() => setOffersOpen(true)}
        onOpenMarathon={() => setMarathonOpen(true)}
        onJumpToCatalog={() => handleWorkspaceSwitch("store")}
        onJumpToRecipes={() => handleWorkspaceSwitch("recipes")}
        onJumpToScanner={() => handleWorkspaceSwitch("scanner")}
        onReplaySplash={handleReplaySplashAndTour}
      />

      <main className="flex-1">
        <HeroSection
          onSelectCategory={handleCategoryChange}
          onOpenMascot={handleOpenMascot}
          onJumpToRecipes={() => handleWorkspaceSwitch("recipes")}
          onJumpToScanner={() => handleWorkspaceSwitch("scanner")}
          onStartTour={() => setTourOpen(true)}
        />

        {adminState.settings.showCatchTimeline && <CatchToDoorstepSection />}

        <CatalogSection
          category={category}
          subCategory={subCategory}
          searchQuery={searchQuery}
          quickFilter={quickFilter}
          sortBy={sortBy}
          portionMultiplier={portionMultiplier}
          onCategoryChange={handleCategoryChange}
          onSubCategoryChange={setSubCategory}
          onQuickFilterChange={setQuickFilter}
          onSortChange={setSortBy}
          onPortionChange={setPortionMultiplier}
          onResetFilters={handleResetFilters}
          onSelectProduct={setSelectedProduct}
          onOpenAskUs={handleOpenAskUs}
        />

        {adminState.settings.showRecipesSection && (
          <RecipesSection onAskMascot={(prompt) => handleOpenMascot(prompt)} />
        )}

        {adminState.settings.showScannerSection && (
          <FridgeScannerSection onAskMascot={(prompt) => handleOpenMascot(prompt)} />
        )}
      </main>

      <StoreFooter onSelectCategory={handleCategoryChange} />

      <ProductDetailDialog
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={setSelectedProduct}
        onAskMascot={(prompt) => handleOpenMascot(prompt)}
      />

      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        onOpenOffers={() => setOffersOpen(true)}
        onOpenOrders={() => setMarathonOpen(true)}
      />

      <OffersSheet open={offersOpen} onOpenChange={setOffersOpen} />

      <MarathonAccountSheet
        open={marathonOpen}
        onOpenChange={setMarathonOpen}
        onSelectProduct={setSelectedProduct}
        onReplayTour={() => setTourOpen(true)}
      />

      <AskUsSheet open={askUsOpen} onOpenChange={setAskUsOpen} initialText={askUsText} />

      <WelcomeTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onSelectDemoCategory={() => setCategory("seafood")}
        onResetDemoCategory={() => setCategory("all")}
      />

      <MascotAssistant
        open={mascotOpen}
        onOpenChange={setMascotOpen}
        pendingPrompt={pendingPrompt}
        onConsumePendingPrompt={handleConsumePendingPrompt}
        onSelectProduct={setSelectedProduct}
      />
    </div>
  );
}
