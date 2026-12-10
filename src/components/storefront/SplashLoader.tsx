import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

import { boyMascot, brandLogo, girlMascot, products } from "@/lib/storefront-data";
import { AnimatedMascot, MascotLoadingSpinner } from "./AnimatedMascot";

type SplashLoaderProps = {
  open: boolean;
  onDismiss: (skipTour?: boolean) => void;
};

export function SplashLoader({ open, onDismiss }: SplashLoaderProps) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      onDismiss(false);
    }, 1900);
    return () => window.clearTimeout(timer);
  }, [open, onDismiss]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF9F2] via-white to-[#FFF1E6] p-6"
        >
          <button
            type="button"
            onClick={() => onDismiss(true)}
            className="absolute right-5 top-5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-[#0E2B33] shadow-xs hover:bg-slate-50"
          >
            Skip Intro →
          </button>

          <div className="pointer-events-none absolute left-8 top-16 hidden sm:block">
            <AnimatedMascot character="boy" variant="sticker" mood="wave" size="md" speech="Fresh catch!" />
          </div>
          <div className="pointer-events-none absolute bottom-12 right-8 hidden sm:block">
            <AnimatedMascot character="girl" variant="chibi-bubble" mood="bounce" size="md" speech="Spices ready!" />
          </div>

          <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
            <div className="mb-4 flex items-end justify-center gap-3 sm:gap-5">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0, x: -40, y: 20, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: [0, -10, 0],
                    rotate: [-3, 3, -3],
                    scale: 1,
                  }}
                  transition={{
                    opacity: { duration: 0.35 },
                    x: { type: "spring", stiffness: 260, damping: 20, delay: 0.08 },
                    y: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                  }}
                  className="w-24 bg-transparent sm:w-32"
                >
                  <img
                    src={boyMascot}
                    alt="Kadal — Best Buys Boy Mascot"
                    className="h-auto w-full object-contain [filter:drop-shadow(0_16px_22px_rgba(14,43,51,0.34))_drop-shadow(0_4px_8px_rgba(14,43,51,0.22))]"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.78, 1], opacity: [0.55, 0.25, 0.55] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="-mt-1 h-2.5 w-20 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.45)_0%,transparent_72%)] blur-[2px] sm:w-24"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -6 }}
                animate={{ opacity: 1, scale: [1, 1.04, 1], rotate: [0, -2, 2, 0] }}
                transition={{
                  opacity: { duration: 0.3 },
                  scale: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
                }}
                className="mb-4 w-36 bg-transparent sm:mb-6 sm:w-48"
              >
                <img
                  src={brandLogo}
                  alt="Best Buys Official Logo"
                  className="h-auto w-full object-contain [filter:drop-shadow(0_10px_18px_rgba(230,74,25,0.28))]"
                />
              </motion.div>

              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0, x: 40, y: 20, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: [0, -10, 0],
                    rotate: [3, -3, 3],
                    scale: 1,
                  }}
                  transition={{
                    opacity: { duration: 0.35 },
                    x: { type: "spring", stiffness: 260, damping: 20, delay: 0.16 },
                    y: { duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.35 },
                    rotate: { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.35 },
                  }}
                  className="w-24 bg-transparent sm:w-32"
                >
                  <img
                    src={girlMascot}
                    alt="Joiz — Best Buys Girl Mascot"
                    className="h-auto w-full object-contain [filter:drop-shadow(0_16px_22px_rgba(14,43,51,0.34))_drop-shadow(0_4px_8px_rgba(14,43,51,0.22))]"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.78, 1], opacity: [0.55, 0.25, 0.55] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.35 }}
                  className="-mt-1 h-2.5 w-20 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.45)_0%,transparent_72%)] blur-[2px] sm:w-24"
                />
              </div>
            </div>

            <span className="mb-2 inline-flex items-center rounded-full bg-[#FFEADB] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#C2410C]">
              Chennai Fresh Catch &amp; Petros Kitchen Mart
            </span>

            <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#0E2B33] sm:text-2xl">
              Chilling Today&apos;s Catch &amp; Prepping Your Kitchen...
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Loading all {products.length} verified products from The Best Buys &amp; Petros Global Exim
            </p>

            <div className="mt-5 h-2.5 w-64 overflow-hidden rounded-full bg-slate-200/80 p-0.5 shadow-inner sm:w-80">
              <motion.div
                initial={{ width: "8%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#E64A19] to-[#FF7043]"
              />
            </div>

            <MascotLoadingSpinner
              compact
              label="Kadal & Joiz are packing your ice box..."
              className="mt-3"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
