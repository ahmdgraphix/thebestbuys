import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";

import { boyMascot, girlMascot, petrosRoboMascot } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export type MascotCharacter = "boy" | "girl" | "both";

export type MascotStyleVariant =
  | "card"
  | "badge"
  | "sticker"
  | "pill"
  | "loader"
  | "chibi-bubble";

export type MascotAnimationMood =
  | "bounce"
  | "float"
  | "wave"
  | "dance"
  | "peek"
  | "orbit";

type AnimatedMascotProps = {
  character?: MascotCharacter;
  variant?: MascotStyleVariant;
  mood?: MascotAnimationMood;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  speech?: string;
  label?: string;
  className?: string;
  onClick?: () => void;
};

const SIZE_MAP = {
  xs: "h-7 w-7",
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-20 w-20",
  xl: "h-28 w-28",
} as const;

function getMotionVariants(mood: MascotAnimationMood, delayOffset = 0) {
  switch (mood) {
    case "bounce":
      return {
        animate: {
          y: [0, -8, 0],
          scaleY: [1, 1.05, 0.96, 1],
          scaleX: [1, 0.97, 1.04, 1],
        },
        transition: {
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
    case "wave":
      return {
        animate: {
          rotate: [-6, 6, -6],
          y: [0, -4, 0],
        },
        transition: {
          duration: 2.2,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
    case "dance":
      return {
        animate: {
          y: [0, -10, 0, -6, 0],
          rotate: [-5, 5, -4, 4, 0],
          scale: [1, 1.06, 1, 1.04, 1],
        },
        transition: {
          duration: 2.0,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
    case "peek":
      return {
        initial: { y: 10, opacity: 1, rotate: -4 },
        whileHover: { y: -6, rotate: 5, scale: 1.08 },
        animate: { y: [0, -3, 0], rotate: [-2, 2, -2] },
        transition: {
          duration: 2.8,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
    case "orbit":
      return {
        animate: {
          y: [0, -6, 0],
          rotate: [-3, 3, -3],
          scale: [0.98, 1.04, 0.98],
        },
        transition: {
          duration: 1.8,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
    case "float":
    default:
      return {
        animate: {
          y: [0, -7, 0],
          rotate: [-2, 2, -2],
        },
        transition: {
          duration: 3.1,
          repeat: Infinity,
          ease: "easeInOut" as const,
          delay: delayOffset,
        },
      };
  }
}

function MascotAvatar({
  who,
  sizeClass,
  variant,
  mood,
  delayOffset = 0,
}: {
  who: "boy" | "girl";
  sizeClass: string;
  variant: MascotStyleVariant;
  mood: MascotAnimationMood;
  delayOffset?: number;
}) {
  const src = who === "boy" ? boyMascot : girlMascot;
  const alt = who === "boy" ? "Kadal Mascot" : "Joiz Mascot";
  const motionProps = getMotionVariants(mood, delayOffset);

  const frameClass =
    variant === "card"
      ? "bg-transparent [filter:drop-shadow(0_14px_18px_rgba(14,43,51,0.32))_drop-shadow(0_4px_6px_rgba(14,43,51,0.18))]"
      : variant === "sticker"
        ? "bg-transparent [filter:drop-shadow(0_10px_14px_rgba(14,43,51,0.34))_drop-shadow(0_2px_4px_rgba(14,43,51,0.2))]"
        : variant === "loader"
          ? "bg-transparent [filter:drop-shadow(0_10px_14px_rgba(230,74,25,0.28))_drop-shadow(0_3px_6px_rgba(14,43,51,0.24))]"
          : variant === "pill"
            ? "bg-transparent [filter:drop-shadow(0_6px_10px_rgba(14,43,51,0.28))]"
            : variant === "chibi-bubble"
              ? "bg-transparent [filter:drop-shadow(0_12px_16px_rgba(14,43,51,0.32))_drop-shadow(0_3px_5px_rgba(14,43,51,0.18))]"
              : "bg-transparent [filter:drop-shadow(0_6px_8px_rgba(14,43,51,0.28))]";

  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        {...motionProps}
        whileHover={{ scale: 1.14, rotate: who === "boy" ? -6 : 6 }}
        whileTap={{ scale: 0.94 }}
        className={cn("relative z-10 shrink-0", sizeClass, frameClass)}
      >
        {variant === "loader" && (
          <motion.span
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-dashed border-[var(--bb-primary)]/70"
          />
        )}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain object-center"
        />
        {variant === "badge" && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white",
              who === "boy" ? "bg-sky-500" : "bg-rose-500",
            )}
          />
        )}
      </motion.div>
      <motion.span
        aria-hidden="true"
        animate={{ scaleX: [1, 0.82, 1], opacity: [0.55, 0.28, 0.55] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: delayOffset }}
        className="pointer-events-none -mt-1 h-1.5 w-[72%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,43,51,0.42)_0%,transparent_72%)] blur-[1px]"
      />
    </div>
  );
}

export function AnimatedMascot({
  character = "both",
  variant = "badge",
  mood = "float",
  size = "md",
  speech,
  label,
  className,
  onClick,
}: AnimatedMascotProps) {
  const sizeClass = SIZE_MAP[size];

  const content = (
    <div
      className={cn(
        "relative inline-flex items-center gap-2",
        variant === "pill" &&
          "rounded-full border border-[var(--bb-primary)]/20 bg-white/95 px-2.5 py-1 shadow-xs backdrop-blur-xs",
        variant === "chibi-bubble" && "flex-col items-center gap-1.5",
        onClick && "cursor-pointer",
        className,
      )}
    >
      {speech && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="relative rounded-xl border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0E2B33] shadow-sm"
        >
          {speech}
        </motion.div>
      )}

      <div
        className={cn(
          "relative flex items-center",
          character === "both" ? "-space-x-2.5" : "",
        )}
      >
        {(character === "boy" || character === "both") && (
          <MascotAvatar
            who="boy"
            sizeClass={sizeClass}
            variant={variant}
            mood={mood}
            delayOffset={0}
          />
        )}
        {(character === "girl" || character === "both") && (
          <MascotAvatar
            who="girl"
            sizeClass={sizeClass}
            variant={variant}
            mood={mood}
            delayOffset={0.35}
          />
        )}
      </div>

      {label && (
        <span className="text-xs font-extrabold tracking-tight text-[#0E2B33]">
          {label}
        </span>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex text-left focus:outline-none"
      >
        {content}
      </button>
    );
  }

  return content;
}

/**
 * Reusable animated loading spinner featuring both mascots orbiting/bouncing.
 */
export function MascotLoadingSpinner({
  label = "Loading fresh catch...",
  compact = false,
  className,
}: {
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        compact ? "py-3" : "py-8",
        className,
      )}
    >
      <div className="relative flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
          className={cn(
            "rounded-full border-2 border-dashed border-[var(--bb-primary)]/40",
            compact ? "h-16 w-24" : "h-24 w-36",
          )}
        />
        <div className="absolute inset-0 flex items-center justify-center gap-2">
          <AnimatedMascot
            character="both"
            variant="loader"
            mood="dance"
            size={compact ? "sm" : "md"}
          />
        </div>
      </div>

      {label && (
        <motion.p
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#0E2B33] shadow-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--bb-primary)]" />
          {label}
        </motion.p>
      )}
    </div>
  );
}

const FLOATING_TIPS = [
  "Kadal: Fresh catch is cleaned & ice-packed!",
  "Joiz: Try our Spice & Pickle combos today!",
  "Tap us anytime for instant recipe ideas!",
  "Scan your fridge for 1-click meal bundles!",
];

/**
 * Persistent animated corner mascot buddy dock so Kadal & Joiz are always alive on screen.
 */
export function FloatingMascotDock({
  onOpenMascot,
  onOpenScanner,
}: {
  onOpenMascot: () => void;
  onOpenScanner: () => void;
}) {
  const [tipIndex, setTipIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % FLOATING_TIPS.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="fixed bottom-4 left-4 z-40 hidden items-end gap-2.5 xl:flex">
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 20 }}
        className="flex flex-col items-start gap-2"
      >
        <AnimatePresence mode="wait">
          {showBubble && (
            <motion.div
              key={tipIndex}
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.96 }}
              className="group relative max-w-[235px] rounded-2xl border border-orange-200/80 bg-white/95 px-3.5 py-2.5 text-xs font-bold text-[#0E2B33] shadow-lg backdrop-blur-md"
            >
              <button
                type="button"
                aria-label="Hide mascot tip"
                onClick={() => setShowBubble(false)}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-[10px] font-black text-slate-400 shadow-xs hover:text-slate-700"
              >
                ×
              </button>
              <p className="leading-snug">{FLOATING_TIPS[tipIndex]}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenMascot}
                  className="text-[11px] font-extrabold text-[var(--bb-primary)] hover:underline"
                >
                  Ask Kadal & Joiz →
                </button>
                <span className="text-slate-300">•</span>
                <button
                  type="button"
                  onClick={onOpenScanner}
                  className="text-[11px] font-extrabold text-emerald-700 hover:underline"
                >
                  AI Scan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            if (!showBubble) {
              setShowBubble(true);
            } else {
              onOpenMascot();
            }
          }}
          whileHover={{ scale: 1.06, y: -3 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 rounded-full border-2 border-white bg-gradient-to-r from-[#FFF4ED] via-white to-[#EEF9FA] p-1.5 pr-3.5 shadow-[0_12px_30px_rgba(14,43,51,0.18)]"
        >
          <AnimatedMascot
            character="both"
            variant="chibi-bubble"
            mood="dance"
            size="sm"
          />
          <div className="text-left">
            <p className="text-[11px] font-extrabold leading-tight text-[#0E2B33]">
              Kadal & Joiz
            </p>
            <p className="text-[10px] font-bold text-emerald-700">
              Live Kitchen Buddies
            </p>
          </div>
        </motion.button>
      </motion.div>
    </div>
  );
}

/**
 * Animated Petros Chef Robo Mascot with a subtle hovering body + gently shaking waving hand.
 */
export function PetrosRoboMascot({
  size = "lg",
  speech,
  className,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  speech?: string;
  className?: string;
}) {
  const sizeDims =
    size === "sm"
      ? "h-16 w-14"
      : size === "md"
        ? "h-24 w-20"
        : size === "xl"
          ? "h-40 w-32 sm:h-44 sm:w-36"
          : "h-28 w-24 sm:h-32 sm:w-28";

  return (
    <div className={cn("relative inline-flex flex-col items-center", className)}>
      {speech && (
        <motion.span
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-1 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#1E40AF] shadow-xs"
        >
          {speech}
        </motion.span>
      )}

      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.06 }}
        className={cn(
          "relative z-10 select-none [filter:drop-shadow(0_14px_20px_rgba(29,78,216,0.28))_drop-shadow(0_4px_8px_rgba(14,43,51,0.24))]",
          sizeDims,
        )}
      >
        {/* Body, chef hat, left arm & thruster glow */}
        <img
          src={petrosRoboMascot}
          alt="Petros Robo Chef Mascot"
          style={{
            clipPath: "polygon(0% 0%, 76% 0%, 82% 43%, 100% 42%, 100% 100%, 0% 100%)",
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        {/* Raised right forearm & hand slightly shaking/waving around elbow pivot */}
        <motion.img
          src={petrosRoboMascot}
          alt=""
          aria-hidden="true"
          animate={{ rotate: [-5, 7, -4, 6, -5] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          style={{
            clipPath: "polygon(76% 0%, 100% 0%, 100% 42%, 82% 43%)",
            transformOrigin: "81% 41%",
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />
      </motion.div>

      <motion.span
        aria-hidden="true"
        animate={{ scaleX: [1, 0.82, 1], opacity: [0.65, 0.35, 0.65] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="-mt-1 h-2.5 w-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.48)_0%,rgba(14,43,51,0.28)_60%,transparent_80%)] blur-[2px]"
      />
    </div>
  );
}
