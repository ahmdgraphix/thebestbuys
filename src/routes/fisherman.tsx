import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Anchor,
  CheckCircle2,
  ClipboardList,
  Compass,
  Fish,
  Navigation,
  Plus,
  Radio,
  RefreshCw,
  ThermometerSnowflake,
  Waves,
  Wifi,
  WifiOff,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import { PortalSwitcherBar } from "@/components/storefront/PortalSwitcherBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOps } from "@/lib/ops-context";
import { formatINR } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/fisherman")({
  head: () => ({
    meta: [{ title: "Best Buys — Fisherman & Boat Captain Mobile App" }],
  }),
  component: FishermanPortalPage,
});

type FishermanTab = "demand" | "log" | "arrival" | "logs";

const LANDING_POINTS = [
  "Kasimedu Gate 1",
  "Kasimedu Gate 2",
  "Royapuram Jetty",
  "Pazhaverkadu Landing",
];

function FishermanPortalPage() {
  const {
    opsState,
    demandSupply,
    isOfflineMode,
    setOfflineMode,
    offlineQueue,
    logHaulAtSea,
    triggerShoreArrival,
    syncOfflineQueue,
  } = useOps();

  const [tab, setTab] = useState<FishermanTab>("demand");
  const [vesselId, setVesselId] = useState(opsState.vessels[0]?.id ?? "v-kadal-queen");
  const [productId, setProductId] = useState<number>(demandSupply[0]?.productId ?? 1);
  const [loggedKg, setLoggedKg] = useState("25");
  const [holdTempC, setHoldTempC] = useState("1.2");
  const [zone, setZone] = useState("Offshore Coromandel Sector B");
  const [catchMethod, setCatchMethod] = useState("Hook & Line");
  const [estimatedGrade, setEstimatedGrade] = useState<"A+" | "A">("A+");
  const [landingPoint, setLandingPoint] = useState("Kasimedu Gate 1");
  const [etaText, setEtaText] = useState("Landed • Berth 2 Dockside");

  const activeVessel =
    opsState.vessels.find((v) => v.id === vesselId) ?? opsState.vessels[0]!;

  const handleSubmitHaul = (e: FormEvent) => {
    e.preventDefault();
    const res = logHaulAtSea({
      vesselId: activeVessel.id,
      productId,
      loggedKg: Number(loggedKg) || 15,
      holdTempC: Number(holdTempC) || 1.2,
      zone,
      catchMethod,
      estimatedGrade,
      shoreLandingPoint: landingPoint,
    });
    if (res.queuedOffline) {
      toast.warning("Saved locally in offline vault — tap Sync when near shore!");
    } else {
      toast.success("Catch haul logged & pushed to Harbor Demand Radar");
    }
    setTab("logs");
  };

  const handleArrival = () => {
    const res = triggerShoreArrival(activeVessel.id, etaText, landingPoint);
    if (res.queuedOffline) {
      toast.warning("Arrival ping queued offline for VHF/4G burst sync");
    } else {
      toast.success(`${activeVessel.name} shore arrival broadcast to Harbor Hub!`);
    }
  };

  const handleSync = () => {
    const count = syncOfflineQueue();
    if (count > 0) {
      toast.success(`Synced ${count} queued offline sea log${count > 1 ? "s" : ""} to Harbor!`);
    } else {
      toast.info("All sea logs are already up to date");
    }
  };

  const totalDemandedKg = demandSupply.reduce((s, d) => s + d.targetKg, 0);
  const totalLoggedKg = demandSupply.reduce((s, d) => s + d.totalSupplyKg, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <PortalSwitcherBar current="fisherman" dark />

      {/* Mobile App Container */}
      <div className="mx-auto flex min-h-[calc(100vh-44px)] max-w-md flex-col border-x border-slate-800 bg-slate-900 shadow-2xl">
        {/* Top Marine Header + Offline Toggle */}
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AnimatedMascot character="boy" variant="sticker" mood="wave" size="xs" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                    Captain SeaLog
                  </span>
                  <Badge className="bg-cyan-500/20 px-1.5 py-0 text-[9px] font-bold text-cyan-300">
                    Offline-First
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400">
                  Cutoff {opsState.cutoffRules.demandLockTime} • Fleet Target{" "}
                  {opsState.cutoffRules.minBoatTargetKg} kg/boat
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !isOfflineMode;
                setOfflineMode(next);
                toast(next ? "Simulated At-Sea Offline Mode ON" : "Network signal restored");
              }}
              aria-label="Toggle offline simulation mode"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition-colors",
                isOfflineMode
                  ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
              )}
            >
              {isOfflineMode ? <WifiOff className="size-3.5" /> : <Wifi className="size-3.5" />}
              {isOfflineMode ? "Offline Sea" : "4G Signal"}
            </button>
          </div>

          {/* Vessel Selector */}
          <div className="mt-3 flex items-center gap-2">
            <Select value={activeVessel.id} onValueChange={setVesselId}>
              <SelectTrigger className="h-9 flex-1 border-slate-700 bg-slate-900 text-xs font-bold text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {opsState.vessels.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name} • {v.captain} ({v.regNo})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge
              className={cn(
                "shrink-0 px-2 py-1 text-[10px] font-extrabold uppercase",
                activeVessel.status === "landed"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : activeVessel.status === "inbound"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-sky-500/20 text-sky-300",
              )}
            >
              {activeVessel.status}
            </Badge>
          </div>

          {/* Pending Offline Sync Banner */}
          {offlineQueue.length > 0 && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
              <span>
                <strong>{offlineQueue.length}</strong> offline sea log
                {offlineQueue.length > 1 ? "s" : ""} cached on device
              </span>
              <Button
                type="button"
                size="sm"
                onClick={handleSync}
                className="h-7 gap-1 rounded-full bg-amber-400 px-3 text-[11px] font-extrabold text-slate-950 hover:bg-amber-300"
              >
                <RefreshCw className="size-3" />
                Sync Now
              </Button>
            </div>
          )}
        </header>

        {/* Scrollable Mobile Content */}
        <main className="flex-1 space-y-4 p-4 pb-24">
          {tab === "demand" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Tonight&apos;s Catch Target
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                    {totalDemandedKg} kg
                  </p>
                  <p className="text-[11px] text-cyan-300">Aggregated Chennai Orders</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Logged &amp; Verified
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-emerald-300">
                    {totalLoggedKg} kg
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Across {opsState.hauls.length} boat hauls
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Species Demand Quotas
                </h2>
                <span className="text-[11px] font-semibold text-cyan-300">
                  Shore Payout Rate Shown
                </span>
              </div>

              <div className="space-y-2.5">
                {demandSupply.map((item) => {
                  const pct = Math.min(100, item.fillRatePct);
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-white">
                              {item.speciesName}
                            </span>
                            {item.shortfallKg > 0 && (
                              <Badge className="bg-rose-500/20 px-1.5 py-0 text-[9px] font-bold text-rose-300">
                                Need {item.shortfallKg}kg
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {item.tamil} • {item.preOrders} pre-orders
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-extrabold text-emerald-300">
                            {formatINR(item.shoreRatePerKg)}/kg
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {item.totalSupplyKg}/{item.targetKg} kg
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{ width: `${pct}%` }}
                          className={cn(
                            "h-full rounded-full transition-all",
                            pct >= 100
                              ? "bg-emerald-400"
                              : pct >= 60
                                ? "bg-cyan-400"
                                : "bg-amber-400",
                          )}
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          Sea: {item.loggedAtSeaKg}kg • Harbor: {item.harborVerifiedKg}kg
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setProductId(item.productId);
                            setTab("log");
                          }}
                          className="h-7 gap-1 rounded-full bg-cyan-500 px-3 text-[11px] font-extrabold text-slate-950 hover:bg-cyan-400"
                        >
                          <Plus className="size-3" />
                          Log Catch
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "log" && (
            <form
              onSubmit={handleSubmitHaul}
              className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950/90 p-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                    Log Actual Haul at Sea
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    GPS: {activeVessel.gps} • Ice Hold {activeVessel.iceCapacityPct}%
                  </p>
                </div>
                <Compass className="size-5 text-cyan-400" />
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-slate-300">Catch Species</span>
                <Select
                  value={String(productId)}
                  onValueChange={(v) => setProductId(Number(v))}
                >
                  <SelectTrigger className="h-11 border-slate-700 bg-slate-900 text-sm font-semibold text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {demandSupply.map((d) => (
                      <SelectItem key={d.productId} value={String(d.productId)}>
                        {d.speciesName} (Need {d.shortfallKg}kg)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-300">Weight Caught (kg)</span>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={1}
                    step="0.5"
                    value={loggedKg}
                    onChange={(e) => setLoggedKg(e.target.value)}
                    className="h-12 border-slate-700 bg-slate-900 text-lg font-extrabold text-white"
                  />
                  {[15, 25, 50].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLoggedKg(String(preset))}
                      className="h-12 shrink-0 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-extrabold text-cyan-300 hover:border-cyan-500"
                    >
                      {preset}kg
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-300">
                    Slurry Hold Temp (°C)
                  </span>
                  <Input
                    type="number"
                    step="0.1"
                    value={holdTempC}
                    onChange={(e) => setHoldTempC(e.target.value)}
                    className="h-11 border-slate-700 bg-slate-900 font-bold text-white"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-300">Est. Grade</span>
                  <Select
                    value={estimatedGrade}
                    onValueChange={(v) => setEstimatedGrade(v as "A+" | "A")}
                  >
                    <SelectTrigger className="h-11 border-slate-700 bg-slate-900 font-bold text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">Grade A+ Export</SelectItem>
                      <SelectItem value="A">Grade A Fresh</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-300">Fishing Method</span>
                  <Select value={catchMethod} onValueChange={setCatchMethod}>
                    <SelectTrigger className="h-11 border-slate-700 bg-slate-900 text-xs font-semibold text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hook & Line">Hook &amp; Line</SelectItem>
                      <SelectItem value="Day-Boat Net">Day-Boat Net</SelectItem>
                      <SelectItem value="Gill Net">Gill Net</SelectItem>
                      <SelectItem value="Trap Pot">Trap Pot</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-300">Target Jetty</span>
                  <Select value={landingPoint} onValueChange={setLandingPoint}>
                    <SelectTrigger className="h-11 border-slate-700 bg-slate-900 text-xs font-semibold text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANDING_POINTS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-slate-300">Offshore Catch Zone</span>
                <Input
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="h-10 border-slate-700 bg-slate-900 text-xs text-white"
                />
              </label>

              <Button
                type="submit"
                className={cn(
                  "h-12 w-full gap-2 rounded-2xl text-sm font-extrabold",
                  isOfflineMode
                    ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                    : "bg-cyan-500 text-slate-950 hover:bg-cyan-400",
                )}
              >
                <Fish className="size-4" />
                {isOfflineMode ? "Queue Haul Offline on Device" : "Transmit Haul to Harbor"}
              </Button>
            </form>
          )}

          {tab === "arrival" && (
            <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
                  <Radio className="size-6" />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                    Trigger Shore Arrival
                  </h2>
                  <p className="text-xs text-slate-400">
                    Alerts Harbor Hub Receiving &amp; QC teams before dock berthing.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Active Vessel</span>
                  <span className="font-bold text-white">{activeVessel.name}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Captain / Crew</span>
                  <span className="font-bold text-white">
                    {activeVessel.captain} ({activeVessel.crewCount} crew)
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Current Status</span>
                  <span className="font-extrabold uppercase text-cyan-300">
                    {activeVessel.status}
                  </span>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-slate-300">Landing Jetty / Gate</span>
                <Select value={landingPoint} onValueChange={setLandingPoint}>
                  <SelectTrigger className="h-11 border-slate-700 bg-slate-900 text-xs font-bold text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANDING_POINTS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-slate-300">Docking ETA / Berth Note</span>
                <Input
                  value={etaText}
                  onChange={(e) => setEtaText(e.target.value)}
                  className="h-11 border-slate-700 bg-slate-900 text-xs font-semibold text-white"
                />
              </label>

              <Button
                type="button"
                onClick={handleArrival}
                className="h-14 w-full gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <Navigation className="size-5" />
                {isOfflineMode
                  ? "Queue Shore Arrival Alert (Offline)"
                  : "Trigger Shore Arrival Beacon Now"}
              </Button>
            </div>
          )}

          {tab === "logs" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Sea Haul Telemetry ({opsState.hauls.length})
                </h2>
                <span className="text-[11px] text-cyan-300">Auto-links to Harbor Hub</span>
              </div>

              {offlineQueue.map((item, idx) => (
                <div
                  key={`${item.queuedAt}-${idx}`}
                  className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">
                      QUEUED OFFLINE • {item.kind.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-amber-200">{item.queuedAt}</span>
                  </div>
                  <p className="mt-1 text-slate-200">
                    {item.kind === "haul"
                      ? `${item.haul.speciesName} — ${item.haul.loggedKg} kg (${item.haul.vesselName})`
                      : `Arrival trigger for vessel ${item.vesselId} at ${item.landingPoint}`}
                  </p>
                </div>
              ))}

              {opsState.hauls.map((haul) => (
                <div
                  key={haul.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">{haul.speciesName}</p>
                      <p className="text-[11px] text-slate-400">
                        {haul.vesselName} • {haul.shoreLandingPoint} • {haul.loggedAt}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        "text-[10px] font-extrabold",
                        haul.status === "received-at-harbor"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : haul.status === "shore-alerted"
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-slate-800 text-slate-300",
                      )}
                    >
                      {haul.status === "received-at-harbor"
                        ? "Harbor Received"
                        : haul.status === "shore-alerted"
                          ? "Shore Alerted"
                          : "At Sea"}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                    <span className="font-extrabold text-cyan-300">{haul.loggedKg} kg</span>
                    <span className="inline-flex items-center gap-1">
                      <ThermometerSnowflake className="size-3.5 text-sky-400" />
                      {haul.holdTempC}°C slurry
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="size-3.5 text-emerald-400" />
                      Est. {haul.estimatedGrade}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Waves className="size-3.5" />
                      {haul.catchMethod}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Bottom Mobile App Navigation */}
        <nav
          aria-label="Fisherman app tabs"
          className="sticky bottom-0 z-30 grid grid-cols-4 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md"
        >
          {(
            [
              { id: "demand", label: "Demand", icon: Fish },
              { id: "log", label: "Log Haul", icon: Plus },
              { id: "arrival", label: "Arrival", icon: Anchor },
              { id: "logs", label: "Sea Logs", icon: ClipboardList },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors",
                  active ? "text-cyan-400" : "text-slate-400 hover:text-slate-200",
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
