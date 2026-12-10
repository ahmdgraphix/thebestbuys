import { motion } from "motion/react";

import type { FestivalEventTheme } from "@/lib/festival-events";

const PARTICLE_SLOTS = [
  { left: "6%", delay: 0, dur: 7.2, size: 15 },
  { left: "16%", delay: 1.8, dur: 6.4, size: 12 },
  { left: "27%", delay: 0.7, dur: 8.1, size: 16 },
  { left: "39%", delay: 2.3, dur: 6.9, size: 13 },
  { left: "52%", delay: 1.1, dur: 7.8, size: 15 },
  { left: "64%", delay: 2.9, dur: 6.5, size: 12 },
  { left: "77%", delay: 0.4, dur: 7.4, size: 16 },
  { left: "89%", delay: 1.9, dur: 6.8, size: 14 },
];

function getSymbol(particle: FestivalEventTheme["particle"], idx: number): string {
  switch (particle) {
    case "snow":
      return idx % 2 === 0 ? "❄️" : "❅";
    case "harvest":
      return idx % 2 === 0 ? "🌾" : "✨";
    case "tricolor":
      return idx % 3 === 0 ? "🧡" : idx % 3 === 1 ? "🤍" : "💚";
    case "crescent":
      return idx % 2 === 0 ? "🌙" : "✨";
    case "flash":
      return idx % 2 === 0 ? "⚡" : "🔥";
    case "sparkles":
      return idx % 2 === 0 ? "✨" : "🎊";
    default:
      return "";
  }
}

/**
 * Lightweight, non-blocking festival atmosphere overlay when an admin seasonal event is active.
 */
export function FestivalEffects({ event }: { event: FestivalEventTheme }) {
  if (event.id === "default" || event.particle === "none") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {PARTICLE_SLOTS.map((p, idx) => (
        <motion.span
          key={`${event.id}-${idx}`}
          initial={{ y: -32, opacity: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, idx % 2 === 0 ? 16 : -16, 0],
            opacity: [0, 0.75, 0.75, 0],
            rotate: [0, idx % 2 === 0 ? 25 : -25],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
          style={{ left: p.left, fontSize: p.size }}
          className="absolute -top-6 select-none drop-shadow-xs"
        >
          {getSymbol(event.particle, idx)}
        </motion.span>
      ))}
    </div>
  );
}
