import { Link } from "@tanstack/react-router";
import {
  Camera,
  LayoutGrid,
  LogOut,
  MapPin,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trophy,
  UserCircle2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOptionalAuth } from "@/lib/auth-context";
import { useStorefront } from "@/lib/cart-context";
import { getFestivalTheme } from "@/lib/festival-events";
import { AnimatedMascot } from "./AnimatedMascot";
import {
  brandLogo,
  deliveryLocations,
  formatINR,
  getProductsInCategory,
  storeCategories,
  type StoreCategory,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type StoreHeaderProps = {
  category: StoreCategory;
  onCategoryChange: (category: StoreCategory) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onOpenMascot: () => void;
  onOpenOffers: () => void;
  onOpenMarathon: () => void;
  onJumpToCatalog: () => void;
  onJumpToRecipes: () => void;
  onJumpToScanner: () => void;
  onReplaySplash: () => void;
};

export function StoreHeader({
  category,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenMascot,
  onOpenOffers,
  onOpenMarathon,
  onJumpToRecipes,
  onJumpToScanner,
  onReplaySplash,
}: StoreHeaderProps) {
  const {
    itemCount,
    subtotal,
    appliedOffers,
    deliveryLocation,
    setDeliveryLocation,
    managedProducts,
    adminState,
  } = useStorefront();

  const auth = useOptionalAuth();
  const activeFestival = getFestivalTheme(adminState.settings.activeEvent);
  const topBannerMsg =
    activeFestival.id !== "default"
      ? adminState.settings.festivalCustomBanner.trim() || activeFestival.bannerText
      : adminState.settings.announcementText;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--ac-line)] bg-[var(--ac-bg)]/95 backdrop-blur-md transition-colors duration-300">
      {activeFestival.id !== "default" && (
        <div aria-hidden="true" className="flex h-1.5 w-full">
          {activeFestival.stripColors.map((col, idx) => (
            <span key={idx} style={{ backgroundColor: col }} className="flex-1" />
          ))}
        </div>
      )}
      <div className="bg-[var(--ac)] text-[var(--ac-ink)] transition-colors duration-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1 text-xs sm:px-6">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="size-3.5 shrink-0" />
            <span className="hidden sm:inline">Deliver to:</span>
            <Select value={deliveryLocation} onValueChange={setDeliveryLocation}>
              <SelectTrigger
                aria-label="Choose delivery location"
                className="h-6 w-auto border-0 bg-white/15 px-2.5 text-xs font-semibold text-[var(--ac-ink)] focus:ring-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {deliveryLocations.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 font-medium sm:gap-3">
            <span className="hidden truncate opacity-95 sm:inline">
              {activeFestival.id !== "default" ? `${activeFestival.emoji} ` : ""}
              {topBannerMsg}
            </span>
            {activeFestival.id !== "default" && activeFestival.promoCode && (
              <span className="hidden rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-extrabold md:inline">
                {activeFestival.promoCode}
              </span>
            )}
            <Link
              to="/portals"
              aria-label="Open All Portals Hub"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold transition-colors hover:bg-white/25"
            >
              <LayoutGrid className="size-3" />
              <span>Portals</span>
            </Link>
            {auth?.customerUser ? (
              <button
                type="button"
                onClick={() => {
                  void auth.signOutGoogle();
                  toast.info("Signed out of Google account");
                }}
                aria-label="Sign out Google user"
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold transition-colors hover:bg-white/30"
              >
                <UserCircle2 className="size-3" />
                <span className="max-w-[90px] truncate">{auth.customerUser.fullName}</span>
                <LogOut className="size-2.5 opacity-80" />
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  if (!auth) return;
                  const res = await auth.signInWithGoogle();
                  if (!res.ok) {
                    toast.error(res.error ?? "Google sign-in not configured yet");
                  }
                }}
                aria-label="Sign in with Google"
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0E2B33] shadow-2xs transition-opacity hover:opacity-90"
              >
                <UserCircle2 className="size-3" />
                <span className="hidden xs:inline sm:inline">Google Login</span>
                <span className="inline xs:hidden sm:hidden">Login</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReplaySplash}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold transition-colors hover:bg-white/25"
            >
              <RotateCcw className="size-3" />
              <span className="hidden sm:inline">Replay Tour</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#top" aria-label="Best Buys Home" className="flex items-center focus:outline-none">
          <img
            src={brandLogo}
            alt="Best Buys logo"
            className="h-11 w-auto object-contain [filter:drop-shadow(0_4px_8px_rgba(14,43,51,0.16))] sm:h-12"
          />
        </a>

        <div id="tour-search" className="order-3 w-full md:order-2 md:max-w-lg md:flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Vanjaram, Prawns, Joiz pickle, Graina oil, Petros..."
              aria-label="Search products by English or local name"
              className="h-10 rounded-full border-[var(--ac-line)] bg-card pl-10 pr-9 text-sm shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <nav className="order-2 flex items-center gap-1.5 sm:gap-2 md:order-3">
          <Button
            id="tour-offers"
            variant="outline"
            size="icon"
            onClick={onOpenOffers}
            aria-label="Coupons and offers"
            className="relative size-9 shrink-0 rounded-full border-[var(--ac-line)] bg-card"
          >
            <Tag className="size-4 text-[var(--ac)]" />
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 size-2.5 rounded-full border-2 border-card bg-[#B42318]"
            />
            {appliedOffers.length > 0 && (
              <span className="sr-only">{appliedOffers.length} offers applied</span>
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={onOpenMarathon}
            aria-label="Marathon rewards and saved items"
            className="size-9 shrink-0 rounded-full border-[var(--ac-line)] bg-card"
          >
            <Trophy className="size-4 text-[var(--ac)]" />
          </Button>

          <Button
            id="tour-mascots"
            variant="outline"
            size="sm"
            onClick={onOpenMascot}
            aria-label="Ask Kadal and Joiz mascots"
            className="h-9 shrink-0 gap-1.5 rounded-full border-[var(--ac-line)] bg-card px-2 text-xs font-semibold text-foreground hover:bg-[var(--ac-soft)] sm:px-3"
          >
            <AnimatedMascot character="both" variant="badge" mood="wave" size="xs" />
            <span className="hidden md:inline">Ask Mascots</span>
            <Sparkles className="hidden size-3.5 text-[var(--ac)] sm:inline" />
          </Button>

          <Button
            size="sm"
            onClick={onOpenCart}
            aria-label={`Open cart with ${itemCount} items`}
            className="relative h-9 shrink-0 gap-1.5 rounded-full bg-[var(--ac)] px-3 text-xs font-semibold text-[var(--ac-ink)] shadow-sm transition-colors hover:opacity-90 sm:gap-2 sm:px-4"
          >
            <ShoppingBag className="size-4" />
            <span className="hidden xs:inline sm:inline">
              {itemCount > 0 ? formatINR(subtotal) : "Cart"}
            </span>
            <Badge
              variant="secondary"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/90 px-1.5 text-[11px] font-bold text-[#0E2B33]"
            >
              {itemCount}
            </Badge>
          </Button>
        </nav>
      </div>

      {/* Sticky Category Menubar */}
      <nav
        id="tour-categories"
        aria-label="Product categories"
        className="border-t border-[var(--ac-line)]/70 bg-[var(--ac-bg)]/95"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:px-6">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
            {storeCategories.map((cat) => {
              const isActive = cat.id === category;
              const count = getProductsInCategory(cat.id, managedProducts).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onCategoryChange(cat.id)}
                  className={cn(
                    "relative inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5",
                    isActive
                      ? "border-transparent text-[var(--ac-ink)]"
                      : "border-[var(--ac-line)] bg-card text-foreground hover:border-[var(--ac)]",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sticky-category-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[var(--ac)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{cat.shortLabel}</span>
                  <span
                    className={cn(
                      "relative z-10 rounded-full px-1.5 py-0.5 text-[10px]",
                      isActive
                        ? "bg-white/20 text-[var(--ac-ink)]"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 border-l border-[var(--ac-line)] pl-2 sm:pl-3">
            <button
              type="button"
              onClick={onJumpToRecipes}
              aria-label="Jump to recipes"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--ac-line)] bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[var(--ac)] sm:px-3"
            >
              <UtensilsCrossed className="size-3.5 text-[var(--ac)]" />
              <span className="hidden sm:inline">Recipes</span>
            </button>
            <button
              id="tour-scanner-btn"
              type="button"
              onClick={onJumpToScanner}
              aria-label="Open AI Fridge Scan"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-emerald-700 sm:px-3"
            >
              <Camera className="size-3.5" />
              <span className="hidden md:inline">AI Fridge Scan</span>
              <span className="inline md:hidden">Scan</span>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
