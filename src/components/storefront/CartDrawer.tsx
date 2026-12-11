import { useState } from "react";
import { CheckCircle2, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, UserCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useOptionalAuth } from "@/lib/auth-context";
import { useStorefront, type StoreOrder } from "@/lib/cart-context";
import { deliverySlots, formatINR, paymentMethods } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot } from "./AnimatedMascot";

type CartDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenOffers: () => void;
  onOpenOrders: () => void;
};

const FREE_DELIVERY_THRESHOLD = 999;

export function CartDrawer({
  open,
  onOpenChange,
  onOpenOffers,
  onOpenOrders,
}: CartDrawerProps) {
  const auth = useOptionalAuth();
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    appliedOffers,
    deliveryLocation,
    setQuantity,
    removeItem,
    clearCart,
    placeDemoOrder,
    adminState,
  } = useStorefront();

  const [selectedSlot, setSelectedSlot] = useState<string>(deliverySlots[0]);
  const [selectedPay, setSelectedPay] = useState<string>(paymentMethods[0].label);
  const [placedOrder, setPlacedOrder] = useState<StoreOrder | null>(null);

  const freeThreshold = adminState.settings.freeDeliveryThreshold || FREE_DELIVERY_THRESHOLD;
  const amountToFreeDelivery = Math.max(0, freeThreshold - subtotal);
  const deliveryProgress = Math.min(100, Math.round((subtotal / Math.max(1, freeThreshold)) * 100));
  const deliveryFee = subtotal === 0 || subtotal >= freeThreshold ? 0 : 49;
  const finalTotal = Math.max(0, subtotal + deliveryFee - discountAmount);
  const advanceRequired = finalTotal >= 5000;

  const handlePlaceDemoOrder = () => {
    const order = placeDemoOrder(selectedSlot, selectedPay);
    setPlacedOrder(order);
    toast.success(`Demo Order #${order.id} placed!`, {
      description: `${order.summary} • ${formatINR(order.total)}`,
    });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) setPlacedOrder(null);
        onOpenChange(next);
      }}
    >
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="border-b border-border/70 pb-4">
          <SheetTitle className="flex items-center justify-between gap-2 pr-6 font-[family-name:var(--font-display)] text-xl font-bold">
            <span className="flex items-center gap-2">
              <ShoppingBag className="size-5 text-[var(--ac)]" />
              Your Best Buys Cart
              <span className="rounded-full bg-[var(--ac-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ac-deep)]">
                {itemCount}
              </span>
            </span>
            <AnimatedMascot character="both" variant="badge" mood="bounce" size="xs" />
          </SheetTitle>
          <SheetDescription className="text-xs">
            Delivering to <strong className="text-foreground">{deliveryLocation}</strong> • Saved in
            this browser
          </SheetDescription>

          {subtotal > 0 && !placedOrder && (
            <div className="mt-2 rounded-xl bg-[var(--ac-soft)]/70 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Truck className="size-4 text-[var(--ac)]" />
                {amountToFreeDelivery === 0 ? (
                  <span>You unlocked Free Chennai Delivery!</span>
                ) : (
                  <span>Add {formatINR(amountToFreeDelivery)} more for Free Chennai Delivery</span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full bg-[var(--ac)] transition-all duration-300"
                  style={{ width: `${deliveryProgress}%` }}
                />
              </div>
            </div>
          )}
        </SheetHeader>

        {placedOrder ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-[var(--ac)] text-[var(--ac-ink)]">
              <CheckCircle2 className="size-8" />
            </div>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-foreground">
              Order Placed!
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Order #{placedOrder.id} • {placedOrder.summary}
            </p>
            {placedOrder.total >= 2000 && (
              <p className="mt-3 rounded-full bg-[var(--ac-soft)] px-3 py-1 text-xs font-bold text-[var(--ac-deep)]">
                Counted toward your Best Buys Marathon!
              </p>
            )}
            <div className="mt-6 flex w-full flex-col gap-2">
              <Button
                type="button"
                onClick={() => {
                  setPlacedOrder(null);
                  onOpenChange(false);
                  onOpenOrders();
                }}
                className="rounded-full bg-[var(--ac)] text-xs font-bold text-[var(--ac-ink)]"
              >
                Track Order &amp; Marathon
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPlacedOrder(null);
                  onOpenChange(false);
                }}
                className="rounded-full text-xs font-semibold"
              >
                Keep Shopping
              </Button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <AnimatedMascot
              character="both"
              variant="chibi-bubble"
              mood="wave"
              size="lg"
              speech="Ready to pack!"
            />
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
              Your cart is empty
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Add fresh Chennai seafood, Joiz pickles, Graina oils, or a 1-tap recipe bundle to get
              started.
            </p>
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-5 rounded-full bg-[var(--ac)] px-6 text-xs font-semibold text-[var(--ac-ink)]"
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto py-4 pr-1">
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.productId}:${item.variant}`}
                    className="flex gap-3 rounded-2xl border border-border/80 bg-card p-3"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      onError={(e) => {
                        e.currentTarget.src = item.product.fallbackImage;
                      }}
                      className="size-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {item.product.name}
                          </p>
                          <p className="truncate text-[11px] font-medium text-muted-foreground">
                            {item.variant}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variant)}
                          aria-label={`Remove ${item.product.name}`}
                          className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1 rounded-full border border-border px-1.5 py-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.product.name} quantity`}
                            onClick={() =>
                              setQuantity(item.productId, item.variant, item.quantity - 1)
                            }
                            className="rounded-full p-1 hover:bg-muted"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="min-w-5 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.product.name} quantity`}
                            onClick={() =>
                              setQuantity(item.productId, item.variant, item.quantity + 1)
                            }
                            className="rounded-full p-1 hover:bg-muted"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-foreground">
                          {formatINR(item.lineTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Google Customer Account */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 text-xs">
                {auth?.customerUser ? (
                  <div className="flex min-w-0 items-center gap-2">
                    <UserCircle2 className="size-4 shrink-0 text-[var(--ac)]" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">{auth.customerUser.fullName}</p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {auth.customerUser.email} • Synced to Supabase
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <UserCircle2 className="size-4 text-[var(--ac)]" />
                      Save order to your Google profile
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        if (!auth) return;
                        const res = await auth.signInWithGoogle();
                        if (!res.ok) toast.error(res.error ?? "Google login requires Supabase key");
                      }}
                      className="h-7 shrink-0 rounded-full text-[11px] font-bold"
                    >
                      Sign in Google
                    </Button>
                  </>
                )}
              </div>

              {/* Delivery Slot */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-foreground">Delivery Slot</p>
                <div className="flex flex-wrap gap-1.5">
                  {deliverySlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                        selectedSlot === slot
                          ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                          : "border-border bg-card text-foreground",
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Offers Link */}
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenOffers();
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-3 text-xs font-semibold hover:border-[var(--ac)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Tag className="size-4 text-[var(--ac)]" />
                  {appliedOffers.length > 0
                    ? `${appliedOffers.length} offer${appliedOffers.length > 1 ? "s" : ""} attached`
                    : "Apply coupons & offers"}
                </span>
                <span className="text-[var(--ac)]">View Offers →</span>
              </button>

              {advanceRequired && (
                <div className="rounded-2xl border border-[var(--ac)] bg-[var(--ac-soft)] p-3 text-xs">
                  <p className="font-bold text-[var(--ac-deep)]">50% Advance Payment Required</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Orders above ₹5,000 require {formatINR(Math.round(finalTotal / 2))} now and{" "}
                    {formatINR(Math.round(finalTotal / 2))} on delivery.
                  </p>
                </div>
              )}

              {/* Payment Method */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-foreground">Payment Preference</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {paymentMethods
                    .filter((m) => !(advanceRequired && m.id === "cod"))
                    .map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedPay(method.label)}
                        className={cn(
                          "rounded-xl border p-2 text-left text-xs transition-colors",
                          selectedPay === method.label
                            ? "border-[var(--ac)] bg-[var(--ac-soft)]/60 font-bold text-[var(--ac-deep)]"
                            : "border-border bg-card text-foreground",
                        )}
                      >
                        {method.label}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <SheetFooter className="block border-t border-border/70 pt-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Chennai Delivery</span>
                  <span className="font-semibold text-foreground">
                    {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#2F7D4F]">
                    <span>Offers Discount</span>
                    <span className="font-bold">−{formatINR(discountAmount)}</span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between text-sm font-bold text-foreground">
                  <span>Estimated Total</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    clearCart();
                    toast.info("Cart cleared");
                  }}
                  className="rounded-full text-xs font-semibold"
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  onClick={handlePlaceDemoOrder}
                  className="flex-1 rounded-full bg-[var(--ac)] text-xs font-semibold text-[var(--ac-ink)] hover:opacity-90"
                >
                  {advanceRequired
                    ? `Pay 50% Advance • ${formatINR(Math.round(finalTotal / 2))}`
                    : `Place Demo Order • ${formatINR(finalTotal)}`}
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
