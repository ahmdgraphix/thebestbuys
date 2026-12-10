import { useEffect, useState } from "react";
import { ChefHat, Heart, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useStorefront } from "@/lib/cart-context";
import {
  formatINR,
  getRelatedProducts,
  getRelatedRecipesForProduct,
  type Product,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type ProductDetailDialogProps = {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAskMascot: (prompt: string) => void;
};

export function ProductDetailDialog({
  product,
  onClose,
  onSelectProduct,
  onAskMascot,
}: ProductDetailDialogProps) {
  const { addItem, wishlist, toggleWishlist } = useStorefront();
  const [selectedCut, setSelectedCut] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedCut(product.cuts[0] ?? product.unit);
      setQuantity(1);
      setPhotoIdx(0);
    }
  }, [product]);

  if (!product) {
    return null;
  }

  const relatedRecipes = getRelatedRecipesForProduct(product.id);
  const relatedProducts = getRelatedProducts(product, 3);
  const chosenVariant = selectedCut || product.cuts[0] || product.unit;
  const isFaved = wishlist.includes(product.id);
  const activePhoto = product.gallery[photoIdx] ?? product.image;

  const handleAddToCart = () => {
    addItem(product, chosenVariant, quantity);
    toast.success(`Added ${quantity} × ${product.name}`, {
      description: `${chosenVariant} • ${formatINR(product.basePrice * quantity)}`,
    });
  };

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] w-[calc(100vw-24px)] max-w-3xl overflow-y-auto p-0 sm:rounded-3xl">
        <div className="grid md:grid-cols-12">
          <div className="flex flex-col justify-between gap-4 bg-[var(--ac-soft)]/45 p-5 sm:p-6 md:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <Badge className="rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-foreground shadow-xs">
                {product.badge}
              </Badge>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="inline-flex size-9 items-center justify-center rounded-full bg-background/95 shadow-xs transition-transform hover:scale-105"
              >
                <Heart className={cn("size-4", isFaved && "fill-[#B42318] text-[#B42318]")} />
              </button>
            </div>

            <div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-2xl bg-white/80 p-3 shadow-2xs sm:h-72">
              <img
                src={activePhoto}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = product.fallbackImage;
                }}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            </div>

            {product.gallery.length > 1 ? (
              <div className="flex items-center justify-center gap-2">
                {product.gallery.map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Photo ${idx + 1}`}
                    onClick={() => setPhotoIdx(idx)}
                    className={cn(
                      "size-11 overflow-hidden rounded-xl border-2 bg-white p-0.5 transition-all",
                      idx === photoIdx
                        ? "border-[var(--ac)] shadow-xs"
                        : "border-transparent opacity-65 hover:opacity-100",
                    )}
                  >
                    <img
                      src={thumb}
                      alt={`${product.name} view ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = product.fallbackImage;
                      }}
                      className="size-full rounded-lg object-contain"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div />
            )}
          </div>

          <div className="flex flex-col p-6 md:col-span-7">
            <DialogHeader className="text-left">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ac)]">
                {product.subCat}
              </span>
              <DialogTitle className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-foreground">
                {product.name}
              </DialogTitle>
              <DialogDescription className="text-sm font-medium text-muted-foreground">
                {product.tamil} • {product.unit}
              </DialogDescription>
              {product.localAlias && (
                <p className="mt-1 text-xs font-medium text-[var(--ac-deep)]">
                  Also called: {product.localAlias}
                </p>
              )}
            </DialogHeader>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {formatINR(product.basePrice)}
              </span>
              <span className="text-xs text-muted-foreground">Inclusive of cleaning &amp; prep</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl bg-[var(--ac-soft)]/70 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {product.category === "appliances" ? "Power / Filter" : "Protein"}
                </p>
                <p className="mt-0.5 text-xs font-bold text-foreground">{product.protein}</p>
              </div>
              <div className="rounded-xl bg-[var(--ac-soft)]/70 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {product.category === "appliances" ? "Control" : "Omega-3"}
                </p>
                <p className="mt-0.5 text-xs font-bold text-foreground">{product.omega3}</p>
              </div>
              <div className="rounded-xl bg-[var(--ac-soft)]/70 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {product.category === "appliances" ? "Safety" : "Energy"}
                </p>
                <p className="mt-0.5 text-xs font-bold text-foreground">{product.kcal}</p>
              </div>
              <div className="rounded-xl bg-[var(--ac-soft)]/70 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {product.category === "appliances" ? "Warranty" : "Prep / Cut"}
                </p>
                <p className="mt-0.5 text-xs font-bold text-foreground">{product.bone}</p>
              </div>
            </div>

            {product.cuts.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold text-foreground">Choose cut / pack:</p>
                <div className="flex flex-wrap gap-2">
                  {product.cuts.map((cut) => (
                    <button
                      key={cut}
                      type="button"
                      onClick={() => setSelectedCut(cut)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        chosenVariant === cut
                          ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                          : "border-border bg-background text-foreground hover:border-[var(--ac)]",
                      )}
                    >
                      {cut}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2 py-1">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="size-7 rounded-full"
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="min-w-6 text-center text-sm font-bold">{quantity}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="size-7 rounded-full"
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>

              <Button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 gap-2 rounded-full bg-[var(--ac)] px-5 font-semibold text-[var(--ac-ink)] hover:opacity-90"
              >
                <ShoppingBag className="size-4" />
                Add to Cart • {formatINR(product.basePrice * quantity)}
              </Button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-muted/70 p-3">
              <div className="flex items-center gap-2 text-xs">
                <ChefHat className="size-4 shrink-0 text-[var(--ac)]" />
                <span>
                  Best for: <strong className="text-foreground">{product.dish}</strong>
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  onClose();
                  onAskMascot(`How do I cook ${product.dish} with ${product.name}?`);
                }}
                className="shrink-0 gap-1 text-xs font-semibold text-[var(--ac)]"
              >
                <Sparkles className="size-3.5" />
                Ask Mascots
              </Button>
            </div>

            {(relatedRecipes.length > 0 || relatedProducts.length > 0) && (
              <>
                <Separator className="my-5" />
                {relatedRecipes.length > 0 && (
                  <div className="mb-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Featured in Recipe Bundles
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {relatedRecipes.map((recipe) => (
                        <button
                          key={recipe.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onAskMascot(`Tell me the recipe for ${recipe.title}`);
                          }}
                          className="rounded-xl border border-border bg-[var(--ac-soft)]/50 px-3 py-1.5 text-xs font-semibold text-foreground hover:border-[var(--ac)]"
                        >
                          {recipe.title} ({recipe.time})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {relatedProducts.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      You may also like
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {relatedProducts.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectProduct(rel)}
                          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-[var(--ac)]"
                        >
                          <img
                            src={rel.image}
                            alt={rel.name}
                            onError={(e) => {
                              e.currentTarget.src = rel.fallbackImage;
                            }}
                            className="h-16 w-full object-cover"
                          />
                          <div className="p-2">
                            <p className="line-clamp-1 text-[11px] font-bold text-foreground">
                              {rel.name}
                            </p>
                            <p className="text-[11px] font-semibold text-[var(--ac)]">
                              {formatINR(rel.basePrice)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
