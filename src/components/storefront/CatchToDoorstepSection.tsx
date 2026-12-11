import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Anchor, ArrowRight, Fish, Home, PackageCheck, Plane } from "lucide-react";
import { motion } from "motion/react";

import { useOps } from "@/lib/ops-context";
import { AnimatedMascot } from "./AnimatedMascot";

const CATCH_STEPS = [
  {
    step: "01",
    title: "Fishing & Catching",
    time: "(3:00 PM – 5:00 AM)",
    desc: "Fresh fish are caught overnight in offshore waters.",
    gifUrl: "https://thebestbuys.org/wp-content/uploads/2025/06/icons8-top-view-fish.gif",
    FallbackIcon: Fish,
    portalTo: "/fisherman" as const,
    portalLabel: "Captain SeaLog",
  },
  {
    step: "02",
    title: "Transport to Shore",
    time: "(By 7:00 AM)",
    desc: "The fresh catch arrives at the shore by early morning.",
    gifUrl: "https://thebestbuys.org/wp-content/uploads/2025/06/icons8-canoe.gif",
    FallbackIcon: Anchor,
    portalTo: "/fisherman" as const,
    portalLabel: "Shore Arrival",
  },
  {
    step: "03",
    title: "Transfer to Chennai",
    time: "(2:30 PM – 6:00 PM)",
    desc: "Chilled catches move seamlessly via line-haul cold transport.",
    gifUrl: "https://thebestbuys.org/wp-content/uploads/2025/06/icons8-plane.gif",
    FallbackIcon: Plane,
    portalTo: "/logistics" as const,
    portalLabel: "Cold-Truck Fleet",
  },
  {
    step: "04",
    title: "Cleaning & Packaging",
    time: "(8:00 PM – 3:00 AM)",
    desc: "At our Harbor Hub, the catch is graded, cleaned, cut & QR-labeled.",
    gifUrl: "https://thebestbuys.org/wp-content/uploads/2025/06/icons8-package.gif",
    FallbackIcon: PackageCheck,
    portalTo: "/harbor" as const,
    portalLabel: "Harbor Hub Tablet",
  },
  {
    step: "05",
    title: "Doorstep Delivery",
    time: "(From 7:30 AM onwards)",
    desc: "Delivered directly to your Chennai doorstep with live temperature tracking.",
    gifUrl: "https://thebestbuys.org/wp-content/uploads/2025/06/icons8-home.gif",
    FallbackIcon: Home,
    portalTo: "/logistics" as const,
    portalLabel: "Rider POD Live",
  },
] as const;

export function CatchToDoorstepSection() {
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});
  const { opsState, combinedDeliveries } = useOps();

  return (
    <section
      aria-label="5-Step Catch to Doorstep Journey"
      className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-7"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ac-line)]/70 pb-4">
          <div className="flex items-center gap-3.5">
            <AnimatedMascot character="boy" variant="sticker" mood="wave" size="sm" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ac)]">
                Zero-Chemical Cold Chain • {opsState.hauls.length} Hauls •{" "}
                {opsState.harborLots.length} QC Lots • {combinedDeliveries.length} Deliveries
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-foreground sm:text-2xl">
                How Today&apos;s Catch Reaches Your Kitchen
              </h2>
            </div>
          </div>

          <Link
            to="/portals"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ac-line)] bg-[var(--ac-soft)]/60 px-3.5 py-1.5 text-xs font-bold text-[var(--ac-deep)] transition-colors hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]"
          >
            <span>Open Cold-Chain Portals</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {/* Desktop horizontal timeline connector dividers between step icons */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[10%] right-[10%] top-[44px] hidden h-0.5 overflow-hidden lg:block"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full border-t-2 border-dashed border-[var(--ac)]/35"
            />
          </div>

          {CATCH_STEPS.map((item, idx) => {
            const Icon = item.FallbackIcon;
            const useFallback = Boolean(failedIcons[item.step]);

            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col items-center rounded-2xl border border-[var(--ac-line)]/80 bg-[var(--ac-bg)]/55 p-4 text-center transition-shadow hover:border-[var(--ac)] hover:bg-card hover:shadow-md"
              >
                <span className="absolute right-3 top-3 rounded-full bg-[var(--ac-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--ac-deep)]">
                  {item.step}
                </span>

                <div className="relative z-10 mb-3 flex size-16 items-center justify-center rounded-2xl border border-[var(--ac-line)] bg-white p-2 shadow-xs transition-transform duration-200 group-hover:scale-105">
                  {useFallback ? (
                    <Icon className="size-7 text-[var(--ac)]" />
                  ) : (
                    <img
                      src={item.gifUrl}
                      alt={item.title}
                      width={50}
                      height={50}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setFailedIcons((prev) => ({
                          ...prev,
                          [item.step]: true,
                        }))
                      }
                      className="size-12 object-contain"
                    />
                  )}
                </div>

                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs font-extrabold text-[var(--ac)]">{item.time}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>

                <Link
                  to={item.portalTo}
                  className="mt-3 inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-card px-2.5 py-1 text-[10px] font-bold text-[var(--ac-deep)] transition-colors hover:border-[var(--ac)] hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]"
                >
                  <span>{item.portalLabel}</span>
                  <ArrowRight className="size-2.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
