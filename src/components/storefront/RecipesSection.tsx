import { useState } from "react";
import { Clock, Flame, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/lib/cart-context";
import { AnimatedMascot } from "./AnimatedMascot";
import {
  formatINR,
  getRecipeBundleProducts,
  getRecipeBundleTotal,
  recipes,
  type Recipe,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type RecipesSectionProps = {
  onAskMascot: (prompt: string) => void;
};

const FORMAT_FILTERS = ["All", "Tawa Fry", "Kuzhambu", "Biryani", "Grills"] as const;

export function RecipesSection({ onAskMascot }: RecipesSectionProps) {
  const { addItem } = useStorefront();
  const [selectedFormat, setSelectedFormat] = useState<(typeof FORMAT_FILTERS)[number]>("All");

  const visibleRecipes =
    selectedFormat === "All"
      ? recipes
      : recipes.filter((recipe) => recipe.format === selectedFormat);

  const handleAddBundle = (recipe: Recipe) => {
    const bundleProducts = getRecipeBundleProducts(recipe);
    for (const product of bundleProducts) {
      addItem(product, product.cuts[0] ?? product.unit, 1);
    }
    toast.success(`Added ${recipe.title} bundle`, {
      description: `${bundleProducts.length} ingredients • ${formatINR(getRecipeBundleTotal(recipe))}`,
    });
  };

  return (
    <section
      id="recipes"
      className="scroll-mt-40 border-t border-border/70 bg-secondary/35 py-12 md:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <AnimatedMascot
                character="girl"
                variant="chibi-bubble"
                mood="dance"
                size="md"
                speech="1-Tap Bundles!"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Cook with Best Buys
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-foreground sm:text-3xl">
                Chennai Coastal Recipes &amp; 1-Tap Bundles
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Every recipe pairs today&apos;s fresh catch with Joiz masalas and Graina cold-pressed
                oils. Add all ingredients to your cart in one click or ask Joiz for step-by-step tips.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FORMAT_FILTERS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  selectedFormat === fmt
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/40",
                )}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleRecipes.map((recipe) => {
            const bundleTotal = getRecipeBundleTotal(recipe);
            const bundleItems = getRecipeBundleProducts(recipe);

            return (
              <article
                key={recipe.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <Badge className="rounded-full bg-background/95 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                      {recipe.format}
                    </Badge>
                    <Badge variant="secondary" className="rounded-full bg-background/90 px-2.5 py-0.5 text-[11px] font-semibold">
                      {recipe.mealTime}
                    </Badge>
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-0.5 text-[11px] font-bold text-foreground">
                    <Heart className="size-3 fill-accent text-accent" />
                    {recipe.liked}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
                    {recipe.title}
                  </h3>
                  <p className="text-xs font-medium text-muted-foreground">{recipe.tamil}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1 text-primary">
                      <Clock className="size-3.5" />
                      {recipe.time}
                    </span>
                    <span className="inline-flex items-center gap-1 text-accent">
                      <Flame className="size-3.5" />
                      {recipe.kcal}
                    </span>
                    <span>{recipe.protein}</span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">Ingredients:</strong> {recipe.ingredients}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {recipe.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="rounded-xl bg-muted/70 p-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-foreground">{recipe.bundleLabel}</span>
                        <span className="shrink-0 font-bold text-primary">
                          {formatINR(bundleTotal)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Includes {bundleItems.length} storefront items
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddBundle(recipe)}
                        className="flex-1 gap-1.5 rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        <ShoppingBag className="size-3.5" />
                        Add Bundle
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onAskMascot(`How do I cook ${recipe.title}?`)}
                        className="gap-1.5 rounded-full text-xs font-semibold"
                      >
                        <Sparkles className="size-3.5 text-accent" />
                        Steps
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
