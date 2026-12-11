import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  PackageCheck,
  Printer,
  QrCode,
  Scale,
  Scissors,
  ShieldCheck,
  ThermometerSnowflake,
} from "lucide-react";
import { toast } from "sonner";

import { PortalAuthGate } from "@/components/auth/PortalAuthGate";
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
import { useStorefront } from "@/lib/cart-context";
import { useOps, type HarborLot, type QualityGrade } from "@/lib/ops-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/harbor")({
  head: () => ({
    meta: [{ title: "Best Buys — Shore & Harbor Hub Rugged Tablet" }],
  }),
  component: HarborHubPortalPage,
});

type HarborStationTab = "receiving" | "qc-cold" | "cutting-labels";

const CUTTING_STATIONS = [
  "Station 1 • Fillet & Steak Line",
  "Station 2 • Master Butcher",
  "Station 3 • Shellfish Deveining",
];

const TARGET_HUBS = [
  "Anna Nagar Cold Hub",
  "Adyar Coastal Hub",
  "Velachery Dispatch Hub",
];

function HarborHubPortalPage() {
  const { managedProducts } = useStorefront();
  const {
    opsState,
    receiveCatchAtHarbor,
    updateHarborQuality,
    logHarborColdTemp,
    updateHarborCutting,
    generateHarborBoxLabel,
  } = useOps();

  const [stationTab, setStationTab] = useState<HarborStationTab>("receiving");
  const [selectedLotId, setSelectedLotId] = useState<string>(
    opsState.harborLots[0]?.id ?? "",
  );
  const [scaleWeights, setScaleWeights] = useState<Record<string, string>>({});
  const [intakeTemps, setIntakeTemps] = useState<Record<string, string>>({});

  const [coldTempInput, setColdTempInput] = useState("1.2");
  const [coldStageInput, setColdStageInput] = useState("Chill Room #2");
  const [coldNoteInput, setColdNoteInput] = useState("1:1 flake ice slurry replenished");

  const [cutStationInput, setCutStationInput] = useState<string>(
    CUTTING_STATIONS[0] ?? "Station 1 • Fillet & Steak Line",
  );
  const [cutTypeInput, setCutTypeInput] = useState("Tawa Fry Steaks");
  const [netPackInput, setNetPackInput] = useState("38.5");
  const [boxWeightInput, setBoxWeightInput] = useState("18");
  const [targetHubInput, setTargetHubInput] = useState<string>(
    TARGET_HUBS[0] ?? "Anna Nagar Cold Hub",
  );

  const incomingHauls = opsState.hauls.filter((h) => h.status !== "received-at-harbor");
  const activeLot: HarborLot | undefined =
    opsState.harborLots.find((l) => l.id === selectedLotId) ?? opsState.harborLots[0];

  const matchedProduct = activeLot
    ? managedProducts.find((p) => p.id === activeLot.productId)
    : undefined;
  const availableCuts = matchedProduct?.cuts?.length
    ? matchedProduct.cuts
    : ["Tawa Fry Steaks", "Curry Cut", "Whole Cleaned", "Peeled & Deveined"];

  const handleSelectLot = (lot: HarborLot) => {
    setSelectedLotId(lot.id);
    setCutStationInput(lot.cuttingStation);
    setCutTypeInput(lot.selectedCut);
    setNetPackInput(String(lot.netPackedKg));
  };

  const handleReceiveHaul = (haulId: string, defaultKg: number, defaultTemp: number) => {
    const wt = Number(scaleWeights[haulId] ?? defaultKg);
    const temp = Number(intakeTemps[haulId] ?? defaultTemp);
    const lotCode = receiveCatchAtHarbor(haulId, wt, temp);
    if (lotCode) {
      toast.success(`Haul weighed (${wt} kg) & created ${lotCode}`);
      setStationTab("qc-cold");
    }
  };

  const handleGradeChange = (grade: QualityGrade) => {
    if (!activeLot) return;
    updateHarborQuality(activeLot.id, grade, activeLot.sensoryChecks);
    toast.success(`${activeLot.lotCode} graded ${grade} — Fisherman payout ledger synced`);
  };

  const handleToggleCheck = (key: keyof HarborLot["sensoryChecks"]) => {
    if (!activeLot) return;
    const nextChecks = {
      ...activeLot.sensoryChecks,
      [key]: !activeLot.sensoryChecks[key],
    };
    updateHarborQuality(activeLot.id, activeLot.qualityGrade, nextChecks);
  };

  const handleLogCold = () => {
    if (!activeLot) return;
    const tempVal = Number(coldTempInput) || 1.2;
    logHarborColdTemp(activeLot.id, tempVal, coldStageInput, coldNoteInput);
    if (tempVal > opsState.cutoffRules.maxColdTempC) {
      toast.warning(`Temp ${tempVal}°C exceeds max ${opsState.cutoffRules.maxColdTempC}°C threshold!`);
    } else {
      toast.success(`Logged ${tempVal}°C cold-chain check for ${activeLot.lotCode}`);
    }
  };

  const handleSaveCut = () => {
    if (!activeLot) return;
    updateHarborCutting(
      activeLot.id,
      cutStationInput,
      cutTypeInput,
      Number(netPackInput) || activeLot.netPackedKg,
    );
    toast.success(`Cut yield updated (${activeLot.lotCode} • ${cutTypeInput})`);
  };

  const handlePrintBoxLabel = () => {
    if (!activeLot) return;
    const code = generateHarborBoxLabel(
      activeLot.id,
      Number(boxWeightInput) || activeLot.netPackedKg,
      targetHubInput,
    );
    if (code) {
      toast.success(`Thermal Box Label ${code} issued — ready for Line-Haul Truck pickup`);
    }
  };

  const maxTempThreshold = opsState.cutoffRules.maxColdTempC;

  return (
    <PortalAuthGate
      portalName="Shore / Harbor Hub Tablet"
      portalDescription="Sign in with Harbor Hub operator credentials (admin / admin123) to weigh catches, grade quality, log cold chain, and label crates."
      dark
    >
      <div className="min-h-screen overflow-x-hidden bg-stone-950 text-stone-100">
      <PortalSwitcherBar current="harbor" dark />

      {/* Rugged Tablet Shell */}
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6">
        <header className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-4 shadow-xl sm:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <AnimatedMascot character="girl" variant="sticker" mood="wave" size="sm" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-[family-name:var(--font-display)] text-lg font-bold text-white sm:text-2xl">
                    Shore / Harbor Hub Tablet
                  </h1>
                  <Badge className="bg-amber-400/20 text-[10px] font-extrabold uppercase text-amber-300">
                    Rugged Dock Ops
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-stone-400">
                  Kasimedu &amp; Royapuram Landing Center • Max {maxTempThreshold}°C • Cutoff{" "}
                  {opsState.cutoffRules.harborReceivingCutoff}
                </p>
              </div>
            </div>

            {/* Rugged KPI Tiles */}
            <div className="grid w-full grid-cols-3 gap-2 text-center md:w-auto">
              <div className="rounded-2xl border border-stone-800 bg-stone-950 px-3 py-2">
                <p className="text-[10px] font-bold uppercase text-stone-400">Dock Queue</p>
                <p className="text-lg font-extrabold text-amber-300">{incomingHauls.length}</p>
              </div>
              <div className="rounded-2xl border border-stone-800 bg-stone-950 px-3 py-2">
                <p className="text-[10px] font-bold uppercase text-stone-400">Harbor Lots</p>
                <p className="text-lg font-extrabold text-emerald-300">
                  {opsState.harborLots.length}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-800 bg-stone-950 px-3 py-2">
                <p className="text-[10px] font-bold uppercase text-stone-400">Boxes Ready</p>
                <p className="text-lg font-extrabold text-cyan-300">
                  {opsState.dispatchBoxes.filter((b) => b.status === "ready-pickup").length}
                </p>
              </div>
            </div>
          </div>

          {/* Oversized Tablet Gloved-Touch Workflow Tabs */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              {
                id: "receiving" as const,
                label: "1. Catch Receiving Queue",
                sub: `${incomingHauls.length} boat hauls waiting`,
                icon: Scale,
              },
              {
                id: "qc-cold" as const,
                label: "2. Quality Grading & Cold-Chain",
                sub: `${opsState.harborLots.length} active harbor lots`,
                icon: ThermometerSnowflake,
              },
              {
                id: "cutting-labels" as const,
                label: "3. Cutting Floor & Box Labels",
                sub: `${opsState.dispatchBoxes.length} boxes printed`,
                icon: QrCode,
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = stationTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStationTab(item.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all",
                    isActive
                      ? "border-amber-400 bg-amber-400 text-stone-950 shadow-md"
                      : "border-stone-800 bg-stone-950 text-stone-300 hover:border-stone-600",
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                  <div>
                    <p className="text-sm font-extrabold">{item.label}</p>
                    <p
                      className={cn(
                        "text-[11px] font-medium",
                        isActive ? "text-stone-900" : "text-stone-400",
                      )}
                    >
                      {item.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </header>

        <main className="mt-5">
          {/* STAGE 1: RECEIVING CATCH AT DOCK */}
          {stationTab === "receiving" && (
            <div className="grid gap-4 md:grid-cols-2">
              {incomingHauls.length === 0 ? (
                <div className="col-span-full rounded-3xl border-2 border-dashed border-stone-800 bg-stone-900/60 p-10 text-center">
                  <Factory className="mx-auto size-10 text-stone-500" />
                  <p className="mt-3 text-base font-bold text-stone-200">
                    All incoming vessel hauls have been received!
                  </p>
                  <p className="mt-1 text-xs text-stone-400">
                    Log a new haul or trigger shore arrival in the Fisherman App to see it here.
                  </p>
                </div>
              ) : (
                incomingHauls.map((haul) => (
                  <div
                    key={haul.id}
                    className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                            {haul.speciesName}
                          </h2>
                          <Badge
                            className={cn(
                              "text-[10px] font-extrabold",
                              haul.status === "shore-alerted"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-sky-500/20 text-sky-300",
                            )}
                          >
                            {haul.status === "shore-alerted"
                              ? "Shore Alerted • At Jetty"
                              : "En Route (At Sea)"}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-400">
                          {haul.vesselName} ({haul.captainName}) • {haul.shoreLandingPoint}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-amber-300">
                          {haul.loggedKg} kg declared
                        </p>
                        <p className="text-[11px] text-stone-400">Hold {haul.holdTempC}°C</p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-stone-950 p-3.5 min-[380px]:grid-cols-2">
                      <label className="space-y-1">
                        <span className="text-[11px] font-bold text-stone-300">
                          Dock Scale Weight (kg)
                        </span>
                        <Input
                          type="number"
                          step="0.1"
                          value={scaleWeights[haul.id] ?? String(haul.loggedKg)}
                          onChange={(e) =>
                            setScaleWeights((curr) => ({ ...curr, [haul.id]: e.target.value }))
                          }
                          className="h-12 border-stone-700 bg-stone-900 text-base font-extrabold text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] font-bold text-stone-300">
                          Intake Core Temp (°C)
                        </span>
                        <Input
                          type="number"
                          step="0.1"
                          value={intakeTemps[haul.id] ?? String(haul.holdTempC)}
                          onChange={(e) =>
                            setIntakeTemps((curr) => ({ ...curr, [haul.id]: e.target.value }))
                          }
                          className="h-12 border-stone-700 bg-stone-900 text-base font-extrabold text-white"
                        />
                      </label>
                    </div>

                    <Button
                      type="button"
                      onClick={() =>
                        handleReceiveHaul(haul.id, haul.loggedKg, haul.holdTempC)
                      }
                      className="mt-4 h-12 w-full gap-2 rounded-2xl bg-amber-400 text-sm font-extrabold text-stone-950 hover:bg-amber-300"
                    >
                      <Scale className="size-4" />
                      Confirm Dock Intake &amp; Generate Lot ID
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SPLIT VIEW FOR LOTS (STAGE 2 & STAGE 3) */}
          {(stationTab === "qc-cold" || stationTab === "cutting-labels") && (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left Tablet Rail: Active Harbor Lots */}
              <div className="space-y-2.5 lg:col-span-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-stone-400">
                  Select Harbor Lot ({opsState.harborLots.length})
                </p>
                {opsState.harborLots.map((lot) => {
                  const selected = lot.id === activeLot?.id;
                  return (
                    <button
                      key={lot.id}
                      type="button"
                      onClick={() => handleSelectLot(lot)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition-all",
                        selected
                          ? "border-amber-400 bg-stone-900 shadow-lg"
                          : "border-stone-800 bg-stone-900/60 hover:border-stone-700",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-extrabold text-amber-300">
                          {lot.lotCode}
                        </span>
                        <Badge
                          className={cn(
                            "text-[10px] font-extrabold",
                            lot.qualityGrade === "A+" || lot.qualityGrade === "A"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : lot.qualityGrade === "rejected"
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-stone-700 text-stone-200",
                          )}
                        >
                          {lot.qualityGrade === "pending"
                            ? "Pending QC"
                            : `Grade ${lot.qualityGrade}`}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-bold text-white">{lot.speciesName}</p>
                      <p className="text-[11px] text-stone-400">
                        {lot.vesselName} • {lot.receivedKg} kg ({lot.coldChainTempC}°C)
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Active Rugged Station Panel */}
              <div className="lg:col-span-8">
                {!activeLot ? (
                  <div className="rounded-3xl border border-stone-800 bg-stone-900 p-8 text-center text-sm text-stone-400">
                    No Harbor Lots yet. Receive catch from the Dock Queue first.
                  </div>
                ) : stationTab === "qc-cold" ? (
                  <div className="space-y-5">
                    {/* Quality Grading Card */}
                    <div className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
                        <div>
                          <span className="font-mono text-xs font-extrabold text-amber-300">
                            {activeLot.lotCode}
                          </span>
                          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                            Quality Grading &amp; Zero-Chemical Check
                          </h2>
                        </div>
                        <span className="text-xs text-stone-400">
                          Scale Weight: <strong>{activeLot.receivedKg} kg</strong> (Variance{" "}
                          {activeLot.varianceKg} kg)
                        </span>
                      </div>

                      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {(
                          [
                            ["clearEyes", "Clear Bright Eyes"],
                            ["firmFlesh", "Firm Elastic Flesh"],
                            ["seaOdor", "Fresh Ocean Breeze Odor"],
                            ["brightGills", "Crimson Red Gills"],
                            ["zeroChemicals", "Zero Ammonia / Formalin Strip"],
                          ] as const
                        ).map(([key, label]) => {
                          const checked = activeLot.sensoryChecks[key];
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleToggleCheck(key)}
                              className={cn(
                                "flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-bold transition-colors",
                                checked
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                                  : "border-stone-700 bg-stone-950 text-stone-400",
                              )}
                            >
                              <ShieldCheck className="size-4 shrink-0" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <Button
                          type="button"
                          onClick={() => handleGradeChange("A+")}
                          className={cn(
                            "h-12 rounded-2xl text-xs font-extrabold",
                            activeLot.qualityGrade === "A+"
                              ? "bg-emerald-500 text-stone-950"
                              : "bg-stone-800 text-stone-200 hover:bg-emerald-600",
                          )}
                        >
                          <CheckCircle2 className="mr-1.5 size-4" />
                          Grade A+ Export
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleGradeChange("A")}
                          className={cn(
                            "h-12 rounded-2xl text-xs font-extrabold",
                            activeLot.qualityGrade === "A"
                              ? "bg-cyan-400 text-stone-950"
                              : "bg-stone-800 text-stone-200 hover:bg-cyan-500 hover:text-stone-950",
                          )}
                        >
                          <ClipboardCheck className="mr-1.5 size-4" />
                          Grade A Fresh
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleGradeChange("rejected")}
                          className={cn(
                            "h-12 rounded-2xl text-xs font-extrabold",
                            activeLot.qualityGrade === "rejected"
                              ? "bg-rose-500 text-white"
                              : "bg-stone-800 text-rose-300 hover:bg-rose-600 hover:text-white",
                          )}
                        >
                          <AlertTriangle className="mr-1.5 size-4" />
                          Reject Batch
                        </Button>
                      </div>
                    </div>

                    {/* Cold-Chain Telemetry Card */}
                    <div className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-5">
                      <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
                        <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                          Cold-Chain Chill Tank Logger
                        </h3>
                        <Badge
                          className={cn(
                            "font-mono text-xs font-extrabold",
                            activeLot.coldChainTempC <= maxTempThreshold
                              ? "bg-cyan-500/20 text-cyan-300"
                              : "bg-rose-500/20 text-rose-300",
                          )}
                        >
                          Current: {activeLot.coldChainTempC}°C (Max {maxTempThreshold}°C)
                        </Badge>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Probe Temp (°C)
                          </span>
                          <Input
                            type="number"
                            step="0.1"
                            value={coldTempInput}
                            onChange={(e) => setColdTempInput(e.target.value)}
                            className="h-11 border-stone-700 bg-stone-950 font-extrabold text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Chill Stage
                          </span>
                          <Select value={coldStageInput} onValueChange={setColdStageInput}>
                            <SelectTrigger className="h-11 border-stone-700 bg-stone-950 text-xs font-bold text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Dock Intake">Dock Intake</SelectItem>
                              <SelectItem value="Chill Room #2">Chill Room #2</SelectItem>
                              <SelectItem value="RO Wash Tank">RO Wash Tank</SelectItem>
                              <SelectItem value="Blast Pre-Chill">Blast Pre-Chill</SelectItem>
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Slurry / Action Note
                          </span>
                          <Input
                            value={coldNoteInput}
                            onChange={(e) => setColdNoteInput(e.target.value)}
                            className="h-11 border-stone-700 bg-stone-950 text-xs text-white"
                          />
                        </label>
                      </div>

                      <Button
                        type="button"
                        onClick={handleLogCold}
                        className="mt-3 h-11 w-full gap-2 rounded-2xl bg-cyan-400 text-xs font-extrabold text-stone-950 hover:bg-cyan-300"
                      >
                        <ThermometerSnowflake className="size-4" />
                        Record Cold-Chain Reading
                      </Button>

                      <div className="mt-4 space-y-2">
                        {activeLot.coldLogs.map((cl) => (
                          <div
                            key={cl.id}
                            className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs"
                          >
                            <div>
                              <span className="font-bold text-stone-200">{cl.stage}</span>
                              <span className="ml-2 text-stone-400">• {cl.note}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-mono font-extrabold text-cyan-300">
                                {cl.tempC}°C
                              </span>
                              <span className="ml-2 text-[10px] text-stone-500">{cl.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Cleaning & Cutting Station */}
                    <div className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-5">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                        <div className="flex items-center gap-2">
                          <Scissors className="size-5 text-amber-300" />
                          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                            Cleaning &amp; Precision Cutting ({activeLot.lotCode})
                          </h2>
                        </div>
                        <Badge className="bg-emerald-500/20 text-xs font-bold text-emerald-300">
                          Yield {activeLot.yieldPercent}%
                        </Badge>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Cutting Bay
                          </span>
                          <Select value={cutStationInput} onValueChange={setCutStationInput}>
                            <SelectTrigger className="h-11 border-stone-700 bg-stone-950 text-xs font-semibold text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CUTTING_STATIONS.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">Cut Style</span>
                          <Select value={cutTypeInput} onValueChange={setCutTypeInput}>
                            <SelectTrigger className="h-11 border-stone-700 bg-stone-950 text-xs font-semibold text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {availableCuts.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Net Cleaned Weight (kg)
                          </span>
                          <Input
                            type="number"
                            step="0.5"
                            value={netPackInput}
                            onChange={(e) => setNetPackInput(e.target.value)}
                            className="h-11 border-stone-700 bg-stone-950 font-extrabold text-white"
                          />
                        </label>
                      </div>

                      <Button
                        type="button"
                        onClick={handleSaveCut}
                        className="mt-3 h-11 rounded-2xl bg-stone-800 px-5 text-xs font-extrabold text-white hover:bg-stone-700"
                      >
                        <Scissors className="mr-1.5 size-4" />
                        Update Cutting Output
                      </Button>
                    </div>

                    {/* Box Labeling & Dispatch Queue */}
                    <div className="rounded-3xl border-2 border-stone-800 bg-stone-900 p-5">
                      <div className="flex items-center gap-2 border-b border-stone-800 pb-3">
                        <Printer className="size-5 text-cyan-300" />
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                          Insulated Box Labeling &amp; QR Manifest
                        </h3>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-stone-300">
                            Crate Net Weight (kg)
                          </span>
                          <Input
                            type="number"
                            step="0.5"
                            value={boxWeightInput}
                            onChange={(e) => setBoxWeightInput(e.target.value)}
                            className="h-11 border-stone-700 bg-stone-950 font-extrabold text-white"
                          />
                        </label>
                        <label className="space-y-1 sm:col-span-2">
                          <span className="text-[11px] font-bold text-stone-300">
                            Destination Cold Hub
                          </span>
                          <Select value={targetHubInput} onValueChange={setTargetHubInput}>
                            <SelectTrigger className="h-11 border-stone-700 bg-stone-950 text-xs font-bold text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TARGET_HUBS.map((h) => (
                                <SelectItem key={h} value={h}>
                                  {h}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </label>
                      </div>

                      <Button
                        type="button"
                        onClick={handlePrintBoxLabel}
                        className="mt-3 h-12 w-full gap-2 rounded-2xl bg-amber-400 text-sm font-extrabold text-stone-950 hover:bg-amber-300"
                      >
                        <QrCode className="size-4 shrink-0" />
                        <span className="truncate">Generate QR Box Label &amp; Queue</span>
                      </Button>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-400">
                          Issued Thermal Labels ({opsState.dispatchBoxes.length})
                        </span>
                        <Link
                          to="/logistics"
                          className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:underline"
                        >
                          Dispatch in Fleet App <ArrowRight className="size-3.5" />
                        </Link>
                      </div>

                      {/* Issued Thermal Labels */}
                      <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                        {opsState.dispatchBoxes.map((box) => (
                          <div
                            key={box.id}
                            className="rounded-2xl border border-stone-700 bg-stone-950 p-3.5 font-mono text-[11px]"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-amber-300">
                                {box.boxCode}
                              </span>
                              <Badge className="bg-stone-800 text-[9px] font-bold uppercase text-cyan-300">
                                {box.status}
                              </Badge>
                            </div>
                            <p className="mt-1 font-sans text-xs font-bold text-white">
                              {box.speciesName} — {box.cutType}
                            </p>
                            <p className="text-stone-400">
                              {box.netWeightKg}kg • Grade {box.grade} • {box.packedTempC}°C
                            </p>
                            <div className="mt-2 flex items-center justify-between border-t border-dashed border-stone-800 pt-2 text-[10px] text-stone-400">
                              <span>{box.targetHub}</span>
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <PackageCheck className="size-3" />
                                {box.packedAt}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
      </div>
    </PortalAuthGate>
  );
}
