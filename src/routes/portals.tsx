import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Anchor,
  ArrowRight,
  Command,
  Factory,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";

import { PortalAuthGate } from "@/components/auth/PortalAuthGate";
import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/lib/cart-context";
import { useOps } from "@/lib/ops-context";
import { brandLogo, formatINR } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/portals")({
  head: () => ({
    meta: [{ title: "Best Buys — All Connected Portals" }],
  }),
  component: PortalsDirectoryPage,
});

function PortalsDirectoryPage() {
  const { managedProducts, orders } = useStorefront();
  const { opsState, combinedDeliveries, offlineQueue } = useOps();

  const readyBoxesCount = opsState.dispatchBoxes.filter(
    (b) => b.status === "ready-pickup",
  ).length;
  const pendingPayoutTotal = opsState.fishermanPayouts
    .filter((p) => p.status !== "paid")
    .reduce((sum, p) => sum + p.netPayable, 0);

  const portals = [
    {
      to: "/fisherman" as const,
      title: "Fisherman / Boat Captain Portal",
      audience: "Boat captains, fishing crews, shore agents",
      device: "Mobile App (Offline-first)",
      features:
        "Viewing aggregated catch demand, logging actual haul at sea, triggering shore arrival",
      liveStat: `${opsState.hauls.length} sea hauls • ${offlineQueue.length} offline queued`,
      cta: "Open Fisherman App",
      accent: "from-sky-900 to-cyan-800 text-white",
      badgeClass: "bg-cyan-400/20 text-cyan-200",
      icon: Anchor,
    },
    {
      to: "/harbor" as const,
      title: "Shore / Harbor Hub Portal",
      audience: "Landing-center managers, graders, packers",
      device: "Tablet / Rugged Web App",
      features:
        "Receiving catch, quality grading, cold-chain logging, cleaning/cutting, box labeling",
      liveStat: `${opsState.harborLots.length} harbor lots • ${readyBoxesCount} crates ready`,
      cta: "Open Harbor Hub Tablet",
      accent: "from-stone-900 to-amber-950 text-white",
      badgeClass: "bg-amber-400/20 text-amber-200",
      icon: Factory,
    },
    {
      to: "/logistics" as const,
      title: "Logistics & Fleet Portal",
      audience: "Cold-truck drivers (shore-to-city) & last-mile riders",
      device: "Mobile App",
      features:
        "Temperature-monitored line-haul transport and doorstep delivery",
      liveStat: `${opsState.lineHaulTrips.length} cold trucks • ${combinedDeliveries.length} doorstep runs`,
      cta: "Open Logistics & Fleet App",
      accent: "from-emerald-950 to-teal-900 text-white",
      badgeClass: "bg-emerald-400/20 text-emerald-200",
      icon: Truck,
    },
    {
      to: "/admin" as const,
      title: "Admin & Operations Command",
      audience: "Internal ops, finance, and support team",
      device: "Web Dashboard",
      features:
        "Batch cutoff rules, dynamic pricing, catch-shortfall handling, fisherman payouts, seasonal UI & store catalog",
      liveStat: `${orders.length} store orders • ${formatINR(pendingPayoutTotal)} pending payouts`,
      cta: "Open Admin & Ops Command",
      accent: "from-slate-900 to-indigo-950 text-white",
      badgeClass: "bg-indigo-400/20 text-indigo-200",
      icon: Command,
    },
    {
      to: "/" as const,
      title: "Customer D2C Storefront",
      audience: "Chennai coastal shoppers & home kitchens",
      device: "Responsive Web Storefront",
      features:
        "Shop fresh catch, Joiz pickles & masalas, Graina oils, Petros appliances, AI recipes & live cart",
      liveStat: `${managedProducts.length} active SKUs live`,
      cta: "Open Customer Storefront",
      accent: "from-[#0E2B33] to-[#136F78] text-white",
      badgeClass: "bg-white/20 text-white",
      icon: ShoppingBag,
    },
  ];

  return (
    <PortalAuthGate
      portalName="Best Buys Portals Directory"
      portalDescription="Sign in once with admin / admin123 to unlock Admin Command, Fisherman App, Harbor Hub Tablet, and Logistics Fleet."
    >
      <div className="min-h-screen overflow-x-hidden bg-[var(--ac-bg)] text-foreground">
      <header className="border-b border-[var(--ac-line)] bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={brandLogo}
              alt="Best Buys logo"
              className="h-9 w-auto shrink-0 object-contain [filter:drop-shadow(0_3px_6px_rgba(14,43,51,0.16))] sm:h-10"
            />
            <div className="min-w-0 border-l border-border pl-3">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-[family-name:var(--font-display)] text-lg font-bold leading-none sm:text-2xl">
                  Best Buys Control Center
                </h1>
                <Badge className="rounded-full bg-[var(--ac-soft)] text-[10px] font-bold text-[var(--ac-deep)]">
                  <Sparkles className="mr-1 size-3" />5 Live Portals
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                One unified entry point to launch every mobile, rugged tablet, fleet &amp; ops app
              </p>
            </div>
          </div>

          <AnimatedMascot
            character="both"
            variant="pill"
            mood="wave"
            size="sm"
            label="Sea-to-Kitchen Synced"
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {portals.map((portal, idx) => {
            const Icon = portal.icon;
            return (
              <motion.div
                key={portal.to}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="flex flex-col overflow-hidden rounded-3xl border border-[var(--ac-line)] bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <div className={cn("bg-gradient-to-br p-5", portal.accent)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                      <Icon className="size-5" />
                    </div>
                    <Badge className={cn("text-[10px] font-bold", portal.badgeClass)}>
                      {portal.device}
                    </Badge>
                  </div>
                  <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold leading-snug">
                    {portal.title}
                  </h2>
                  <p className="mt-1 text-xs opacity-85">{portal.audience}</p>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {portal.features}
                  </p>

                  <div className="rounded-xl bg-[var(--ac-bg)]/80 px-3 py-2 text-[11px] font-bold text-foreground">
                    Live Telemetry: <span className="text-[var(--ac)]">{portal.liveStat}</span>
                  </div>

                  <Button
                    asChild
                    className="mt-auto h-11 w-full justify-between rounded-2xl bg-[var(--ac)] px-4 text-xs font-extrabold text-[var(--ac-ink)] hover:opacity-95"
                  >
                    <Link to={portal.to}>
                      <span>{portal.cta}</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
      </div>
    </PortalAuthGate>
  );
}
