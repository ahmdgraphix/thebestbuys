import { useState } from "react";
import {
  ArrowRight,
  Bell,
  BellRing,
  Cpu,
  LayoutGrid,
  Layers,
  MessageSquarePlus,
  SlidersHorizontal,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { PetrosRoboMascot } from "@/components/storefront/AnimatedMascot";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStorefront } from "@/lib/cart-context";
import {
  filterAndSortProducts,
  getProductsInCategory,
  getSubCategoriesForCategory,
  products,
  storeCategories,
  type Product,
  type QuickFilter,
  type SortOption,
  type StoreCategory,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type CatalogSectionProps = {
  category: StoreCategory;
  subCategory: string;
  searchQuery: string;
  quickFilter: QuickFilter;
  sortBy: SortOption;
  portionMultiplier: 1 | 2 | 3;
  onCategoryChange: (category: StoreCategory) => void;
  onSubCategoryChange: (subCat: string) => void;
  onQuickFilterChange: (filter: QuickFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onPortionChange: (multiplier: 1 | 2 | 3) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenAskUs: (initialText?: string) => void;
};

const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: "all", label: "All items" },
  { id: "boneless", label: "Boneless / Shell-Free" },
  { id: "under-500", label: "Under ₹500" },
  { id: "combos", label: "Value Combos" },
  { id: "wishlist", label: "Saved Wishlist" },
];

export function CatalogSection({
  category,
  subCategory,
  searchQuery,
  quickFilter,
  sortBy,
  portionMultiplier,
  onCategoryChange,
  onSubCategoryChange,
  onQuickFilterChange,
  onSortChange,
  onPortionChange,
  onResetFilters,
  onSelectProduct,
  onOpenAskUs,
}: CatalogSectionProps) {
  const { wishlist, reminders, toggleReminder, managedProducts } = useStorefront();
  const [groupedView, setGroupedView] = useState(true);

  const subCategories = getSubCategoriesForCategory(category, managedProducts);
  const filteredProducts = filterAndSortProducts({
    category,
    subCategory,
    query: searchQuery,
    quickFilter,
    sortBy,
    wishlistIds: wishlist,
    sourceProducts: managedProducts,
  });

  const orderedCategories = storeCategories.filter((c) => c.id !== "all");
  const shouldShowShelves =
    groupedView && sortBy === "featured" && !searchQuery.trim() && subCategory === "all";

  const arrivingProducts = managedProducts.filter((p) => p.stockStatus === "arriving");
  const onRequestProducts = managedProducts.filter((p) => p.stockStatus === "on-request");

  const activeCatIndex = storeCategories.findIndex((c) => c.id === category);
  const activeCategoryMeta = storeCategories[activeCatIndex] ?? storeCategories[0];
  const nextCategoryMeta =
    storeCategories[(activeCatIndex + 1) % storeCategories.length] ?? storeCategories[1];

  return (
    <section id="catalog" className="mx-auto max-w-7xl scroll-mt-40 px-4 py-12 sm:px-6 md:py-16">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ac)]">
            Browse the Store
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-foreground sm:text-3xl">
            {activeCategoryMeta.label}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{activeCategoryMeta.subtitle}</p>
        </div>

        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
          {category === "seafood" && (
            <div className="col-span-2 flex items-center justify-between gap-1 rounded-full border border-[var(--ac-line)] bg-card p-1 shadow-2xs sm:col-span-1 sm:justify-start">
              <span className="inline-flex items-center gap-1 px-2.5 text-xs font-bold text-foreground">
                <Users className="size-3.5 text-[var(--ac)]" />
                Portion:
              </span>
              {([
                { mult: 1 as const, label: "500g" },
                { mult: 2 as const, label: "1 Kg" },
                { mult: 3 as const, label: "1.5 Kg" },
              ]).map((opt) => (
                <button
                  key={opt.mult}
                  type="button"
                  onClick={() => {
                    onPortionChange(opt.mult);
                    toast.success(`Seafood portion set to ${500 * opt.mult}g Net Cleaned`);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                    portionMultiplier === opt.mult
                      ? "bg-[var(--ac)] text-[var(--ac-ink)] shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <Select value={quickFilter} onValueChange={(v) => onQuickFilterChange(v as QuickFilter)}>
            <SelectTrigger
              aria-label="Filter items"
              className="h-9 w-full rounded-full border-[var(--ac-line)] bg-card text-xs font-semibold sm:w-[165px]"
            >
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              {QUICK_FILTERS.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.label}
                  {f.id === "wishlist" && wishlist.length > 0 ? ` (${wishlist.length})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
            <SelectTrigger className="h-9 w-full rounded-full border-[var(--ac-line)] bg-card text-xs font-semibold sm:w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured order</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="name-asc">Name: A to Z</SelectItem>
            </SelectContent>
          </Select>

          <div className="col-span-2 flex items-center justify-center gap-1 rounded-full border border-[var(--ac-line)] bg-card p-1 sm:col-span-1">
            <button
              type="button"
              onClick={() => setGroupedView(true)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors sm:flex-initial",
                groupedView ? "bg-[var(--ac-soft)] text-[var(--ac-deep)]" : "text-muted-foreground",
              )}
            >
              <Layers className="size-3.5" />
              Shelves
            </button>
            <button
              type="button"
              onClick={() => setGroupedView(false)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors sm:flex-initial",
                !groupedView ? "bg-[var(--ac-soft)] text-[var(--ac-deep)]" : "text-muted-foreground",
              )}
            >
              <LayoutGrid className="size-3.5" />
              Grid
            </button>
          </div>
        </div>
      </div>

      {/* Slim Sub-category Pills (shown cleanly only when a specific category has sub-categories) */}
      {subCategories.length > 1 && (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
            <SlidersHorizontal className="size-3.5" />
          </span>
          <button
            type="button"
            onClick={() => onSubCategoryChange("all")}
            className={cn(
              "rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors",
              subCategory === "all"
                ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                : "border-[var(--ac-line)] bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            All ({getProductsInCategory(category, managedProducts).length})
          </button>
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => onSubCategoryChange(sub)}
              className={cn(
                "rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors",
                subCategory === sub
                  ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                  : "border-[var(--ac-line)] bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Petros Robo Chef Electronics Takeover Banner (when viewing Appliances category) */}
      {category === "appliances" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6 flex flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-r from-[#EFF5FF] via-white to-[#E6EEFF] p-5 shadow-2xs sm:flex-row sm:px-7 sm:py-5"
        >
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
              <Cpu className="size-3.5" />
              Petros Electronics &amp; Smart Kitchen
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#0E2B33] sm:text-2xl">
              Hosted by Petros Robo Chef
            </h3>
            <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Engineered for Indian cooking—rapid 2200W copper-coil induction stoves and true 3-in-1
              HEPA-13 kitchen air purifiers.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold text-[#1E40AF]">
                <Zap className="size-3" />
                2200W Instant Heat
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold text-[#1E40AF]">
                True HEPA-13 Air
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <PetrosRoboMascot size="xl" speech="Welcome to Petros Tech!" />
          </div>
        </motion.div>
      )}

      {/* Product Grid / Orderly Category & Sub-category Shelves */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[var(--ac-line)] bg-card p-10 text-center">
          <p className="font-[family-name:var(--font-display)] text-xl font-bold text-foreground">
            No matching products found
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Try clearing your filters or ask our team to source it for you.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={onResetFilters}
              className="rounded-full bg-[var(--ac)] px-6 text-xs font-semibold text-[var(--ac-ink)]"
            >
              Reset all filters
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenAskUs(searchQuery)}
              className="rounded-full border-[var(--ac-line)] text-xs font-semibold"
            >
              Ask us for &ldquo;{searchQuery || "this item"}&rdquo;
            </Button>
          </div>
        </div>
      ) : shouldShowShelves && category === "all" ? (
        <div className="mt-8 space-y-10">
          {orderedCategories.map((catMeta, shelfIdx) => {
            const itemsInShelf = filteredProducts.filter((p) => p.category === catMeta.id);
            if (itemsInShelf.length === 0) return null;
            const isAppliancesShelf = catMeta.id === "appliances";
            return (
              <motion.section
                key={catMeta.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "space-y-4",
                  isAppliancesShelf &&
                    "rounded-3xl border border-blue-200/80 bg-gradient-to-b from-[#EFF5FF]/85 to-white p-4 shadow-2xs sm:p-6",
                )}
              >
                {isAppliancesShelf ? (
                  <div className="flex flex-col items-center justify-between gap-4 border-b border-blue-200/80 pb-4 sm:flex-row">
                    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                      <PetrosRoboMascot size="md" speech="Petros Tech!" />
                      <div>
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                          <span className="inline-flex size-7 items-center justify-center rounded-xl bg-[#1D4ED8] text-xs font-extrabold text-white shadow-2xs">
                            0{shelfIdx + 1}
                          </span>
                          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#0E2B33] sm:text-2xl">
                            {catMeta.label} &amp; Electronics
                          </h3>
                          <span className="rounded-full bg-[#E4ECFF] px-2.5 py-0.5 text-[11px] font-bold text-[#1E40AF]">
                            {itemsInShelf.length} items
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                          Petros Robo Chef takes over our Electronics shelf—smart induction stoves
                          &amp; HEPA air purifiers.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onCategoryChange(catMeta.id)}
                      className="shrink-0 gap-1.5 rounded-full bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Explore Electronics
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ac-line)] pb-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[var(--ac)] text-xs font-extrabold text-[var(--ac-ink)] shadow-2xs">
                        0{shelfIdx + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-foreground">
                            {catMeta.label}
                          </h3>
                          <span className="rounded-full bg-[var(--ac-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ac-deep)]">
                            {itemsInShelf.length} items
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{catMeta.subtitle}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onCategoryChange(catMeta.id)}
                      className="gap-1 rounded-full border-[var(--ac-line)] text-xs font-semibold hover:bg-[var(--ac-soft)]"
                    >
                      Open {catMeta.shortLabel}
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {itemsInShelf.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      portionMultiplier={portionMultiplier}
                      onSelectProduct={onSelectProduct}
                    />
                  ))}
                </div>
              </motion.section>
            );
          })}
        </div>
      ) : shouldShowShelves && subCategories.length > 1 ? (
        <div className="mt-8 space-y-9">
          {subCategories.map((subName, idx) => {
            const itemsInSub = filteredProducts.filter((p) => p.subCat === subName);
            if (itemsInSub.length === 0) return null;
            return (
              <motion.div
                key={subName}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--ac-line)] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-6 items-center justify-center rounded-lg bg-[var(--ac-soft)] text-[11px] font-extrabold text-[var(--ac-deep)]">
                      {idx + 1}
                    </span>
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
                      {subName}
                    </h3>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {itemsInSub.length} items
                    </span>
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {itemsInSub.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      portionMultiplier={portionMultiplier}
                      onSelectProduct={onSelectProduct}
                    />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              portionMultiplier={portionMultiplier}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      )}

      {/* Petros Robo Chef Electronics Takeover Banner (when viewing Appliances category) */}
      {category === "appliances" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6 flex flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-r from-[#EFF5FF] via-white to-[#E6EEFF] p-5 shadow-2xs sm:flex-row sm:px-7 sm:py-5"
        >
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
              <Cpu className="size-3.5" />
              Petros Electronics &amp; Smart Kitchen
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#0E2B33] sm:text-2xl">
              Hosted by Petros Robo Chef
            </h3>
            <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Engineered for Indian cooking—rapid 2200W copper-coil induction stoves and true 3-in-1
              HEPA-13 kitchen air purifiers.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold text-[#1E40AF]">
                <Zap className="size-3" />
                2200W Instant Heat
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold text-[#1E40AF]">
                True HEPA-13 Air
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <PetrosRoboMascot size="xl" speech="Welcome to Petros Tech!" />
          </div>
        </motion.div>
      )}

      {/* Arriving Soon & Arranged on Request Rows */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[var(--ac-line)] bg-card p-5">
          <div className="mb-3">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
              Arriving soon
            </h3>
            <p className="text-xs text-muted-foreground">
              Landing in tomorrow&apos;s morning catch. Get a reminder when it arrives.
            </p>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {arrivingProducts.map((item) => {
              const isReminded = reminders.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex w-44 shrink-0 flex-col rounded-2xl border border-[var(--ac-line)] bg-background p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = item.fallbackImage;
                    }}
                    className="h-20 w-full rounded-xl object-cover"
                  />
                  <p className="mt-2 line-clamp-1 text-xs font-bold text-foreground">{item.name}</p>
                  <p className="text-[11px] font-semibold text-[var(--ac-deep)]">
                    {item.arrivesDay ?? "Tomorrow"}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant={isReminded ? "default" : "outline"}
                    onClick={() => {
                      toggleReminder(item.id);
                      toast.success(
                        isReminded ? "Reminder removed" : `Reminder set for ${item.name}`,
                      );
                    }}
                    className={cn(
                      "mt-2.5 h-8 gap-1 rounded-full text-[11px] font-semibold",
                      isReminded && "bg-[var(--ac)] text-[var(--ac-ink)]",
                    )}
                  >
                    {isReminded ? (
                      <>
                        <BellRing className="size-3" />
                        Reminder set
                      </>
                    ) : (
                      <>
                        <Bell className="size-3" />
                        Remind me
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--ac-line)] bg-card p-5">
          <div className="mb-3">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
              Arranged on request
            </h3>
            <p className="text-xs text-muted-foreground">
              Specialty catches &amp; appliances sourced to order. Price confirmed before you pay.
            </p>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {onRequestProducts.map((item) => (
              <div
                key={item.id}
                className="flex w-44 shrink-0 flex-col rounded-2xl border border-[var(--ac-line)] bg-background p-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src = item.fallbackImage;
                  }}
                  className="h-20 w-full rounded-xl object-cover"
                />
                <p className="mt-2 line-clamp-1 text-xs font-bold text-foreground">{item.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.readyInDays ?? "Ready in 24 hrs"}
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onOpenAskUs(item.name)}
                  className="mt-2.5 h-8 rounded-full bg-[var(--ac)] text-[11px] font-semibold text-[var(--ac-ink)] hover:opacity-90"
                >
                  Request this
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Discovery Banner: Ask Us + Next Category Switcher */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-3 rounded-3xl border border-dashed border-[var(--ac)] bg-card p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-[family-name:var(--font-display)] text-base font-bold text-foreground">
              Can&apos;t find what you need?
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ask for custom fish cuts, bulk party orders, or specific Joiz/Petros items.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => onOpenAskUs()}
            className="shrink-0 gap-1.5 rounded-full bg-[var(--ac)] px-5 text-xs font-bold text-[var(--ac-ink)] hover:opacity-90"
          >
            <MessageSquarePlus className="size-4" />
            Ask us
          </Button>
        </div>

        <button
          type="button"
          onClick={() => onCategoryChange(nextCategoryMeta.id)}
          className="relative flex items-center justify-between overflow-hidden rounded-3xl bg-[var(--ac)] p-5 text-left text-[var(--ac-ink)] shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-7 size-28 rounded-full bg-white/15"
          />
          <div className="relative">
            <p className="text-xs opacity-90">Done with {activeCategoryMeta.shortLabel}?</p>
            <p className="font-[family-name:var(--font-display)] text-lg font-extrabold">
              Next: {nextCategoryMeta.label}
            </p>
          </div>
          <ArrowRight className="relative size-6 shrink-0" />
        </button>
      </div>
    </section>
  );
}
