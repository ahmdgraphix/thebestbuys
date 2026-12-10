import { useState } from "react";
import { Check, Tag } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useStorefront } from "@/lib/cart-context";
import { storeCategories, type StoreCategory } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot } from "./AnimatedMascot";

type OffersSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function OffersSheet({ open, onOpenChange }: OffersSheetProps) {
  const { appliedOffers, toggleOffer, managedOffers } = useStorefront();
  const [tab, setTab] = useState<StoreCategory>("all");

  const visibleOffers =
    tab === "all"
      ? managedOffers
      : managedOffers.filter((o) => o.category === tab || o.category === "all");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <div aria-hidden="true" className="flex h-1.5 w-full shrink-0">
          <span className="flex-1 bg-[#C2410C]" />
          <span className="flex-1 bg-[#D99400]" />
          <span className="flex-1 bg-[#2F7D4F]" />
          <span className="flex-1 bg-[#1D4ED8]" />
          <span className="flex-1 bg-[#B42318]" />
        </div>

        <SheetHeader className="border-b border-border/70 px-5 py-4">
          <div className="flex items-center justify-between gap-2 pr-6">
            <div>
              <SheetTitle className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold">
                <Tag className="size-5 text-[var(--ac)]" />
                Coupons &amp; Offers
              </SheetTitle>
              <SheetDescription className="text-xs">
                Tap Apply to attach any deal directly to your Best Buys cart.
              </SheetDescription>
            </div>
            <AnimatedMascot character="girl" variant="sticker" mood="dance" size="sm" />
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {storeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setTab(cat.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                  tab === cat.id
                    ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {visibleOffers.map((offer, idx) => {
            const isApplied = appliedOffers.includes(offer.id);
            const catMeta = storeCategories.find((c) => c.id === offer.category) ?? storeCategories[0];

            return (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className={cn(
                  catMeta.themeClass,
                  "relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-[var(--ac)] p-4 text-[var(--ac-ink)] shadow-sm",
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-7 -top-8 size-28 rounded-full bg-white/15"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 right-12 size-20 rounded-full bg-white/10"
                />

                <div className="relative min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-90">
                    {catMeta.shortLabel}
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold leading-tight">{offer.big}</p>
                  <p className="mt-0.5 text-sm font-bold">{offer.title}</p>
                  <p className="text-xs opacity-90">{offer.desc}</p>
                  {offer.code && (
                    <span className="mt-2 inline-block rounded-lg border border-dashed border-current px-2.5 py-0.5 text-[11px] font-bold">
                      Code: {offer.code}
                    </span>
                  )}
                </div>

                <div className="relative shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      toggleOffer(offer.id);
                      toast.success(isApplied ? "Offer removed" : `Applied: ${offer.title}`);
                    }}
                    className={cn(
                      "rounded-full px-4 text-xs font-bold",
                      isApplied
                        ? "border-2 border-current bg-transparent text-[var(--ac-ink)] hover:bg-white/10"
                        : "bg-[var(--ac-ink)] text-[var(--ac)] hover:opacity-90",
                    )}
                  >
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="size-3.5" />
                        Applied
                      </span>
                    ) : (
                      "Apply"
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
