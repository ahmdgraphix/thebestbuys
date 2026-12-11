import { motion } from "motion/react";

import type { FestivalEventId, FestivalEventTheme } from "@/lib/festival-events";
import { cn } from "@/lib/utils";

/**
 * Ambient radial mesh aura behind hero and preview canvases.
 */
export function FestivalAmbientMesh({
  event,
  compact = false,
}: {
  event: FestivalEventTheme;
  compact?: boolean;
}) {
  const [c1, c2, c3] = event.meshColors;
  const isDark = event.surfaceMode === "dark-editorial";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        style={{ backgroundColor: c1 }}
        className={cn(
          "absolute -left-20 -top-24 rounded-full blur-3xl",
          compact ? "size-44 opacity-25" : "size-80 opacity-20",
          isDark && "opacity-35",
        )}
      />
      <div
        style={{ backgroundColor: c2 }}
        className={cn(
          "absolute -bottom-24 right-1/4 rounded-full blur-3xl",
          compact ? "size-40 opacity-20" : "size-72 opacity-15",
          isDark && "opacity-30",
        )}
      />
      <div
        style={{ backgroundColor: c3 }}
        className={cn(
          "absolute -right-16 top-8 rounded-full blur-3xl",
          compact ? "size-36 opacity-20" : "size-64 opacity-20",
          isDark && "opacity-30",
        )}
      />
    </div>
  );
}

/**
 * Vector SVG seasonal framing overlays (Dribbble / Framer / Figma-inspired artwork)
 */
export function FestivalHeroVectorLayer({
  eventId,
  compact = false,
}: {
  eventId: FestivalEventId;
  compact?: boolean;
}) {
  if (eventId === "default") return null;

  if (eventId === "christmas") {
    const bulbColors = ["#EF4444", "#FACC15", "#22C55E", "#F8FAFC", "#EF4444", "#F59E0B", "#22C55E"];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top String Lights */}
        <svg viewBox="0 0 800 56" className="w-full opacity-90" preserveAspectRatio="none">
          <path
            d="M0,8 Q100,36 200,12 T400,14 T600,12 T800,10"
            fill="none"
            stroke="#166534"
            strokeWidth="2.5"
          />
          {bulbColors.map((col, idx) => {
            const cx = 65 + idx * 110;
            const cy = idx % 2 === 0 ? 22 : 16;
            return (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={compact ? 5 : 6} fill={col} opacity="0.95" />
                <circle cx={cx} cy={cy} r={compact ? 11 : 14} fill={col} opacity="0.22" />
              </g>
            );
          })}
        </svg>
        {/* Subtle Glassmorphic Geometric Snow Crystal */}
        <motion.svg
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 100 100"
          className={cn(
            "absolute right-6 top-12 text-red-500/15",
            compact ? "size-20" : "size-44",
          )}
        >
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="50" y1="8" x2="50" y2="92" />
            <line x1="13" y1="29" x2="87" y2="71" />
            <line x1="87" y1="29" x2="13" y2="71" />
            <circle cx="50" cy="50" r="14" fill="none" />
          </g>
        </motion.svg>
      </div>
    );
  }

  if (eventId === "pongal") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Rotating Kolam Mandala + Radiant Sunburst */}
        <motion.svg
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 120 120"
          className={cn(
            "absolute -right-8 -top-8 text-amber-500/20",
            compact ? "size-28" : "size-64",
          )}
        >
          <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {[0, 45, 90, 135].map((deg) => (
            <rect
              key={deg}
              x="34"
              y="34"
              width="52"
              height="52"
              rx="6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </motion.svg>
        <svg viewBox="0 0 600 40" className="absolute bottom-0 left-0 w-full opacity-20" preserveAspectRatio="none">
          <path d="M0,40 Q150,8 300,28 T600,12 L600,40 Z" fill="#D97706" />
        </svg>
      </div>
    );
  }

  if (eventId === "independence") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Flowing Tricolor Ribbon Wave */}
        <svg
          viewBox="0 0 1200 180"
          className="absolute bottom-0 left-0 w-full opacity-20"
          preserveAspectRatio="none"
        >
          <path d="M0,120 C320,40 620,160 1200,70 L1200,180 L0,180 Z" fill="#138808" />
          <path d="M0,95 C380,25 700,130 1200,45 L1200,78 C700,150 360,55 0,125 Z" fill="#FFFFFF" />
          <path d="M0,70 C380,5 700,105 1200,20 L1200,52 C700,135 380,35 0,100 Z" fill="#FF9933" />
        </svg>
        {/* Spinning Ashoka Chakra Watermark */}
        <motion.svg
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 100 100"
          className={cn(
            "absolute right-6 top-6 text-[#000080]/15",
            compact ? "size-20" : "size-48",
          )}
        >
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          {Array.from({ length: 12 }).map((_, idx) => (
            <line
              key={idx}
              x1="50"
              y1="8"
              x2="50"
              y2="92"
              stroke="currentColor"
              strokeWidth="1.2"
              transform={`rotate(${idx * 15} 50 50)`}
            />
          ))}
        </motion.svg>
      </div>
    );
  }

  if (eventId === "ramadhan" || eventId === "bakrid") {
    const isBakrid = eventId === "bakrid";
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Hanging Fanoos Lanterns */}
        <motion.svg
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "top center" }}
          viewBox="0 0 80 120"
          className={cn(
            "absolute right-10 top-0 text-amber-500/80",
            compact ? "h-20 w-12" : "h-36 w-24",
          )}
        >
          <line x1="40" y1="0" x2="40" y2="34" stroke="currentColor" strokeWidth="2" />
          <polygon points="40,34 54,48 50,86 30,86 26,48" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="64" r="7" fill="#FDE047" />
          <circle cx="40" cy="64" r="14" fill="#FDE047" opacity="0.25" />
          <polygon points="33,86 47,86 40,98" fill="currentColor" />
        </motion.svg>

        {!compact && (
          <motion.svg
            animate={{ rotate: [2.5, -2.5, 2.5] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "top center" }}
            viewBox="0 0 60 95"
            className="absolute right-36 top-0 hidden h-24 w-16 text-emerald-700/60 sm:block"
          >
            <line x1="30" y1="0" x2="30" y2="26" stroke="currentColor" strokeWidth="1.8" />
            <polygon points="30,26 42,38 38,68 22,68 18,38" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="30" cy="50" r="5" fill="#FBBF24" />
          </motion.svg>
        )}

        {/* Architectural Crescent & Geometric Arabesque Star */}
        <svg
          viewBox="0 0 120 120"
          className={cn(
            "absolute -bottom-6 -left-6",
            isBakrid ? "text-teal-700/15" : "text-emerald-700/15",
            compact ? "size-24" : "size-56",
          )}
        >
          <path
            d="M72,20 A36,36 0 1,0 96,84 A28,28 0 1,1 72,20 Z"
            fill="currentColor"
          />
          <polygon
            points="92,28 96,38 106,38 98,44 101,54 92,48 83,54 86,44 78,38 88,38"
            fill="currentColor"
          />
        </svg>
      </div>
    );
  }

  if (eventId === "blackfriday") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Crisp Editorial Cyber Grid */}
        <svg className="h-full w-full opacity-[0.14]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="bf-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#F43F5E" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#bf-grid)" />
        </svg>
        {/* Neon Lightning Strike Watermark */}
        <motion.svg
          animate={{ opacity: [0.16, 0.34, 0.16], scale: [1, 1.04, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          viewBox="0 0 100 120"
          className={cn(
            "absolute right-6 top-6 text-rose-500",
            compact ? "size-20" : "size-48",
          )}
        >
          <polygon points="58,6 22,64 48,64 38,114 78,52 52,52" fill="currentColor" />
        </motion.svg>
      </div>
    );
  }

  if (eventId === "diwali") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top Marigold Toran Bunting */}
        <svg viewBox="0 0 800 44" className="w-full opacity-75" preserveAspectRatio="none">
          <path d="M0,4 Q100,36 200,4 T400,4 T600,4 T800,4" fill="none" stroke="#D97706" strokeWidth="2.5" />
          {[100, 300, 500, 700].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={22} r={7} fill="#F59E0B" />
              <circle cx={cx} cy={22} r={12} fill="#FACC15" opacity="0.28" />
            </g>
          ))}
        </svg>
        {/* Glowing Clay Diya SVG */}
        <motion.svg
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          viewBox="0 0 100 80"
          className={cn(
            "absolute bottom-3 right-6 text-amber-500",
            compact ? "size-16 opacity-60" : "size-32 opacity-35",
          )}
        >
          <path d="M50,10 C60,24 60,34 50,40 C40,34 40,24 50,10 Z" fill="#FACC15" />
          <path d="M18,46 C22,68 78,68 82,46 Z" fill="#9333EA" />
          <ellipse cx="50" cy="46" rx="32" ry="6" fill="#D97706" />
        </motion.svg>
      </div>
    );
  }

  // New Year Bash
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="h-full w-full opacity-[0.12]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="ny-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#FACC15" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ny-dots)" />
      </svg>
      <motion.svg
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        viewBox="0 0 100 100"
        className={cn(
          "absolute right-6 top-6 text-amber-400/25",
          compact ? "size-20" : "size-44",
        )}
      >
        {Array.from({ length: 8 }).map((_, idx) => (
          <line
            key={idx}
            x1="50"
            y1="8"
            x2="50"
            y2="30"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${idx * 45} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="6" fill="currentColor" />
      </motion.svg>
    </div>
  );
}
