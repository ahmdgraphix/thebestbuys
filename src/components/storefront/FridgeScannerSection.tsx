import { useState, type ChangeEvent } from "react";
import { Camera, Check, ShoppingBag, Sparkles, Wand2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/lib/cart-context";
import {
  getRecipeBundleProducts,
  girlMascot,
  products,
  recipes,
  type Recipe,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot, MascotLoadingSpinner } from "./AnimatedMascot";

const PANTRY_INGREDIENTS = [
  "Shallots",
  "Tomato",
  "Garlic",
  "Tamarind",
  "Curry Leaves",
  "Coconut",
  "Rice",
  "Turmeric",
] as const;

type FridgeScannerSectionProps = {
  onAskMascot: (prompt: string) => void;
};

export function FridgeScannerSection({ onAskMascot }: FridgeScannerSectionProps) {
  const { addItem } = useStorefront();
  const [previewUrl, setPreviewUrl] = useState<string>(products[33]?.image ?? "");
  const [scanning, setScanning] = useState(false);
  const [statusText, setStatusText] = useState("Ready to Scan Ingredients");
  const [selectedPantry, setSelectedPantry] = useState<string[]>([
    "Shallots",
    "Tomato",
    "Garlic",
    "Curry Leaves",
  ]);

  const runScan = (detected: string[]) => {
    setScanning(true);
    setStatusText("Scanning ingredients with AI Vision...");
    window.setTimeout(() => {
      setScanning(false);
      setSelectedPantry(detected);
      setStatusText(`Detected ${detected.length} Kitchen Ingredients`);
      toast.success(`AI detected: ${detected.join(", ")}`);
    }, 950);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === "string") {
        setPreviewUrl(result);
        runScan(["Shallots", "Tomato", "Garlic", "Curry Leaves", "Coconut", "Turmeric"]);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleIngredient = (ing: string) => {
    setSelectedPantry((curr) =>
      curr.includes(ing) ? curr.filter((x) => x !== ing) : [...curr, ing],
    );
  };

  const scoredRecipes = recipes
    .map((recipe) => {
      const matched = recipe.tags.filter((t) => selectedPantry.includes(t));
      const pct = Math.min(
        98,
        Math.round((matched.length / Math.max(1, recipe.tags.length)) * 100),
      );
      return { recipe, matched, pct };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const handleAddMissing = (recipe: Recipe) => {
    const bundle = getRecipeBundleProducts(recipe);
    for (const p of bundle) {
      addItem(p, p.cuts[0] ?? p.unit, 1);
    }
    toast.success(`Added ingredients for ${recipe.title}`);
  };

  return (
    <section id="scanner" className="mx-auto max-w-7xl scroll-mt-40 px-4 py-8 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-[var(--ac-line)] bg-card shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0E2B33] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white">
              <Camera className="size-6" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold leading-tight sm:text-2xl">
                AI &ldquo;Cook With What You Have&rdquo; — Fridge &amp; Gallery Scanner
              </h2>
              <p className="mt-0.5 text-xs text-emerald-300">
                Upload a photo of your fridge/counter or tap pantry items for instant Tamil &amp;
                coastal recipes
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3 py-1.5 md:flex">
            <AnimatedMascot
              character="girl"
              variant="sticker"
              mood="wave"
              size="sm"
            />
            <span className="text-xs font-bold text-amber-200">Joiz AI Chef Ready!</span>
          </div>
        </div>

        <div className="grid items-start gap-6 p-5 sm:p-7 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-500/70 bg-slate-900 p-4 text-center">
              <img
                src={previewUrl}
                alt="Ingredient Scan Preview"
                onError={(e) => {
                  e.currentTarget.src = products[33]?.fallbackImage ?? "";
                }}
                className="absolute inset-0 size-full object-cover opacity-55"
              />

              {scanning && (
                <>
                  <motion.div
                    initial={{ top: "10%" }}
                    animate={{ top: ["10%", "86%", "10%"] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-x-0 h-0.5 bg-emerald-400 shadow-[0_0_12px_#10B981]"
                  />
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px]">
                    <MascotLoadingSpinner
                      compact
                      label="Kadal & Joiz scanning your pantry..."
                    />
                  </div>
                </>
              )}

              <div className="relative z-10 space-y-3">
                <span className="inline-block rounded-full bg-black/75 px-3.5 py-1 text-xs font-bold text-emerald-300">
                  {statusText}
                </span>

                <div className="flex flex-wrap justify-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-emerald-600">
                    <Camera className="size-4" />
                    <span>Take Photo / Gallery</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      runScan(["Shallots", "Tomato", "Tamarind", "Garlic", "Curry Leaves"])
                    }
                    className="h-auto gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#0E2B33] shadow-md hover:bg-slate-50"
                  >
                    <Wand2 className="size-4 text-emerald-600" />
                    Demo Fridge Scan
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-[var(--ac-line)] bg-[var(--ac-bg)] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Detected / Available in Your Kitchen:
              </p>
              <p className="text-[11px] text-muted-foreground">
                Tap ingredients you already have at home:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PANTRY_INGREDIENTS.map((ing) => {
                  const isOn = selectedPantry.includes(ing);
                  return (
                    <button
                      key={ing}
                      type="button"
                      onClick={() => toggleIngredient(ing)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                        isOn
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {isOn && <Check className="size-3" />}
                      {ing}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-foreground">
                AI Recipe Recommendations For You
              </h3>
              <Badge className="rounded-full border border-emerald-200 bg-emerald-50 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">
                {scoredRecipes.length} Top Matches
              </Badge>
            </div>

            <div className="space-y-3">
              {scoredRecipes.map(({ recipe, matched, pct }) => (
                <div
                  key={recipe.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--ac-line)] bg-[var(--ac-bg)]/70 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        {pct}% Pantry Match
                      </span>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {recipe.kcal} • {recipe.protein} • {recipe.time}
                      </span>
                    </div>
                    <h4 className="font-[family-name:var(--font-display)] text-sm font-extrabold text-foreground sm:text-base">
                      {recipe.title} ({recipe.tamil})
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Matched: <strong className="text-foreground">{matched.join(", ") || "Basic Spices"}</strong> •
                      Needs: <span className="font-semibold text-[var(--ac-deep)]">{recipe.bundleLabel}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onAskMascot(`How do I cook ${recipe.title}?`)}
                      className="gap-1 rounded-xl text-xs font-semibold"
                    >
                      <Sparkles className="size-3.5 text-[var(--ac)]" />
                      Steps
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleAddMissing(recipe)}
                      className="gap-1.5 rounded-xl bg-[var(--ac)] text-xs font-extrabold text-[var(--ac-ink)] hover:opacity-90"
                    >
                      <ShoppingBag className="size-3.5" />
                      Add Items
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
