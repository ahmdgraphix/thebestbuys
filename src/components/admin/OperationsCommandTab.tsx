import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Anchor,
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  RotateCcw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOps, type ShortfallActionType } from "@/lib/ops-context";
import { formatINR } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export function OperationsCommandTab() {
  const {
    opsState,
    demandSupply,
    combinedDeliveries,
    updateCutoffRules,
    applyDynamicPriceRule,
    resolveCatchShortfall,
    approveFishermanPayout,
    markFishermanPaid,
    resetOpsDemo,
  } = useOps();

  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});

  const shortfallSpecies = demandSupply.filter((d) => d.shortfallKg > 0);
  const totalPayoutPending = opsState.fishermanPayouts
    .filter((p) => p.status !== "paid")
    .reduce((sum, p) => sum + p.netPayable, 0);

  const handleShortfallAction = (
    productId: number,
    speciesName: string,
    shortfallKg: number,
    action: ShortfallActionType,
    note: string,
  ) => {
    resolveCatchShortfall(productId, shortfallKg, action, note);
    toast.success(`Shortfall action applied for ${speciesName}`);
  };

  return (
    <div className="space-y-6">
      {/* Live Network Summary Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-[var(--ac)] px-3 py-0.5 text-[10px] font-bold text-[var(--ac-ink)]">
              Connected 4-Portal Network
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              {opsState.vessels.length} Boats • {opsState.harborLots.length} Harbor Lots •{" "}
              {opsState.lineHaulTrips.length} Cold Trucks • {combinedDeliveries.length} Last-Mile
            </span>
          </div>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
            Operations, Cold-Chain &amp; Fisherman Finance Command
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Configure daily batch cutoffs, execute dynamic catch pricing on the live store, resolve
            shortfalls, and settle boat captain payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              resetOpsDemo();
              toast.success("Operations & Cold-Chain demo data reset");
            }}
            className="gap-1.5 rounded-full text-xs font-bold"
          >
            <RotateCcw className="size-3.5" />
            Reset Ops State
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-1 rounded-full text-xs font-bold">
            <Link to="/fisherman">
              <Anchor className="size-3.5" />
              Fisherman App
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-1 rounded-full text-xs font-bold">
            <Link to="/harbor">
              Harbor Tablet
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-1 rounded-full text-xs font-bold">
            <Link to="/logistics">
              <Truck className="size-3.5" />
              Fleet App
            </Link>
          </Button>
        </div>
      </div>

      {/* 1. BATCH CUTOFF RULES */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="size-5 text-[var(--ac)]" />
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                1. Daily Batch Cutoff &amp; Cold-Chain Rules
              </h3>
              <p className="text-xs text-muted-foreground">
                Synced in real time to Fisherman SeaLog, Harbor Hub Tablet, and Reefer Fleet Alerts.
              </p>
            </div>
          </div>
          <Badge variant="outline" className="font-mono text-xs font-bold">
            Max Temp: {opsState.cutoffRules.maxColdTempC}°C
          </Badge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Demand Lock Time (24h)</span>
            <Input
              type="time"
              value={opsState.cutoffRules.demandLockTime}
              onChange={(e) => updateCutoffRules({ demandLockTime: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Fleet Sail Departure (24h)</span>
            <Input
              type="time"
              value={opsState.cutoffRules.fleetDepartureTime}
              onChange={(e) => updateCutoffRules({ fleetDepartureTime: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Harbor Receiving Cutoff</span>
            <Input
              type="time"
              value={opsState.cutoffRules.harborReceivingCutoff}
              onChange={(e) => updateCutoffRules({ harborReceivingCutoff: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Cold-Chain Alert Limit (°C)</span>
            <Input
              type="number"
              step="0.1"
              value={opsState.cutoffRules.maxColdTempC}
              onChange={(e) =>
                updateCutoffRules({ maxColdTempC: Number(e.target.value) || 2.5 })
              }
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Pre-Order Safety Buffer (%)</span>
            <Input
              type="number"
              value={opsState.cutoffRules.preOrderBufferPct}
              onChange={(e) =>
                updateCutoffRules({ preOrderBufferPct: Number(e.target.value) || 15 })
              }
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-foreground">Min Boat Target Quota (kg)</span>
            <Input
              type="number"
              value={opsState.cutoffRules.minBoatTargetKg}
              onChange={(e) =>
                updateCutoffRules({ minBoatTargetKg: Number(e.target.value) || 40 })
              }
            />
          </label>
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--ac-line)] bg-[var(--ac-bg)]/50 px-4 py-3 text-xs font-semibold">
          <span>Auto-flag shortfall seafood SKUs as &ldquo;Arriving Soon&rdquo; after Harbor cutoff</span>
          <input
            type="checkbox"
            checked={opsState.cutoffRules.autoSwitchShortfallToArriving}
            onChange={(e) =>
              updateCutoffRules({ autoSwitchShortfallToArriving: e.target.checked })
            }
            className="size-4 accent-[var(--ac)]"
          />
        </label>
      </section>

      {/* 2. DYNAMIC PRICING ENGINE */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <IndianRupee className="size-5 text-[var(--ac)]" />
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                2. Dynamic Catch Pricing (Live Storefront Sync)
              </h3>
              <p className="text-xs text-muted-foreground">
                Adjust storefront seafood prices based on boat fill rate and shore landing surplus.
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs font-bold">
            {opsState.pricingLogs.length} Price Updates Applied
          </Badge>
        </div>

        <div className="mt-4 space-y-3">
          {demandSupply.map((item) => {
            const isTight = item.fillRatePct < 75;
            const isSurplus = item.fillRatePct > 105;
            const recPct = isTight ? 10 : isSurplus ? -10 : 0;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--ac-line)] bg-background/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{item.speciesName}</span>
                    <Badge
                      className={cn(
                        "text-[10px] font-extrabold",
                        isTight
                          ? "bg-rose-100 text-rose-800"
                          : isSurplus
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-sky-100 text-sky-800",
                      )}
                    >
                      Fill Rate {item.fillRatePct}% ({item.totalSupplyKg}/{item.targetKg} kg)
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Live Store Price: <strong className="text-foreground">{formatINR(item.storePrice)}</strong> •
                    Shore Cost: {formatINR(item.shoreRatePerKg)}/kg •{" "}
                    {recPct > 0
                      ? "Recommended: +10% scarcity buffer"
                      : recPct < 0
                        ? "Recommended: -10% surplus flash drop"
                        : "Balanced supply"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      applyDynamicPriceRule(
                        item.productId,
                        -10,
                        "Catch surplus clearance markdown",
                      );
                      toast.success(`${item.speciesName} dropped -10% on live store`);
                    }}
                    className="gap-1 rounded-full text-xs font-bold text-emerald-700"
                  >
                    <TrendingDown className="size-3.5" />
                    -10% Drop
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      applyDynamicPriceRule(
                        item.productId,
                        10,
                        "Low catch fill-rate dynamic surge",
                      );
                      toast.success(`${item.speciesName} adjusted +10% on live store`);
                    }}
                    className="gap-1 rounded-full text-xs font-bold text-amber-700"
                  >
                    <TrendingUp className="size-3.5" />
                    +10% Surge
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {opsState.pricingLogs.length > 0 && (
          <div className="mt-4 space-y-1.5 border-t border-border/70 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Recent Dynamic Price Changes
            </p>
            {opsState.pricingLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2 text-xs"
              >
                <span>
                  <strong>{log.speciesName}</strong> ({log.pctChange > 0 ? `+${log.pctChange}%` : `${log.pctChange}%`}) — {log.reason}
                </span>
                <span className="font-mono font-bold">
                  {formatINR(log.oldPrice)} → {formatINR(log.newPrice)} ({log.appliedAt})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. CATCH-SHORTFALL HANDLING */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-rose-600" />
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                3. Catch-Shortfall Radar &amp; Customer Recovery
              </h3>
              <p className="text-xs text-muted-foreground">
                Detects unfilled catch quotas and lets Ops switch SKUs, re-route boats, or issue substitutions.
              </p>
            </div>
          </div>
          <Badge
            className={cn(
              "text-xs font-bold",
              shortfallSpecies.length > 0
                ? "bg-rose-100 text-rose-800"
                : "bg-emerald-100 text-emerald-800",
            )}
          >
            {shortfallSpecies.length} Active Shortfalls
          </Badge>
        </div>

        {shortfallSpecies.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-semibold text-emerald-900">
            All catch quotas are 100% covered by offshore hauls &amp; Harbor receipts.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {shortfallSpecies.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-rose-600" />
                      <span className="text-sm font-bold text-foreground">
                        {item.speciesName} — Short by {item.shortfallKg} kg
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Demanded: {item.targetKg} kg ({item.preOrders} customer orders) • Covered:{" "}
                      {item.totalSupplyKg} kg
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleShortfallAction(
                        item.productId,
                        item.speciesName,
                        item.shortfallKg,
                        "switch-arriving",
                        "Marked Storefront SKU as Arriving Soon",
                      )
                    }
                    className="rounded-full bg-white text-xs font-bold"
                  >
                    Mark Store SKU &ldquo;Arriving&rdquo;
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleShortfallAction(
                        item.productId,
                        item.speciesName,
                        item.shortfallKg,
                        "reroute-vessel",
                        "Dispatched alert to Pazhaverkadu standby day-boat",
                      )
                    }
                    className="rounded-full bg-white text-xs font-bold"
                  >
                    Re-route Standby Vessel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleShortfallAction(
                        item.productId,
                        item.speciesName,
                        item.shortfallKg,
                        "upgrade-cut",
                        "Offered complimentary boneless/curry cut upgrade credit",
                      )
                    }
                    className="rounded-full bg-white text-xs font-bold"
                  >
                    Offer Substitution Credit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {opsState.shortfallResolutions.length > 0 && (
          <div className="mt-4 space-y-1.5 border-t border-border/70 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Shortfall Actions Log
            </p>
            {opsState.shortfallResolutions.slice(0, 4).map((sf) => (
              <div
                key={sf.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2 text-xs"
              >
                <span>
                  <strong>{sf.speciesName}</strong> ({sf.shortfallKg}kg gap) — {sf.note}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {sf.resolvedAt}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. FISHERMAN PAYOUTS */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <Wallet className="size-5 text-[var(--ac)]" />
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                4. Fisherman Settlement &amp; Payouts
              </h3>
              <p className="text-xs text-muted-foreground">
                Calculated automatically from Harbor Hub Grade A+/A accepted weights minus ice/fuel advances.
              </p>
            </div>
          </div>
          <Badge className="bg-[var(--ac-soft)] text-xs font-extrabold text-[var(--ac-deep)]">
            Pending Settlement: {formatINR(totalPayoutPending)}
          </Badge>
        </div>

        <div className="mt-4 space-y-3">
          {opsState.fishermanPayouts.map((pay) => (
            <div
              key={pay.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--ac-line)] bg-background/70 p-4 lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {pay.captainName} ({pay.vesselName})
                  </span>
                  <Badge
                    className={cn(
                      "text-[10px] font-extrabold uppercase",
                      pay.status === "paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : pay.status === "approved"
                          ? "bg-sky-100 text-sky-800"
                          : "bg-amber-100 text-amber-800",
                    )}
                  >
                    {pay.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  QC Accepted: <strong>{pay.acceptedKg} kg</strong> × {formatINR(pay.avgRatePerKg)}
                  /kg = {formatINR(pay.grossAmount)} • Less Ice/Diesel{" "}
                  {formatINR(pay.iceFuelAdvance)} • UPI: <span className="font-mono">{pay.upiId}</span>
                </p>
                {pay.utrRef && (
                  <p className="mt-1 font-mono text-[11px] font-bold text-emerald-700">
                    Settled UTR: {pay.utrRef} ({pay.updatedAt})
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
                  {formatINR(pay.netPayable)}
                </span>

                {pay.status === "pending" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      approveFishermanPayout(pay.id);
                      toast.success(`Approved payout for ${pay.captainName}`);
                    }}
                    className="rounded-full text-xs font-bold"
                  >
                    Approve QC Weight
                  </Button>
                )}

                {pay.status !== "paid" ? (
                  <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
                    <Input
                      value={utrInputs[pay.id] ?? ""}
                      onChange={(e) =>
                        setUtrInputs((curr) => ({ ...curr, [pay.id]: e.target.value }))
                      }
                      placeholder="UTR (optional)"
                      className="h-8 min-w-[110px] flex-1 rounded-full text-xs sm:w-28 sm:flex-initial"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const utr =
                          utrInputs[pay.id]?.trim() || `UPI${Date.now().toString().slice(-8)}`;
                        markFishermanPaid(pay.id, utr);
                        toast.success(`Settled ${formatINR(pay.netPayable)} to ${pay.captainName}`);
                      }}
                      className="rounded-full bg-[var(--ac)] px-4 text-xs font-bold text-[var(--ac-ink)]"
                    >
                      Pay Now
                    </Button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="size-4" />
                    Paid
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
