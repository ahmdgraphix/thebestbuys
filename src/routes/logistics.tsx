import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  MapPin,
  Navigation,
  Package,
  ShieldCheck,
  ThermometerSnowflake,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { PortalAuthGate } from "@/components/auth/PortalAuthGate";
import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import { PortalSwitcherBar } from "@/components/storefront/PortalSwitcherBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOps } from "@/lib/ops-context";
import { formatINR } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/logistics")({
  head: () => ({
    meta: [{ title: "Best Buys — Logistics & Fleet Mobile App" }],
  }),
  component: LogisticsPortalPage,
});

type FleetMode = "linehaul" | "rider";

function LogisticsPortalPage() {
  const {
    opsState,
    combinedDeliveries,
    assignBoxesToLineHaul,
    logLineHaulTemp,
    advanceLineHaulStage,
    logRiderBagTemp,
    advanceDeliveryStage,
  } = useOps();

  const [mode, setMode] = useState<FleetMode>("linehaul");
  const [selectedBoxIds, setSelectedBoxIds] = useState<string[]>([]);
  const [truckNo, setTruckNo] = useState("TN-04-BB-7721");
  const [driverName, setDriverName] = useState("Senthil Kumar");
  const [tripTempInputs, setTripTempInputs] = useState<Record<string, string>>({});
  const [proofNotes, setProofNotes] = useState<Record<string, string>>({});

  const readyBoxes = opsState.dispatchBoxes.filter((b) => b.status === "ready-pickup");
  const maxTemp = opsState.cutoffRules.maxColdTempC;

  const toggleBoxSelection = (boxId: string) => {
    setSelectedBoxIds((curr) =>
      curr.includes(boxId) ? curr.filter((id) => id !== boxId) : [...curr, boxId],
    );
  };

  const handleLoadTruck = () => {
    const idsToLoad =
      selectedBoxIds.length > 0 ? selectedBoxIds : readyBoxes.map((b) => b.id);
    if (idsToLoad.length === 0) {
      toast.error("No sealed Harbor boxes waiting for pickup");
      return;
    }
    const tripCode = assignBoxesToLineHaul(idsToLoad, truckNo, driverName);
    setSelectedBoxIds([]);
    toast.success(`Trip ${tripCode} created with ${idsToLoad.length} cold crates`);
  };

  const handleLogTemp = (tripId: string, fallbackTemp: number) => {
    const val = Number(tripTempInputs[tripId] ?? fallbackTemp);
    logLineHaulTemp(tripId, val, `Driver telemetry ping (${driverName})`);
    if (val > maxTemp) {
      toast.warning(`Reefer Alert: ${val}°C exceeds ${maxTemp}°C limit!`);
    } else {
      toast.success(`Logged ${val}°C cabin reading`);
    }
  };

  return (
    <PortalAuthGate
      portalName="Logistics & Fleet Portal"
      portalDescription="Sign in with driver/rider credentials (admin / admin123) for shore-to-city cold truck monitoring and doorstep proof of delivery."
      dark
    >
      <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <PortalSwitcherBar current="logistics" dark />

      {/* Responsive Mobile-First + Tablet/Desktop Fleet App Container */}
      <div className="mx-auto flex min-h-[calc(100vh-44px)] w-full max-w-6xl flex-col bg-slate-900 md:my-4 md:min-h-[calc(100vh-76px)] md:rounded-3xl md:border md:border-slate-800 md:shadow-2xl">
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 px-3 py-3 backdrop-blur-md sm:px-5 md:rounded-t-3xl">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <AnimatedMascot character="both" variant="sticker" mood="wave" size="xs" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-[family-name:var(--font-display)] text-base font-bold text-white sm:text-lg">
                    Fleet &amp; Cold-Chain
                  </span>
                  <Badge className="bg-emerald-500/20 px-1.5 py-0 text-[9px] font-bold text-emerald-300">
                    0–{maxTemp}°C Active
                  </Badge>
                </div>
                <p className="truncate text-[11px] text-slate-400">
                  Shore-to-City Reefer Vans &amp; Last-Mile EV Cold Boxes
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <Button asChild size="sm" variant="outline" className="h-8 rounded-full border-slate-700 bg-slate-900 text-xs font-bold text-amber-300">
                <Link to="/harbor">Harbor Boxes</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="h-8 rounded-full border-slate-700 bg-slate-900 text-xs font-bold text-cyan-300">
                <Link to="/admin">
                  Ops Command <ArrowRight className="ml-1 size-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Role Mode Switcher */}
          <div className="mt-3 grid grid-cols-2 gap-2 md:max-w-md">
            <button
              type="button"
              onClick={() => setMode("linehaul")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition-all",
                mode === "linehaul"
                  ? "border-sky-400 bg-sky-500 text-slate-950"
                  : "border-slate-800 bg-slate-900 text-slate-300",
              )}
            >
              <Truck className="size-3.5 shrink-0" />
              <span className="truncate">Cold-Truck ({opsState.lineHaulTrips.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("rider")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition-all",
                mode === "rider"
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-slate-800 bg-slate-900 text-slate-300",
              )}
            >
              <Bike className="size-3.5 shrink-0" />
              <span className="truncate">Rider App ({combinedDeliveries.length})</span>
            </button>
          </div>
        </header>

        <main className="flex-1 space-y-4 p-3 pb-24 sm:p-5 md:pb-8">
          {mode === "linehaul" && (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Ready Boxes at Harbor Pickup */}
              <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-white">
                      Harbor Dock Ready Crates ({readyBoxes.length})
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Scan &amp; load sealed Harbor Hub crates into reefer truck
                    </p>
                  </div>
                  <Package className="size-4 shrink-0 text-sky-400" />
                </div>

                {readyBoxes.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
                    <p>No Harbor crates waiting pickup.</p>
                    <Link
                      to="/harbor"
                      className="mt-1.5 inline-flex items-center gap-1 font-bold text-amber-300 hover:underline"
                    >
                      Print box label in Harbor Hub <ArrowRight className="size-3" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {readyBoxes.map((box) => {
                      const picked = selectedBoxIds.includes(box.id);
                      return (
                        <button
                          key={box.id}
                          type="button"
                          onClick={() => toggleBoxSelection(box.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition-colors",
                            picked
                              ? "border-sky-400 bg-sky-500/15"
                              : "border-slate-800 bg-slate-900",
                          )}
                        >
                          <div className="min-w-0">
                            <p className="font-mono font-extrabold text-sky-300">
                              {box.boxCode} • {box.netWeightKg}kg
                            </p>
                            <p className="truncate font-semibold text-white">
                              {box.speciesName} ({box.cutType})
                            </p>
                            <p className="truncate text-[10px] text-slate-400">
                              {box.targetHub} • {box.packedTempC}°C
                            </p>
                          </div>
                          <Badge
                            className={cn(
                              "shrink-0 text-[10px] font-bold",
                              picked
                                ? "bg-sky-400 text-slate-950"
                                : "bg-slate-800 text-slate-300",
                            )}
                          >
                            {picked ? "Selected" : "Tap Load"}
                          </Badge>
                        </button>
                      );
                    })}

                    <div className="grid grid-cols-1 gap-2 pt-1 min-[380px]:grid-cols-2">
                      <Input
                        value={truckNo}
                        onChange={(e) => setTruckNo(e.target.value)}
                        aria-label="Reefer Truck Number"
                        className="h-9 border-slate-700 bg-slate-900 font-mono text-xs text-white"
                      />
                      <Input
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        aria-label="Driver Name"
                        className="h-9 border-slate-700 bg-slate-900 text-xs text-white"
                      />
                    </div>

                    <Button
                      type="button"
                      onClick={handleLoadTruck}
                      className="h-11 w-full gap-2 rounded-2xl bg-sky-500 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
                    >
                      <Truck className="size-4" />
                      Dispatch Line-Haul Reefer Run
                    </Button>
                  </div>
                )}
              </div>

              {/* Active Line-Haul Trips */}
              <div className="space-y-3 lg:col-span-7">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Active Shore → City Runs
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1">
                  {opsState.lineHaulTrips.map((trip) => {
                    const tempOk = trip.cabinTempC <= maxTemp;
                    return (
                      <div
                        key={trip.id}
                        className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-mono text-xs font-extrabold text-sky-300">
                              {trip.tripCode} • {trip.truckNumber}
                            </span>
                            <p className="mt-0.5 text-sm font-bold text-white">
                              {trip.origin} → {trip.destination}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Driver: {trip.driverName} • {trip.boxIds.length} crate(s) •{" "}
                              {trip.etaText}
                            </p>
                          </div>
                          <Badge
                            className={cn(
                              "shrink-0 text-[10px] font-extrabold uppercase",
                              trip.stage === "arrived-hub"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : trip.stage === "in-transit"
                                  ? "bg-sky-500/20 text-sky-300"
                                  : "bg-amber-500/20 text-amber-300",
                            )}
                          >
                            {trip.stage}
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 p-3">
                          <div className="flex items-center gap-2">
                            <ThermometerSnowflake
                              className={cn("size-5 shrink-0", tempOk ? "text-cyan-400" : "text-rose-400")}
                            />
                            <div>
                              <p className="text-[10px] font-bold uppercase text-slate-400">
                                Cabin Temp
                              </p>
                              <p
                                className={cn(
                                  "font-mono text-base font-extrabold",
                                  tempOk ? "text-cyan-300" : "text-rose-400",
                                )}
                              >
                                {trip.cabinTempC}°C
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Input
                              type="number"
                              step="0.1"
                              value={tripTempInputs[trip.id] ?? String(trip.cabinTempC)}
                              onChange={(e) =>
                                setTripTempInputs((curr) => ({
                                  ...curr,
                                  [trip.id]: e.target.value,
                                }))
                              }
                              aria-label="Log cabin temp °C"
                              className="h-9 w-20 border-slate-700 bg-slate-950 font-mono text-xs font-bold text-white"
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleLogTemp(trip.id, trip.cabinTempC)}
                              className="h-9 rounded-xl bg-slate-800 px-3 text-xs font-bold text-cyan-300 hover:bg-slate-700"
                            >
                              Log °C
                            </Button>
                          </div>
                        </div>

                        {trip.stage !== "arrived-hub" && (
                          <Button
                            type="button"
                            onClick={() => {
                              advanceLineHaulStage(trip.id);
                              toast.success(
                                trip.stage === "loading"
                                  ? `${trip.tripCode} departed Kasimedu Harbor`
                                  : `${trip.tripCode} arrived at Chennai Cold Hub!`,
                              );
                            }}
                            className="mt-3 h-11 w-full gap-2 rounded-2xl bg-emerald-500 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                          >
                            <Navigation className="size-4 shrink-0" />
                            <span>
                              {trip.stage === "loading"
                                ? "Depart Harbor for Chennai"
                                : "Confirm Unloaded at Chennai Hub"}
                            </span>
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {mode === "rider" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <span>
                  Live synced with Storefront Orders — marking delivery complete updates the
                  customer&apos;s order tracker &amp; Admin Portal immediately.
                </span>
                <Link to="/" className="font-bold text-white underline">
                  Customer Storefront →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {combinedDeliveries.map((del) => {
                  const isDone = del.stage === "delivered";
                  return (
                    <div
                      key={del.id}
                      className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-950/90 p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-bold text-white">
                                {del.customerName}
                              </span>
                              {del.linkedStoreOrderId && (
                                <Badge className="bg-cyan-500/20 px-1.5 py-0 text-[9px] text-cyan-300">
                                  Live Order
                                </Badge>
                              )}
                            </div>
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                              <MapPin className="size-3 shrink-0 text-emerald-400" />
                              <span className="truncate">
                                {del.area} • {del.slot}
                              </span>
                            </p>
                          </div>
                          <Badge
                            className={cn(
                              "shrink-0 text-[10px] font-extrabold uppercase",
                              isDone
                                ? "bg-emerald-500/20 text-emerald-300"
                                : del.stage === "out-for-delivery"
                                  ? "bg-sky-500/20 text-sky-300"
                                  : "bg-amber-500/20 text-amber-300",
                            )}
                          >
                            {del.stage.replace(/-/g, " ")}
                          </Badge>
                        </div>

                        <p className="mt-2.5 rounded-xl bg-slate-900 p-2.5 text-xs text-slate-200">
                          {del.itemsSummary}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-emerald-300">
                            {formatINR(del.amountINR)} • {del.paymentType}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            OTP: <strong className="text-white">{del.otpCode}</strong>
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-slate-300">
                            <ThermometerSnowflake className="size-4 text-cyan-400" />
                            Bag: <strong>{del.bagTempC}°C</strong>
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                logRiderBagTemp(del.id, Number((del.bagTempC - 0.2).toFixed(1)))
                              }
                              className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-cyan-300"
                            >
                              -0.2°C
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                logRiderBagTemp(del.id, Number((del.bagTempC + 0.2).toFixed(1)))
                              }
                              className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-amber-300"
                            >
                              +0.2°C
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3">
                        {!isDone ? (
                          <div className="space-y-2">
                            {del.stage === "out-for-delivery" && (
                              <Input
                                value={proofNotes[del.id] ?? ""}
                                onChange={(e) =>
                                  setProofNotes((curr) => ({ ...curr, [del.id]: e.target.value }))
                                }
                                placeholder={`Enter handover note or OTP (${del.otpCode})`}
                                className="h-9 border-slate-700 bg-slate-900 text-xs text-white"
                              />
                            )}
                            <Button
                              type="button"
                              onClick={() => {
                                advanceDeliveryStage(
                                  del.id,
                                  proofNotes[del.id] || `Delivered OTP ${del.otpCode} verified`,
                                );
                                toast.success(`Delivery updated for ${del.customerName}`);
                              }}
                              className="h-11 w-full gap-2 rounded-2xl bg-emerald-500 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                            >
                              <ShieldCheck className="size-4 shrink-0" />
                              <span className="truncate">
                                {del.stage === "assigned"
                                  ? "Pick Up Sealed Pack from Hub"
                                  : del.stage === "picked-up"
                                    ? "Start Doorstep Delivery Route"
                                    : "Confirm Doorstep Delivery (POD)"}
                              </span>
                            </Button>
                          </div>
                        ) : (
                          <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="size-4 shrink-0" />
                            <span className="truncate">
                              Delivered • {del.proofNote || "Verified at doorstep"}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* Bottom Fleet Nav (< md only) */}
        <nav
          aria-label="Logistics navigation"
          className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md md:hidden"
        >
          <button
            type="button"
            onClick={() => setMode("linehaul")}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold",
              mode === "linehaul" ? "text-sky-400" : "text-slate-400",
            )}
          >
            <Truck className="size-4" />
            <span>Shore-to-City Truck</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("rider")}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold",
              mode === "rider" ? "text-emerald-400" : "text-slate-400",
            )}
          >
            <Bike className="size-4" />
            <span>Last-Mile Doorstep</span>
          </button>
        </nav>
      </div>
      </div>
    </PortalAuthGate>
  );
}
