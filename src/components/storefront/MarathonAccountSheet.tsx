import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Award, Check, Globe, Heart, Package, Settings, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useStorefront } from "@/lib/cart-context";
import { formatINR, getProductById, storeLanguages, type Product } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot } from "./AnimatedMascot";

type MarathonAccountSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectProduct: (product: Product) => void;
  onReplayTour: () => void;
};

const MAR_FRAC = [0, 15, 42.5, 67.5, 90, 100];
const MAR_PTS = [
  { x: 222, y: 91, reward: "" },
  { x: 85, y: 205, reward: "Free delivery" },
  { x: 235, y: 315, reward: "" },
  { x: 87, y: 409, reward: "₹150 coupon" },
  { x: 90, y: 480, reward: "Gift: Joiz Spice Box" },
] as const;

export function MarathonAccountSheet({
  open,
  onOpenChange,
  onSelectProduct,
  onReplayTour,
}: MarathonAccountSheetProps) {
  const { marathonCount, orders, wishlist, language, setLanguage } = useStorefront();
  const [tab, setTab] = useState<"marathon" | "orders" | "wishlist">("marathon");

  const marDone = Math.max(0, Math.min(5, marathonCount));
  const savedProducts = wishlist.flatMap((id) => {
    const p = getProductById(id);
    return p ? [p] : [];
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/70 px-5 py-4">
          <div className="flex items-center justify-between gap-2 pr-6">
            <div>
              <SheetTitle className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold">
                <Trophy className="size-5 text-[var(--ac)]" />
                Rewards, Orders &amp; Saved
              </SheetTitle>
              <SheetDescription className="text-xs">
                Every 5 orders of ₹2,000+ unlocks a free Best Buys coastal gift.
              </SheetDescription>
            </div>
            <AnimatedMascot character="both" variant="pill" mood="bounce" size="xs" />
          </div>

          <div className="mt-3 flex gap-1.5">
            {[
              { id: "marathon" as const, label: "Marathon", icon: Award },
              { id: "orders" as const, label: `Orders (${orders.length})`, icon: Package },
              { id: "wishlist" as const, label: `Saved (${savedProducts.length})`, icon: Heart },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold transition-colors",
                    tab === item.id
                      ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                      : "border-border bg-card text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === "marathon" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--ac)] p-4 text-[var(--ac-ink)]">
                <div>
                  <p className="text-xs opacity-90">
                    {marDone >= 5 ? "Gift unlocked!" : `${5 - marDone} more orders to your gift`}
                  </p>
                  <p className="text-2xl font-extrabold">
                    {marDone >= 5 ? "Gift Unlocked" : `${marDone} of 5 orders`}
                  </p>
                </div>
                <span className="max-w-[120px] text-right text-[11px] font-semibold opacity-90">
                  Orders ₹2,000+ count automatically
                </span>
              </div>

              <div className="relative mx-auto h-[500px] w-[320px] rounded-3xl border border-border/80 bg-card p-2">
                <svg width="300" height="485" viewBox="0 0 320 520" fill="none" aria-hidden="true">
                  <path
                    d="M60 40 C 260 40, 260 140, 160 150 C 60 160, 60 250, 160 260 C 260 270, 260 360, 160 370 C 90 378, 60 430, 90 480"
                    pathLength={100}
                    stroke="var(--ac-line)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M60 40 C 260 40, 260 140, 160 150 C 60 160, 60 250, 160 260 C 260 270, 260 360, 160 370 C 90 378, 60 430, 90 480"
                    pathLength={100}
                    stroke="var(--ac)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${MAR_FRAC[marDone] ?? 0} 100`}
                  />
                </svg>

                {MAR_PTS.map((pt, i) => {
                  const done = i < marDone;
                  const next = i === marDone;
                  const leftLabel = i === 0 || i === 2;
                  return (
                    <div
                      key={i}
                      style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <span
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-sm",
                          done
                            ? "border-white bg-[var(--ac)] text-[var(--ac-ink)]"
                            : next
                              ? "border-[var(--ac)] bg-white text-[var(--ac-deep)]"
                              : "border-border bg-white text-muted-foreground",
                        )}
                      >
                        {done ? <Check className="size-4" /> : i + 1}
                      </span>
                      <div
                        className={cn(
                          "absolute top-1/2 w-28 -translate-y-1/2 text-[11px]",
                          leftLabel ? "right-10 text-right" : "left-10 text-left",
                        )}
                      >
                        <p className="font-bold text-foreground">
                          {i === 4 ? "Order 5: Gift" : `Order ${i + 1}`}
                        </p>
                        {pt.reward && <p className="text-muted-foreground">{pt.reward}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Globe className="size-3.5 text-[var(--ac)]" />
                  Preferred Language
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {storeLanguages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        language === lang
                          ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                          : "border-border bg-background text-foreground",
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  onReplayTour();
                }}
                className="w-full rounded-full text-xs font-semibold"
              >
                Replay First-Time Visitor Tour
              </Button>
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                  <p className="text-sm font-bold text-foreground">No demo orders yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Place a demo order from your Cart to see live tracking and advance your Marathon!
                  </p>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="space-y-2 rounded-2xl border border-border bg-card p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">Order #{ord.id}</span>
                      <Badge variant="secondary" className="rounded-full text-[11px] font-bold">
                        Order Placed
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">{ord.summary}</p>
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>{ord.paymentMethod}</span>
                      <span>{formatINR(ord.total)}</span>
                    </div>
                    {ord.advanceRequired && (
                      <p className="rounded-lg bg-[var(--ac-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ac-deep)]">
                        50% advance ({formatINR(Math.round(ord.total / 2))}) • Balance on delivery
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "wishlist" && (
            <div className="space-y-3">
              {savedProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                  <p className="text-sm font-bold text-foreground">No saved items yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tap the heart icon on any product to save it here.
                  </p>
                </div>
              ) : (
                savedProducts.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onSelectProduct(prod);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left transition-colors hover:border-[var(--ac)]"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      onError={(e) => {
                        e.currentTarget.src = prod.fallbackImage;
                      }}
                      className="size-14 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-foreground">{prod.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatINR(prod.basePrice)} • {prod.unit}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border/70 bg-muted/35 px-5 py-3">
          <Link
            to="/admin"
            onClick={() => onOpenChange(false)}
            className="flex items-center justify-between rounded-xl border border-[var(--ac-line)] bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-[var(--ac)] hover:text-[var(--ac)]"
          >
            <span className="inline-flex items-center gap-2">
              <Settings className="size-3.5 text-[var(--ac)]" />
              Store Admin Portal
            </span>
            <span>Open →</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
