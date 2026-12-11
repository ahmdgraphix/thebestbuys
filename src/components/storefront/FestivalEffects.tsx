import { motion } from "motion/react";

import type { FestivalEventTheme } from "@/lib/festival-events";

const PARTICLE_SLOTS = [
  { left: "7%", delay: 0, dur: 8.5, size: 16 },
  { left: "18%", delay: 2.1, dur: 7.4, size: 12 },
  { left: "31%", delay: 0.9, dur: 9.2, size: 18 },
  { left: "44%", delay: 3.1, dur: 7.9, size: 14 },
  { left: "58%", delay: 1.4, dur: 8.8, size: 16 },
  { left: "71%", delay: 3.6, dur: 7.1, size: 13 },
  { left: "84%", delay: 0.6, dur: 8.2, size: 17 },
  { left: "93%", delay: 2.5, dur: 7.6, size: 14 },
];

function VectorParticle({
  particle,
  idx,
  size,
}: {
  particle: FestivalEventTheme["particle"];
  idx: number;
  size: number;
}) {
  if (particle === "snow") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="text-sky-600/55">
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="3.3" y1="7" x2="20.7" y2="17" />
          <line x1="20.7" y1="7" x2="3.3" y2="17" />
        </g>
      </svg>
    );
  }

  if (particle === "tricolor") {
    const color = idx % 3 === 0 ? "#FF9933" : idx % 3 === 1 ? "#1D4ED8" : "#138808";
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <rect x="6" y="3" width="12" height="18" rx="4" fill={color} opacity="0.6" />
      </svg>
    );
  }

  if (particle === "crescent") {
    return idx % 2 === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" className="text-amber-500/70">
        <path d="M15,4 A8,8 0 1,0 20,17 A6.5,6.5 0 1,1 15,4 Z" fill="currentColor" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" className="text-amber-400/75">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" fill="currentColor" />
      </svg>
    );
  }

  if (particle === "flash") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="text-rose-500/70">
        <polygon points="13,2 5,14 11,14 9,22 19,10 13,10" fill="currentColor" />
      </svg>
    );
  }

  // harvest / sparkles: minimalist 4-point star & golden diamond
  const colorClass =
    particle === "harvest" ? "text-amber-600/65" : "text-amber-500/75";
  return idx % 2 === 0 ? (
    <svg width={size} height={size} viewBox="0 0 24 24" className={colorClass}>
      <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" fill="currentColor" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" className={colorClass}>
      <polygon points="12,3 20,12 12,21 4,12" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

/**
 * Vector SVG festival atmosphere overlay when an admin seasonal event is active.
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
        <motion.div
          key={`${event.id}-${idx}`}
          initial={{ y: -32, opacity: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, idx % 2 === 0 ? 18 : -18, 0],
            opacity: [0, 0.72, 0.72, 0],
            rotate: [0, idx % 2 === 0 ? 45 : -45],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
          style={{ left: p.left }}
          className="absolute -top-6 select-none"
        >
          <VectorParticle particle={event.particle} idx={idx} size={p.size} />
        </motion.div>
      ))}
    </div>
  );
}
