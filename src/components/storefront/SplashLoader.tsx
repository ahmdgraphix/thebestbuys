import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

import { useStorefront } from "@/lib/cart-context";
import { getFestivalTheme } from "@/lib/festival-events";
import { boyMascot, brandLogo, girlMascot, products } from "@/lib/storefront-data";

type SplashLoaderProps = {
  open: boolean;
  onDismiss: (skipTour?: boolean) => void;
};

const LOADING_PHASES = [
  "Syncing Kasimedu catch & inventory...",
  "Checking 0–2°C cold-chain freshness...",
  "Preparing recipes, pantry & kitchen deals...",
] as const;

export function SplashLoader({ open, onDismiss }: SplashLoaderProps) {
  const { adminState } = useStorefront();
  const activeFestival = getFestivalTheme(adminState.settings.activeEvent);
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setPhaseIndex(0);
    const p1 = window.setTimeout(() => setPhaseIndex(1), 650);
    const p2 = window.setTimeout(() => setPhaseIndex(2), 1300);
    const done = window.setTimeout(() => onDismiss(false), 2000);
    return () => {
      window.clearTimeout(p1);
      window.clearTimeout(p2);
      window.clearTimeout(done);
    };
  }, [open, onDismiss]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02, y: -10 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF9F2] via-white to-[#FFF0E2] p-6"
        >
          {/* Ambient Soft Radial Glows */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(230,74,25,0.16)_0%,rgba(19,111,120,0.08)_50%,transparent_75%)] blur-2xl"
            />
          </div>

          <button
            type="button"
            onClick={() => onDismiss(true)}
            className="absolute right-5 top-5 z-20 rounded-full border border-slate-200/90 bg-white/90 px-4 py-1.5 text-xs font-bold text-[#0E2B33] shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
          >
            Skip Intro →
          </button>

          <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
            {/* Mascots + Logo Choreographed Stage */}
            <div className="relative mb-6 flex items-end justify-center gap-4 sm:gap-7">
              {/* Kadal Mascot (Entrance separated cleanly from smooth sine float) */}
              <motion.div
                initial={{ opacity: 0, x: -28, scale: 0.88 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  className="w-20 sm:w-28"
                >
                  <img
                    src={boyMascot}
                    alt="Kadal — Best Buys Boy Mascot"
                    className="h-auto w-full object-contain [filter:drop-shadow(0_14px_18px_rgba(14,43,51,0.28))]"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.84, 1], opacity: [0.45, 0.24, 0.45] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  className="-mt-1 h-2 w-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.4)_0%,transparent_72%)] blur-[2px] sm:w-20"
                />
              </motion.div>

              {/* Center Brand Logo with Smooth Pulse Ring */}
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="relative mb-4 flex items-center justify-center sm:mb-6"
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.95, 1.18, 0.95], opacity: [0.4, 0.08, 0.4] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute size-32 rounded-full border border-[#E64A19]/25 bg-[#FFEADB]/40 sm:size-40"
                />
                <img
                  src={brandLogo}
                  alt="Best Buys Official Logo"
                  className="relative z-10 w-32 object-contain [filter:drop-shadow(0_10px_18px_rgba(230,74,25,0.22))] sm:w-44"
                />
              </motion.div>

              {/* Joiz Mascot */}
              <motion.div
                initial={{ opacity: 0, x: 28, scale: 0.88 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
                  className="w-20 sm:w-28"
                >
                  <img
                    src={girlMascot}
                    alt="Joiz — Best Buys Girl Mascot"
                    className="h-auto w-full object-contain [filter:drop-shadow(0_14px_18px_rgba(14,43,51,0.28))]"
                  />
                </motion.div>
                <motion.span
                  aria-hidden="true"
                  animate={{ scaleX: [1, 0.84, 1], opacity: [0.45, 0.24, 0.45] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
                  className="-mt-1 h-2 w-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.4)_0%,transparent_72%)] blur-[2px] sm:w-20"
                />
              </motion.div>
            </div>

            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12 }}
              className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFEADB] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C]"
            >
              {activeFestival.id !== "default"
                ? `${activeFestival.emoji} ${activeFestival.name}`
                : "Chennai Fresh Catch & Kitchen Mart"}
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#0E2B33] sm:text-2xl"
            >
              Fresh from the Coast to Your Kitchen
            </motion.h2>

            {/* Clear GPU-Accelerated Progress Bar */}
            <div className="mt-5 w-64 sm:w-80">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 p-0.5 shadow-inner">
                <motion.div
                  initial={{ scaleX: 0.08 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#CF450D] via-[#E64A19] to-[#FF7043]"
                />
              </div>

              {/* Clean Rotating Status Line */}
              <div className="mt-2.5 flex h-5 items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={phaseIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="text-xs font-semibold text-slate-600"
                  >
                    {LOADING_PHASES[phaseIndex] ?? LOADING_PHASES[0]} ({products.length} items)
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
