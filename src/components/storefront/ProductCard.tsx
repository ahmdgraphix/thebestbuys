import { useState } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/lib/cart-context";
import { formatINR, type Product } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  index?: number;
  portionMultiplier?: 1 | 2 | 3;
  onSelectProduct: (product: Product) => void;
};

export function ProductCard({
  product,
  index = 0,
  portionMultiplier = 1,
  onSelectProduct,
}: ProductCardProps) {
  const { items, addItem, setQuantity, wishlist, toggleWishlist } = useStorefront();
  const [selectedCut, setSelectedCut] = useState<string>(product.cuts[0] ?? product.unit);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);

  const isScalable = product.category === "seafood" && !product.subCat.toLowerCase().includes("combo");
  const mult = isScalable ? portionMultiplier : 1;
  const displayPrice = product.basePrice * mult;
  const displayUnit = isScalable ? `${500 * mult}g Net Cleaned` : product.unit;

  const isFaved = wishlist.includes(product.id);
  const activeCartItem = items.find(
    (item) => item.productId === product.id && item.variant === selectedCut,
  );
  const activePhoto = product.gallery[photoIdx] ?? product.image;

  const handleAdd = () => {
    addItem(product, selectedCut, mult);
    toast.success(`Added ${product.name}`, {
      description: `${selectedCut} • ${displayUnit} • ${formatINR(displayPrice)}`,
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.34, delay: Math.min(index * 0.025, 0.18), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--ac-line)] bg-card shadow-2xs transition-shadow duration-200 hover:border-[var(--ac)] hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--ac-soft)]">
        {!imgLoaded && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--ac-soft)]">
            <div className="h-full w-full animate-pulse bg-gradient-to-r from-transparent via-white/45 to-transparent" />
          </div>
        )}
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="block size-full text-left focus:outline-none"
          aria-label={`View details for ${product.name}`}
        >
          <img
            src={activePhoto}
            alt={product.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              if (e.currentTarget.src !== product.fallbackImage) {
                e.currentTarget.src = product.fallbackImage;
              }
              setImgLoaded(true);
            }}
            className={cn(
              "size-full object-cover transition-all duration-300 group-hover:scale-105",
              imgLoaded ? "opacity-100" : "opacity-0",
            )}
          />
        </button>

        <Badge className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/95 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ac-deep)] shadow-xs backdrop-blur-xs">
          {product.badge}
        </Badge>

        <button
          type="button"
          onClick={() => {
            toggleWishlist(product.id);
            toast.success(isFaved ? "Removed from wishlist" : "Saved to wishlist");
          }}
          aria-label={isFaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs backdrop-blur-xs transition-transform hover:scale-110"
        >
          <Heart className={cn("size-4", isFaved && "fill-[#B42318] text-[#B42318]")} />
        </button>

        {product.gallery.length > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/35 px-2 py-1 backdrop-blur-xs">
            {product.gallery.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View photo ${idx + 1} of ${product.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoIdx(idx);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  idx === photoIdx ? "w-3.5 bg-white" : "w-1.5 bg-white/60",
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ac)]">
            {product.subCat}
          </p>
          <h3 className="mt-0.5 line-clamp-1 text-base font-bold text-foreground">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="text-left hover:text-[var(--ac)] focus:outline-none"
            >
              {product.name}
            </button>
          </h3>
          <p className="line-clamp-1 text-xs font-medium text-muted-foreground">{product.tamil}</p>
        </div>

        <p className="text-xs text-muted-foreground">
          {displayUnit} · {product.bone}
        </p>

        {product.cuts.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {product.cuts.slice(0, 3).map((cut) => {
              const isSelected = cut === selectedCut;
              return (
                <button
                  key={cut}
                  type="button"
                  onClick={() => setSelectedCut(cut)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    isSelected
                      ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                      : "border-[var(--ac-line)] bg-background text-muted-foreground hover:border-[var(--ac)] hover:text-foreground",
                  )}
                >
                  {cut}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div>
            <p className="text-lg font-bold text-foreground">{formatINR(displayPrice)}</p>
          </div>

          {activeCartItem ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--ac)] bg-[var(--ac-soft)] p-1">
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Decrease quantity of ${product.name}`}
                onClick={() => setQuantity(product.id, selectedCut, activeCartItem.quantity - 1)}
                className="size-7 rounded-full text-[var(--ac-deep)]"
              >
                <Minus className="size-3.5" />
              </Button>
              <span className="min-w-5 text-center text-xs font-bold text-foreground">
                {activeCartItem.quantity}
              </span>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Increase quantity of ${product.name}`}
                onClick={() => setQuantity(product.id, selectedCut, activeCartItem.quantity + 1)}
                className="size-7 rounded-full text-[var(--ac-deep)]"
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleAdd}
              className="gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-semibold text-[var(--ac-ink)] hover:opacity-90"
            >
              <ShoppingBag className="size-3.5" />
              Add
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
