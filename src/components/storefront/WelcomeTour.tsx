import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { boyMascot, brandLogo, girlMascot } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export const TOUR_STORAGE_KEY = "bestbuys:tour-done:v1";

type WelcomeTourProps = {
  open: boolean;
  onClose: () => void;
  onSelectDemoCategory?: () => void;
  onResetDemoCategory?: () => void;
};

type SpotlightRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const TOUR_STEPS = [
  {
    id: "welcome",
    host: "Kadal (Boy Mascot)",
    avatar: "boy" as const,
    title: "Vanakkam! Welcome to The Best Buys",
    body: "We bring 4:00 AM Kasimedu harbour-fresh seafood together with Joiz masalas, pickles, Graina oils, and Petros kitchen appliances!",
    targetId: null,
  },
  {
    id: "colors",
    host: "Joiz (Girl Mascot)",
    avatar: "girl" as const,
    title: "Sticky Color-Changing Categories",
    body: "Tap any category in this sticky menubar—Seafood, Pickles, Masalas, Oils, Drinks, or Petros Appliances—and watch the entire store re-color live!",
    targetId: "tour-categories",
  },
  {
    id: "scanner",
    host: "Kadal (Boy Mascot)",
    avatar: "boy" as const,
    title: "AI Camera & Gallery Fridge Scanner",
    body: "Click 'AI Fridge Scan' anytime to snap or upload a photo of your fridge. Our AI detects ingredients and recommends matching Tamil & coastal recipes!",
    targetId: "tour-scanner-btn",
  },
  {
    id: "search",
    host: "Joiz (Girl Mascot)",
    avatar: "girl" as const,
    title: "Search by English or Tamil Name",
    body: "Type Vanjaram, வஞ்சிரம், Chemmeen, Nandu, or Joiz Masala. Every card includes multi-photo previews, nutrition facts, and custom cuts.",
    targetId: "tour-search",
  },
  {
    id: "offers",
    host: "Kadal (Boy Mascot)",
    avatar: "boy" as const,
    title: "Offers, Marathon & Mascot Chat",
    body: "Apply coupons in 1 tap, track your 5-order Marathon gift path, and chat with Kadal & Joiz anytime for recipes—all saved in this browser!",
    targetId: "tour-offers",
  },
] as const;

export function WelcomeTour({
  open,
  onClose,
  onSelectDemoCategory,
  onResetDemoCategory,
}: WelcomeTourProps) {
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const current = TOUR_STEPS[step] ?? TOUR_STEPS[0];
  const isLast = step === TOUR_STEPS.length - 1;

  const updateSpotlight = useCallback(() => {
    if (!open || !current.targetId) {
      setRect(null);
      return;
    }
    const el = document.getElementById(current.targetId);
    if (!el) {
      setRect(null);
      return;
    }
    const box = el.getBoundingClientRect();
    const pad = 6;
    const left = Math.max(8, box.left - pad);
    const maxWidth = Math.max(40, window.innerWidth - left - 8);
    setRect({
      top: Math.max(4, box.top - pad),
      left,
      width: Math.min(maxWidth, box.width + pad * 2),
      height: box.height + pad * 2,
    });
  }, [open, current.targetId]);

  useEffect(() => {
    if (!open) return;
    if (step === 1 && onSelectDemoCategory) {
      onSelectDemoCategory();
    } else if (step === 2 && onResetDemoCategory) {
      onResetDemoCategory();
    }

    if (current.targetId) {
      const el = document.getElementById(current.targetId);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const timer = window.setTimeout(updateSpotlight, 240);
    window.addEventListener("resize", updateSpotlight);
    window.addEventListener("scroll", updateSpotlight, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateSpotlight);
      window.removeEventListener("scroll", updateSpotlight, true);
    };
  }, [open, step, current.targetId, updateSpotlight, onSelectDemoCategory, onResetDemoCategory]);

  const handleFinish = () => {
    window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
    setStep(0);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[85] pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-label="Best Buys Mascot Guided Tour"
        >
          {/* Dimmed backdrop when no element spotlighted */}
          {!rect && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleFinish}
              className="pointer-events-auto fixed inset-0 bg-[#0B3948]/70"
            />
          )}

          {/* Crystal-clear spotlight cutout around target */}
          {rect && (
            <>
              <div
                onClick={handleFinish}
                className="pointer-events-auto fixed inset-0 z-[86]"
              />
              <motion.div
                animate={{
                  top: rect.top,
                  left: rect.left,
                  width: rect.width,
                  height: rect.height,
                }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                style={{
                  boxShadow:
                    "0 0 0 4px var(--ac), 0 0 24px rgba(255, 90, 38, 0.5), 0 0 0 9999px rgba(11, 57, 72, 0.72)",
                }}
                className="pointer-events-none fixed z-[88] rounded-2xl"
              />
            </>
          )}

          {/* Floating Mascot Speech Card */}
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[92] flex justify-center px-4 sm:bottom-6">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="pointer-events-auto max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[var(--ac)] bg-card p-4 shadow-2xl sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--ac)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--ac-ink)]">
                    Step {step + 1} of {TOUR_STEPS.length}
                  </span>
                  <span className="text-xs font-bold text-muted-foreground">
                    Hosted by {current.host}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <img src={brandLogo} alt="Best Buys" className="h-7 w-auto object-contain" />
                  <button
                    type="button"
                    onClick={handleFinish}
                    aria-label="Close tour"
                    className="rounded-full p-1 text-muted-foreground hover:bg-muted"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3.5 flex items-start gap-3.5"
                >
                  <div className="flex shrink-0 flex-col items-center">
                    <motion.div
                      animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                      className="flex h-24 w-20 items-center justify-center bg-transparent"
                    >
                      <img
                        src={current.avatar === "boy" ? boyMascot : girlMascot}
                        alt={current.host}
                        className="size-full object-contain [filter:drop-shadow(0_12px_16px_rgba(14,43,51,0.34))_drop-shadow(0_3px_5px_rgba(14,43,51,0.2))]"
                      />
                    </motion.div>
                    <motion.span
                      aria-hidden="true"
                      animate={{ scaleX: [1, 0.8, 1], opacity: [0.55, 0.25, 0.55] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                      className="-mt-1 h-2 w-14 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.45)_0%,transparent_72%)] blur-[1.5px]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-foreground sm:text-lg">
                      {current.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {current.body}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-2 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  Skip Tour
                </button>

                <div className="flex items-center gap-1.5">
                  {TOUR_STEPS.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Step ${idx + 1}`}
                      onClick={() => setStep(idx)}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        idx === step ? "w-5 bg-[var(--ac)]" : "w-2 bg-border",
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className="gap-1 rounded-full text-xs font-bold"
                    >
                      <ArrowLeft className="size-3.5" />
                      Back
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (isLast) handleFinish();
                      else setStep((s) => s + 1);
                    }}
                    className="gap-1 rounded-full bg-[var(--ac)] px-4 text-xs font-extrabold text-[var(--ac-ink)] hover:opacity-90"
                  >
                    {isLast ? (
                      <>
                        Start Shopping
                        <Check className="size-3.5" />
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="size-3.5" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
