import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useStorefront } from "@/lib/cart-context";
import {
  fetchLiveSnapshot,
  pushLiveSlice,
  subscribeLiveStream,
} from "@/lib/live-sync-hub";
import {
  hydrateOpsFromSupabase,
  subscribeSupabaseRealtime,
  syncAllOpsToSupabase,
} from "@/lib/supabase-sync";

const OPS_STORAGE_KEY = "bestbuys:ops:v1";
const FISHERMAN_OFFLINE_KEY = "bestbuys:fisherman-offline:v1";

export type VesselStatus = "at-sea" | "inbound" | "landed";

export type FishingVessel = {
  id: string;
  name: string;
  regNo: string;
  captain: string;
  harbor: string;
  phone: string;
  upiId: string;
  status: VesselStatus;
  zone: string;
  gps: string;
  etaText: string;
  iceCapacityPct: number;
  crewCount: number;
};

export type CatchDemandItem = {
  id: string;
  productId: number;
  speciesName: string;
  tamil: string;
  targetKg: number;
  preOrders: number;
  shoreRatePerKg: number;
  priority: "critical" | "high" | "normal";
};

export type CatchHaulStatus =
  | "queued-offline"
  | "at-sea"
  | "shore-alerted"
  | "received-at-harbor";

export type CatchHaul = {
  id: string;
  vesselId: string;
  vesselName: string;
  captainName: string;
  productId: number;
  speciesName: string;
  loggedKg: number;
  holdTempC: number;
  zone: string;
  gpsCoords: string;
  catchMethod: string;
  estimatedGrade: "A+" | "A";
  loggedAt: string;
  status: CatchHaulStatus;
  shoreLandingPoint: string;
  arrivalTriggeredAt?: string;
};

export type OfflineActionPayload =
  | {
      kind: "haul";
      queuedAt: string;
      haul: Omit<CatchHaul, "status">;
    }
  | {
      kind: "arrival";
      queuedAt: string;
      vesselId: string;
      etaText: string;
      landingPoint: string;
    };

export type HarborLotStage =
  | "receiving"
  | "grading"
  | "cold-logged"
  | "cutting"
  | "labeled";

export type QualityGrade = "pending" | "A+" | "A" | "rejected";

export type ColdChainReading = {
  id: string;
  time: string;
  tempC: number;
  stage: string;
  note: string;
};

export type HarborLot = {
  id: string;
  lotCode: string;
  haulId: string;
  vesselId: string;
  vesselName: string;
  captainName: string;
  productId: number;
  speciesName: string;
  declaredKg: number;
  receivedKg: number;
  varianceKg: number;
  qualityGrade: QualityGrade;
  sensoryChecks: {
    clearEyes: boolean;
    firmFlesh: boolean;
    seaOdor: boolean;
    brightGills: boolean;
    zeroChemicals: boolean;
  };
  coldChainTempC: number;
  iceRatio: string;
  coldLogs: ColdChainReading[];
  cuttingStation: string;
  selectedCut: string;
  netPackedKg: number;
  yieldPercent: number;
  stage: HarborLotStage;
  receivedAt: string;
};

export type DispatchBoxStatus =
  | "ready-pickup"
  | "line-haul"
  | "chennai-hub"
  | "delivered";

export type DispatchBox = {
  id: string;
  boxCode: string;
  lotCode: string;
  lotId: string;
  vesselName: string;
  speciesName: string;
  cutType: string;
  netWeightKg: number;
  grade: "A+" | "A";
  packedTempC: number;
  targetHub: string;
  packedAt: string;
  qrPayload: string;
  status: DispatchBoxStatus;
  tripId?: string;
};

export type LineHaulStage = "loading" | "in-transit" | "arrived-hub";

export type LineHaulTrip = {
  id: string;
  tripCode: string;
  truckNumber: string;
  driverName: string;
  driverPhone: string;
  origin: string;
  destination: string;
  boxIds: string[];
  cabinTempC: number;
  tempLogs: { id: string; time: string; tempC: number; note: string }[];
  stage: LineHaulStage;
  etaText: string;
};

export type DeliveryStage =
  | "assigned"
  | "picked-up"
  | "out-for-delivery"
  | "delivered";

export type LastMileDelivery = {
  id: string;
  linkedStoreOrderId?: string;
  customerName: string;
  area: string;
  slot: string;
  itemsSummary: string;
  riderName: string;
  vehicleNo: string;
  bagTempC: number;
  amountINR: number;
  paymentType: string;
  otpCode: string;
  stage: DeliveryStage;
  proofNote?: string;
};

export type BatchCutoffRules = {
  demandLockTime: string;
  fleetDepartureTime: string;
  harborReceivingCutoff: string;
  maxColdTempC: number;
  preOrderBufferPct: number;
  minBoatTargetKg: number;
  autoSwitchShortfallToArriving: boolean;
};

export type DynamicPricingLog = {
  id: string;
  productId: number;
  speciesName: string;
  oldPrice: number;
  newPrice: number;
  pctChange: number;
  reason: string;
  appliedAt: string;
};

export type ShortfallActionType =
  | "switch-arriving"
  | "reroute-vessel"
  | "upgrade-cut"
  | "notify-refund";

export type ShortfallResolution = {
  id: string;
  productId: number;
  speciesName: string;
  shortfallKg: number;
  action: ShortfallActionType;
  note: string;
  resolvedAt: string;
};

export type PayoutStatus = "pending" | "approved" | "paid";

export type FishermanPayout = {
  id: string;
  vesselId: string;
  vesselName: string;
  captainName: string;
  upiId: string;
  acceptedKg: number;
  avgRatePerKg: number;
  grossAmount: number;
  iceFuelAdvance: number;
  netPayable: number;
  status: PayoutStatus;
  utrRef?: string;
  updatedAt: string;
};

export type OpsState = {
  vessels: FishingVessel[];
  catchDemands: CatchDemandItem[];
  hauls: CatchHaul[];
  harborLots: HarborLot[];
  dispatchBoxes: DispatchBox[];
  lineHaulTrips: LineHaulTrip[];
  lastMileDeliveries: LastMileDelivery[];
  cutoffRules: BatchCutoffRules;
  pricingLogs: DynamicPricingLog[];
  shortfallResolutions: ShortfallResolution[];
  fishermanPayouts: FishermanPayout[];
};

const SEED_VESSELS: FishingVessel[] = [
  {
    id: "v-kadal-queen",
    name: "MV Kadal Queen",
    regNo: "TN-01-FV-402",
    captain: "Capt. Selvam K.",
    harbor: "Kasimedu Fishing Harbour",
    phone: "+91 98401 44102",
    upiId: "selvam.kadal@okicici",
    status: "inbound",
    zone: "Offshore Coromandel Sector B",
    gps: "13.1842° N, 80.4910° E",
    etaText: "ETA 06:25 AM • 6.4 NM",
    iceCapacityPct: 88,
    crewCount: 7,
  },
  {
    id: "v-alaigal",
    name: "Alaigal Express",
    regNo: "TN-01-FV-884",
    captain: "Capt. Murugesan R.",
    harbor: "Royapuram Jetty",
    phone: "+91 98409 72811",
    upiId: "murugesan.boat@oksbi",
    status: "at-sea",
    zone: "Deep Shelf Reef 18 NM",
    gps: "13.2415° N, 80.6120° E",
    etaText: "Trawling • ETA 07:10 AM",
    iceCapacityPct: 92,
    crewCount: 6,
  },
  {
    id: "v-sea-breeze",
    name: "Sea Breeze IV",
    regNo: "TN-12-FV-119",
    captain: "Capt. Antony D.",
    harbor: "Pazhaverkadu Landing",
    phone: "+91 94442 61209",
    upiId: "antony.reef@okaxis",
    status: "landed",
    zone: "Pulicat Outer Bank",
    gps: "13.4180° N, 80.3402° E",
    etaText: "Landed • Dock Berth 3",
    iceCapacityPct: 84,
    crewCount: 5,
  },
];

const SEED_DEMANDS: CatchDemandItem[] = [
  {
    id: "dem-1",
    productId: 1,
    speciesName: "King-Fish / Seer Fish",
    tamil: "வஞ்சிரம் மீன்",
    targetKg: 85,
    preOrders: 112,
    shoreRatePerKg: 760,
    priority: "critical",
  },
  {
    id: "dem-3",
    productId: 3,
    speciesName: "White Pomfret",
    tamil: "வெள்ளை வவ்வால் மீன்",
    targetKg: 55,
    preOrders: 68,
    shoreRatePerKg: 810,
    priority: "high",
  },
  {
    id: "dem-20",
    productId: 20,
    speciesName: "White Prawns",
    tamil: "வெள்ளை இறால்",
    targetKg: 95,
    preOrders: 134,
    shoreRatePerKg: 420,
    priority: "critical",
  },
  {
    id: "dem-23",
    productId: 23,
    speciesName: "Blue Swimmer Crab / Sea Crab",
    tamil: "நீலக்கால் நண்டு",
    targetKg: 45,
    preOrders: 52,
    shoreRatePerKg: 440,
    priority: "normal",
  },
  {
    id: "dem-26",
    productId: 26,
    speciesName: "Indian Squid",
    tamil: "ஊசி கணவா",
    targetKg: 40,
    preOrders: 44,
    shoreRatePerKg: 350,
    priority: "normal",
  },
  {
    id: "dem-7",
    productId: 7,
    speciesName: "Indian Mackerel",
    tamil: "கானாங்கெளுத்தி",
    targetKg: 60,
    preOrders: 78,
    shoreRatePerKg: 210,
    priority: "high",
  },
];

const SEED_HAULS: CatchHaul[] = [
  {
    id: "haul-101",
    vesselId: "v-sea-breeze",
    vesselName: "Sea Breeze IV",
    captainName: "Capt. Antony D.",
    productId: 1,
    speciesName: "King-Fish / Seer Fish",
    loggedKg: 52,
    holdTempC: 1.1,
    zone: "Pulicat Outer Bank",
    gpsCoords: "13.4180° N, 80.3402° E",
    catchMethod: "Hook & Line",
    estimatedGrade: "A+",
    loggedAt: "04:40 AM",
    status: "received-at-harbor",
    shoreLandingPoint: "Kasimedu Gate 2",
    arrivalTriggeredAt: "06:15 AM",
  },
  {
    id: "haul-102",
    vesselId: "v-kadal-queen",
    vesselName: "MV Kadal Queen",
    captainName: "Capt. Selvam K.",
    productId: 20,
    speciesName: "White Prawns",
    loggedKg: 64,
    holdTempC: 1.4,
    zone: "Offshore Coromandel Sector B",
    gpsCoords: "13.1842° N, 80.4910° E",
    catchMethod: "Day-Boat Net",
    estimatedGrade: "A",
    loggedAt: "05:15 AM",
    status: "shore-alerted",
    shoreLandingPoint: "Kasimedu Gate 1",
    arrivalTriggeredAt: "06:20 AM",
  },
  {
    id: "haul-103",
    vesselId: "v-alaigal",
    vesselName: "Alaigal Express",
    captainName: "Capt. Murugesan R.",
    productId: 3,
    speciesName: "White Pomfret",
    loggedKg: 28,
    holdTempC: 1.2,
    zone: "Deep Shelf Reef 18 NM",
    gpsCoords: "13.2415° N, 80.6120° E",
    catchMethod: "Gill Net",
    estimatedGrade: "A+",
    loggedAt: "05:35 AM",
    status: "at-sea",
    shoreLandingPoint: "Royapuram Jetty",
  },
  {
    id: "haul-104",
    vesselId: "v-sea-breeze",
    vesselName: "Sea Breeze IV",
    captainName: "Capt. Antony D.",
    productId: 23,
    speciesName: "Blue Swimmer Crab / Sea Crab",
    loggedKg: 48,
    holdTempC: 1.6,
    zone: "Pulicat Outer Bank",
    gpsCoords: "13.4180° N, 80.3402° E",
    catchMethod: "Trap Pot",
    estimatedGrade: "A",
    loggedAt: "05:05 AM",
    status: "shore-alerted",
    shoreLandingPoint: "Kasimedu Gate 2",
    arrivalTriggeredAt: "06:15 AM",
  },
];

const SEED_HARBOR_LOTS: HarborLot[] = [
  {
    id: "lot-201",
    lotCode: "LOT-KAS-901",
    haulId: "haul-101",
    vesselId: "v-sea-breeze",
    vesselName: "Sea Breeze IV",
    captainName: "Capt. Antony D.",
    productId: 1,
    speciesName: "King-Fish / Seer Fish",
    declaredKg: 52,
    receivedKg: 51.4,
    varianceKg: -0.6,
    qualityGrade: "A+",
    sensoryChecks: {
      clearEyes: true,
      firmFlesh: true,
      seaOdor: true,
      brightGills: true,
      zeroChemicals: true,
    },
    coldChainTempC: 1.2,
    iceRatio: "1:1 Flake Slurry",
    coldLogs: [
      {
        id: "cl-1",
        time: "06:22 AM",
        tempC: 1.4,
        stage: "Dock Intake",
        note: "Flake ice slurry topped up at Berth 3",
      },
      {
        id: "cl-2",
        time: "06:55 AM",
        tempC: 1.2,
        stage: "Chill Room #2",
        note: "Zero-ammonia dip strip verified negative",
      },
    ],
    cuttingStation: "Station 2 • Master Butcher",
    selectedCut: "Tawa Fry Steaks",
    netPackedKg: 38.5,
    yieldPercent: 75,
    stage: "labeled",
    receivedAt: "06:20 AM",
  },
];

const SEED_BOXES: DispatchBox[] = [
  {
    id: "box-301",
    boxCode: "BOX-CHN-4401",
    lotCode: "LOT-KAS-901",
    lotId: "lot-201",
    vesselName: "Sea Breeze IV",
    speciesName: "King-Fish / Seer Fish",
    cutType: "Tawa Fry Steaks",
    netWeightKg: 19.5,
    grade: "A+",
    packedTempC: 1.2,
    targetHub: "Anna Nagar Cold Hub",
    packedAt: "07:12 AM",
    qrPayload: "BB|LOT-KAS-901|BOX-CHN-4401|19.5KG|A+|1.2C",
    status: "line-haul",
    tripId: "trip-501",
  },
  {
    id: "box-302",
    boxCode: "BOX-CHN-4402",
    lotCode: "LOT-KAS-901",
    lotId: "lot-201",
    vesselName: "Sea Breeze IV",
    speciesName: "King-Fish / Seer Fish",
    cutType: "Curry Cut",
    netWeightKg: 19,
    grade: "A+",
    packedTempC: 1.1,
    targetHub: "Adyar Coastal Hub",
    packedAt: "07:18 AM",
    qrPayload: "BB|LOT-KAS-901|BOX-CHN-4402|19.0KG|A+|1.1C",
    status: "ready-pickup",
  },
];

const SEED_TRIPS: LineHaulTrip[] = [
  {
    id: "trip-501",
    tripCode: "LH-KAS-CHN-01",
    truckNumber: "TN-04-BB-4018",
    driverName: "Murugan P.",
    driverPhone: "+91 98412 55310",
    origin: "Kasimedu Harbor Hub",
    destination: "Chennai Central Cold Hub (Anna Nagar)",
    boxIds: ["box-301"],
    cabinTempC: 1.5,
    tempLogs: [
      { id: "tl-1", time: "07:20 AM", tempC: 1.6, note: "Pre-cooled reefer door sealed" },
      { id: "tl-2", time: "07:45 AM", tempC: 1.5, note: "En route via Ennore High Rd" },
    ],
    stage: "in-transit",
    etaText: "18 mins to Anna Nagar Hub",
  },
];

const SEED_DELIVERIES: LastMileDelivery[] = [
  {
    id: "del-801",
    customerName: "Anitha Sundaram",
    area: "Anna Nagar West, Chennai",
    slot: "Morning • 8:00 AM – 10:00 AM",
    itemsSummary: "King-Fish / Seer Fish (Tawa Fry Steaks) × 2",
    riderName: "Karthik V.",
    vehicleNo: "TN-09-EV-208",
    bagTempC: 1.8,
    amountINR: 2188,
    paymentType: "UPI Paid",
    otpCode: "4821",
    stage: "out-for-delivery",
  },
  {
    id: "del-802",
    customerName: "Praveen Kumar R.",
    area: "Adyar Gandhi Nagar, Chennai",
    slot: "Morning • 8:30 AM – 10:30 AM",
    itemsSummary: "White Prawns (Peeled & Deveined) + Joiz Pickle",
    riderName: "Sathish M.",
    vehicleNo: "TN-07-EV-512",
    bagTempC: 2.0,
    amountINR: 960,
    paymentType: "Cash on Delivery",
    otpCode: "9104",
    stage: "picked-up",
  },
];

const SEED_CUTOFF_RULES: BatchCutoffRules = {
  demandLockTime: "14:00",
  fleetDepartureTime: "15:00",
  harborReceivingCutoff: "07:30",
  maxColdTempC: 2.5,
  preOrderBufferPct: 15,
  minBoatTargetKg: 40,
  autoSwitchShortfallToArriving: true,
};

const SEED_PAYOUTS: FishermanPayout[] = [
  {
    id: "pay-v-sea-breeze",
    vesselId: "v-sea-breeze",
    vesselName: "Sea Breeze IV",
    captainName: "Capt. Antony D.",
    upiId: "antony.reef@okaxis",
    acceptedKg: 51.4,
    avgRatePerKg: 760,
    grossAmount: 39064,
    iceFuelAdvance: 4500,
    netPayable: 34564,
    status: "approved",
    updatedAt: "Today 07:25 AM",
  },
  {
    id: "pay-v-kadal-queen",
    vesselId: "v-kadal-queen",
    vesselName: "MV Kadal Queen",
    captainName: "Capt. Selvam K.",
    upiId: "selvam.kadal@okicici",
    acceptedKg: 64,
    avgRatePerKg: 420,
    grossAmount: 26880,
    iceFuelAdvance: 3200,
    netPayable: 23680,
    status: "pending",
    updatedAt: "Awaiting Harbor QC",
  },
];

const DEFAULT_OPS_STATE: OpsState = {
  vessels: SEED_VESSELS,
  catchDemands: SEED_DEMANDS,
  hauls: SEED_HAULS,
  harborLots: SEED_HARBOR_LOTS,
  dispatchBoxes: SEED_BOXES,
  lineHaulTrips: SEED_TRIPS,
  lastMileDeliveries: SEED_DELIVERIES,
  cutoffRules: SEED_CUTOFF_RULES,
  pricingLogs: [],
  shortfallResolutions: [],
  fishermanPayouts: SEED_PAYOUTS,
};

function parseOpsState(raw: string): OpsState {
  try {
    const parsed = JSON.parse(raw) as Partial<OpsState>;
    if (!parsed || typeof parsed !== "object") return DEFAULT_OPS_STATE;
    return {
      vessels: Array.isArray(parsed.vessels) ? parsed.vessels : SEED_VESSELS,
      catchDemands: Array.isArray(parsed.catchDemands) ? parsed.catchDemands : SEED_DEMANDS,
      hauls: Array.isArray(parsed.hauls) ? parsed.hauls : SEED_HAULS,
      harborLots: Array.isArray(parsed.harborLots) ? parsed.harborLots : SEED_HARBOR_LOTS,
      dispatchBoxes: Array.isArray(parsed.dispatchBoxes) ? parsed.dispatchBoxes : SEED_BOXES,
      lineHaulTrips: Array.isArray(parsed.lineHaulTrips) ? parsed.lineHaulTrips : SEED_TRIPS,
      lastMileDeliveries: Array.isArray(parsed.lastMileDeliveries)
        ? parsed.lastMileDeliveries
        : SEED_DELIVERIES,
      cutoffRules: {
        ...SEED_CUTOFF_RULES,
        ...(parsed.cutoffRules && typeof parsed.cutoffRules === "object" ? parsed.cutoffRules : {}),
      },
      pricingLogs: Array.isArray(parsed.pricingLogs) ? parsed.pricingLogs : [],
      shortfallResolutions: Array.isArray(parsed.shortfallResolutions)
        ? parsed.shortfallResolutions
        : [],
      fishermanPayouts: Array.isArray(parsed.fishermanPayouts)
        ? parsed.fishermanPayouts
        : SEED_PAYOUTS,
    };
  } catch {
    return DEFAULT_OPS_STATE;
  }
}

function parseOfflineQueue(raw: string): OfflineActionPayload[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineActionPayload[]) : [];
  } catch {
    return [];
  }
}

function nowTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export type DemandSupplySummary = CatchDemandItem & {
  loggedAtSeaKg: number;
  harborVerifiedKg: number;
  totalSupplyKg: number;
  shortfallKg: number;
  fillRatePct: number;
  storePrice: number;
};

type OpsContextValue = {
  opsState: OpsState;
  isOfflineMode: boolean;
  setOfflineMode: (offline: boolean) => void;
  offlineQueue: OfflineActionPayload[];
  demandSupply: DemandSupplySummary[];
  combinedDeliveries: LastMileDelivery[];

  // Fisherman / Boat Captain actions
  logHaulAtSea: (input: {
    vesselId: string;
    productId: number;
    loggedKg: number;
    holdTempC: number;
    zone: string;
    catchMethod: string;
    estimatedGrade: "A+" | "A";
    shoreLandingPoint: string;
  }) => { queuedOffline: boolean; haulId: string };
  triggerShoreArrival: (
    vesselId: string,
    etaText: string,
    landingPoint: string,
  ) => { queuedOffline: boolean };
  syncOfflineQueue: () => number;

  // Shore / Harbor Hub actions
  receiveCatchAtHarbor: (
    haulId: string,
    receivedKg: number,
    tankTempC: number,
  ) => string;
  updateHarborQuality: (
    lotId: string,
    grade: QualityGrade,
    sensoryChecks: HarborLot["sensoryChecks"],
  ) => void;
  logHarborColdTemp: (lotId: string, tempC: number, stage: string, note: string) => void;
  updateHarborCutting: (
    lotId: string,
    cuttingStation: string,
    selectedCut: string,
    netPackedKg: number,
  ) => void;
  generateHarborBoxLabel: (lotId: string, netWeightKg: number, targetHub: string) => string;

  // Logistics & Fleet actions
  assignBoxesToLineHaul: (boxIds: string[], truckNumber?: string, driverName?: string) => string;
  logLineHaulTemp: (tripId: string, tempC: number, note: string) => void;
  advanceLineHaulStage: (tripId: string) => void;
  logRiderBagTemp: (deliveryId: string, tempC: number) => void;
  advanceDeliveryStage: (deliveryId: string, proofNote?: string) => void;

  // Admin & Operations Command actions
  updateCutoffRules: (patch: Partial<BatchCutoffRules>) => void;
  applyDynamicPriceRule: (productId: number, pctChange: number, reason: string) => void;
  resolveCatchShortfall: (
    productId: number,
    shortfallKg: number,
    action: ShortfallActionType,
    note: string,
  ) => void;
  approveFishermanPayout: (payoutId: string) => void;
  markFishermanPaid: (payoutId: string, utrRef: string) => void;
  resetOpsDemo: () => void;
};

const OpsContext = createContext<OpsContextValue | null>(null);

export function OpsProvider({ children }: { children: ReactNode }) {
  const {
    managedProducts,
    orders,
    updateProductOverride,
    updateOrderStage,
  } = useStorefront();

  const [opsState, setOpsState] = useState<OpsState>(DEFAULT_OPS_STATE);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<OfflineActionPayload[]>([]);
  const [ready, setReady] = useState(false);

  const syncedOpsJsonRef = useRef<string>("");

  const applyRemoteOps = useCallback((rawOps: unknown) => {
    if (!rawOps || typeof rawOps !== "object") return;
    const normalized = parseOpsState(JSON.stringify(rawOps));
    const json = JSON.stringify(normalized);
    if (json === syncedOpsJsonRef.current) return;
    syncedOpsJsonRef.current = json;
    setOpsState(normalized);
  }, []);

  useEffect(() => {
    const savedOps = window.localStorage.getItem(OPS_STORAGE_KEY);
    const savedQueue = window.localStorage.getItem(FISHERMAN_OFFLINE_KEY);
    const initialOps = savedOps ? parseOpsState(savedOps) : DEFAULT_OPS_STATE;
    syncedOpsJsonRef.current = JSON.stringify(initialOps);
    if (savedOps) setOpsState(initialOps);
    if (savedQueue) setOfflineQueue(parseOfflineQueue(savedQueue));
    setReady(true);

    const pullRemoteOps = async () => {
      const snap = await fetchLiveSnapshot();
      if (snap?.ops?.data) {
        applyRemoteOps(snap.ops.data);
        return;
      }
      if (!savedOps) {
        const remote = await hydrateOpsFromSupabase();
        if (remote) {
          setOpsState((curr) => {
            const merged = { ...curr, ...remote };
            syncedOpsJsonRef.current = JSON.stringify(merged);
            return merged;
          });
        }
      }
    };

    void pullRemoteOps();

    const unsubSse = subscribeLiveStream((envelope) => {
      if (envelope.slice === "ops") applyRemoteOps(envelope.data);
    });

    const unsubSupa = subscribeSupabaseRealtime(
      () => {},
      () => {
        void hydrateOpsFromSupabase().then((remote) => {
          if (remote) {
            setOpsState((curr) => {
              const merged = { ...curr, ...remote };
              syncedOpsJsonRef.current = JSON.stringify(merged);
              return merged;
            });
          }
        });
      },
    );

    const handleVisibility = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        void pullRemoteOps();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === OPS_STORAGE_KEY && e.newValue !== null) {
        const parsed = parseOpsState(e.newValue);
        syncedOpsJsonRef.current = JSON.stringify(parsed);
        setOpsState(parsed);
      } else if (e.key === FISHERMAN_OFFLINE_KEY && e.newValue !== null) {
        setOfflineQueue(parseOfflineQueue(e.newValue));
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      unsubSse();
      unsubSupa();
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [applyRemoteOps]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify(opsState));
    const json = JSON.stringify(opsState);
    if (json !== syncedOpsJsonRef.current) {
      syncedOpsJsonRef.current = json;
      void pushLiveSlice("ops", opsState);
    }
    const timer = window.setTimeout(() => {
      void syncAllOpsToSupabase(opsState);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [opsState, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(FISHERMAN_OFFLINE_KEY, JSON.stringify(offlineQueue));
  }, [offlineQueue, ready]);

  const applyArrivalInternal = useCallback(
    (vesselId: string, etaText: string, landingPoint: string) => {
      const now = nowTimeLabel();
      setOpsState((curr) => ({
        ...curr,
        vessels: curr.vessels.map((v) =>
          v.id === vesselId
            ? {
                ...v,
                status: "landed",
                etaText: etaText || `Landed at ${landingPoint}`,
              }
            : v,
        ),
        hauls: curr.hauls.map((h) =>
          h.vesselId === vesselId && h.status === "at-sea"
            ? {
                ...h,
                status: "shore-alerted",
                shoreLandingPoint: landingPoint || h.shoreLandingPoint,
                arrivalTriggeredAt: now,
              }
            : h,
        ),
      }));
    },
    [],
  );

  const logHaulAtSea = useCallback(
    (input: {
      vesselId: string;
      productId: number;
      loggedKg: number;
      holdTempC: number;
      zone: string;
      catchMethod: string;
      estimatedGrade: "A+" | "A";
      shoreLandingPoint: string;
    }) => {
      const vessel =
        opsState.vessels.find((v) => v.id === input.vesselId) ??
        opsState.vessels[0] ??
        SEED_VESSELS[0]!;
      const product = managedProducts.find((p) => p.id === input.productId);
      const demand = opsState.catchDemands.find((d) => d.productId === input.productId);
      const haulId = `haul-${Date.now().toString(36)}`;
      const baseHaul: Omit<CatchHaul, "status"> = {
        id: haulId,
        vesselId: vessel.id,
        vesselName: vessel.name,
        captainName: vessel.captain,
        productId: input.productId,
        speciesName: product?.name ?? demand?.speciesName ?? "Coastal Catch",
        loggedKg: Math.max(1, Number(input.loggedKg) || 1),
        holdTempC: Number(input.holdTempC) || 1.2,
        zone: input.zone || vessel.zone,
        gpsCoords: vessel.gps,
        catchMethod: input.catchMethod || "Hook & Line",
        estimatedGrade: input.estimatedGrade,
        loggedAt: nowTimeLabel(),
        shoreLandingPoint: input.shoreLandingPoint || vessel.harbor,
      };

      if (isOfflineMode) {
        setOfflineQueue((curr) => [
          ...curr,
          { kind: "haul", queuedAt: nowTimeLabel(), haul: baseHaul },
        ]);
        return { queuedOffline: true, haulId };
      }

      setOpsState((curr) => ({
        ...curr,
        hauls: [{ ...baseHaul, status: "at-sea" }, ...curr.hauls],
      }));
      return { queuedOffline: false, haulId };
    },
    [isOfflineMode, managedProducts, opsState.catchDemands, opsState.vessels],
  );

  const triggerShoreArrival = useCallback(
    (vesselId: string, etaText: string, landingPoint: string) => {
      if (isOfflineMode) {
        setOfflineQueue((curr) => [
          ...curr,
          {
            kind: "arrival",
            queuedAt: nowTimeLabel(),
            vesselId,
            etaText,
            landingPoint,
          },
        ]);
        return { queuedOffline: true };
      }
      applyArrivalInternal(vesselId, etaText, landingPoint);
      return { queuedOffline: false };
    },
    [applyArrivalInternal, isOfflineMode],
  );

  const syncOfflineQueue = useCallback(() => {
    if (offlineQueue.length === 0) return 0;
    const count = offlineQueue.length;
    const now = nowTimeLabel();
    setOpsState((curr) => {
      let nextVessels = [...curr.vessels];
      let nextHauls = [...curr.hauls];

      for (const item of offlineQueue) {
        if (item.kind === "haul") {
          nextHauls = [{ ...item.haul, status: "at-sea" }, ...nextHauls];
        } else if (item.kind === "arrival") {
          nextVessels = nextVessels.map((v) =>
            v.id === item.vesselId
              ? { ...v, status: "landed", etaText: item.etaText || `Landed at ${item.landingPoint}` }
              : v,
          );
          nextHauls = nextHauls.map((h) =>
            h.vesselId === item.vesselId && h.status === "at-sea"
              ? {
                  ...h,
                  status: "shore-alerted",
                  shoreLandingPoint: item.landingPoint || h.shoreLandingPoint,
                  arrivalTriggeredAt: now,
                }
              : h,
          );
        }
      }
      return { ...curr, vessels: nextVessels, hauls: nextHauls };
    });
    setOfflineQueue([]);
    setIsOfflineMode(false);
    return count;
  }, [offlineQueue]);

  const receiveCatchAtHarbor = useCallback(
    (haulId: string, receivedKg: number, tankTempC: number) => {
      const targetHaul = opsState.hauls.find((h) => h.id === haulId);
      if (!targetHaul) return "";
      const lotId = `lot-${Date.now().toString(36)}`;
      const lotCode = `LOT-KAS-${Math.floor(100 + Math.random() * 899)}`;
      const cleanReceived = Math.max(1, Number(receivedKg) || targetHaul.loggedKg);
      const variance = Number((cleanReceived - targetHaul.loggedKg).toFixed(1));
      const matchedProduct = managedProducts.find((p) => p.id === targetHaul.productId);
      const defaultCut = matchedProduct?.cuts[0] ?? "Curry Cut";
      const netPackedKg = Number((cleanReceived * 0.74).toFixed(1));

      const newLot: HarborLot = {
        id: lotId,
        lotCode,
        haulId: targetHaul.id,
        vesselId: targetHaul.vesselId,
        vesselName: targetHaul.vesselName,
        captainName: targetHaul.captainName,
        productId: targetHaul.productId,
        speciesName: targetHaul.speciesName,
        declaredKg: targetHaul.loggedKg,
        receivedKg: cleanReceived,
        varianceKg: variance,
        qualityGrade: "pending",
        sensoryChecks: {
          clearEyes: true,
          firmFlesh: true,
          seaOdor: true,
          brightGills: true,
          zeroChemicals: true,
        },
        coldChainTempC: Number(tankTempC) || 1.2,
        iceRatio: "1:1 Flake Slurry",
        coldLogs: [
          {
            id: `cl-${Date.now()}`,
            time: nowTimeLabel(),
            tempC: Number(tankTempC) || 1.2,
            stage: "Harbor Receiving",
            note: `Received from ${targetHaul.vesselName} at ${targetHaul.shoreLandingPoint}`,
          },
        ],
        cuttingStation: "Station 1 • Fillet & Steak Line",
        selectedCut: defaultCut,
        netPackedKg,
        yieldPercent: 74,
        stage: "receiving",
        receivedAt: nowTimeLabel(),
      };

      setOpsState((curr) => ({
        ...curr,
        hauls: curr.hauls.map((h) =>
          h.id === haulId ? { ...h, status: "received-at-harbor" } : h,
        ),
        harborLots: [newLot, ...curr.harborLots],
      }));

      return lotCode;
    },
    [managedProducts, opsState.hauls],
  );

  const updateHarborQuality = useCallback(
    (lotId: string, grade: QualityGrade, sensoryChecks: HarborLot["sensoryChecks"]) => {
      const targetLotOuter = opsState.harborLots.find((l) => l.id === lotId);
      if (targetLotOuter) {
        if (grade === "A+" || grade === "A") {
          updateProductOverride(targetLotOuter.productId, { stockStatus: "available" });
        } else if (grade === "rejected" && opsState.cutoffRules.autoSwitchShortfallToArriving) {
          updateProductOverride(targetLotOuter.productId, { stockStatus: "arriving" });
        }
      }

      setOpsState((curr) => {
        const nextLots = curr.harborLots.map((lot) =>
          lot.id === lotId
            ? {
                ...lot,
                qualityGrade: grade,
                sensoryChecks,
                stage: grade === "pending" ? lot.stage : ("grading" as HarborLotStage),
              }
            : lot,
        );

        // Also update / create vessel payout entry when graded A+ or A
        const targetLot = nextLots.find((l) => l.id === lotId);
        let nextPayouts = [...curr.fishermanPayouts];
        if (targetLot && (grade === "A+" || grade === "A")) {
          const acceptedForVessel = nextLots
            .filter(
              (l) =>
                l.vesselId === targetLot.vesselId &&
                (l.qualityGrade === "A+" || l.qualityGrade === "A"),
            )
            .reduce((sum, l) => sum + l.receivedKg, 0);
          const demandRate =
            curr.catchDemands.find((d) => d.productId === targetLot.productId)?.shoreRatePerKg ??
            550;
          const gross = Math.round(acceptedForVessel * demandRate);
          const existingIdx = nextPayouts.findIndex((p) => p.vesselId === targetLot.vesselId);
          const existing = nextPayouts[existingIdx];
          if (existing) {
            nextPayouts[existingIdx] = {
              ...existing,
              acceptedKg: Number(acceptedForVessel.toFixed(1)),
              avgRatePerKg: demandRate,
              grossAmount: gross,
              netPayable: Math.max(0, gross - existing.iceFuelAdvance),
              updatedAt: `QC Graded ${nowTimeLabel()}`,
            };
          } else {
            const vessel = curr.vessels.find((v) => v.id === targetLot.vesselId);
            nextPayouts = [
              {
                id: `pay-${targetLot.vesselId}`,
                vesselId: targetLot.vesselId,
                vesselName: targetLot.vesselName,
                captainName: targetLot.captainName,
                upiId: vessel?.upiId ?? "captain@okaxis",
                acceptedKg: Number(acceptedForVessel.toFixed(1)),
                avgRatePerKg: demandRate,
                grossAmount: gross,
                iceFuelAdvance: 2500,
                netPayable: Math.max(0, gross - 2500),
                status: "pending",
                updatedAt: `QC Graded ${nowTimeLabel()}`,
              },
              ...nextPayouts,
            ];
          }
        }

        return { ...curr, harborLots: nextLots, fishermanPayouts: nextPayouts };
      });
    },
    [opsState.cutoffRules.autoSwitchShortfallToArriving, opsState.harborLots, updateProductOverride],
  );

  const logHarborColdTemp = useCallback(
    (lotId: string, tempC: number, stage: string, note: string) => {
      setOpsState((curr) => ({
        ...curr,
        harborLots: curr.harborLots.map((lot) =>
          lot.id === lotId
            ? {
                ...lot,
                coldChainTempC: tempC,
                stage:
                  lot.stage === "receiving" || lot.stage === "grading"
                    ? "cold-logged"
                    : lot.stage,
                coldLogs: [
                  {
                    id: `cl-${Date.now().toString(36)}`,
                    time: nowTimeLabel(),
                    tempC,
                    stage,
                    note,
                  },
                  ...lot.coldLogs,
                ],
              }
            : lot,
        ),
      }));
    },
    [],
  );

  const updateHarborCutting = useCallback(
    (lotId: string, cuttingStation: string, selectedCut: string, netPackedKg: number) => {
      setOpsState((curr) => ({
        ...curr,
        harborLots: curr.harborLots.map((lot) => {
          if (lot.id !== lotId) return lot;
          const cleanNet = Math.max(0.5, Number(netPackedKg) || lot.netPackedKg);
          const yieldPct = Math.min(98, Math.round((cleanNet / Math.max(1, lot.receivedKg)) * 100));
          return {
            ...lot,
            cuttingStation,
            selectedCut,
            netPackedKg: cleanNet,
            yieldPercent: yieldPct,
            stage: "cutting",
          };
        }),
      }));
    },
    [],
  );

  const generateHarborBoxLabel = useCallback(
    (lotId: string, netWeightKg: number, targetHub: string) => {
      const lot = opsState.harborLots.find((l) => l.id === lotId);
      if (!lot) return "";
      const boxCode = `BOX-CHN-${Math.floor(4410 + Math.random() * 5500)}`;
      const grade: "A+" | "A" = lot.qualityGrade === "A+" ? "A+" : "A";
      const weight = Math.max(1, Number(netWeightKg) || lot.netPackedKg);
      const newBox: DispatchBox = {
        id: `box-${Date.now().toString(36)}`,
        boxCode,
        lotCode: lot.lotCode,
        lotId: lot.id,
        vesselName: lot.vesselName,
        speciesName: lot.speciesName,
        cutType: lot.selectedCut,
        netWeightKg: weight,
        grade,
        packedTempC: lot.coldChainTempC,
        targetHub,
        packedAt: nowTimeLabel(),
        qrPayload: `BB|${lot.lotCode}|${boxCode}|${weight}KG|${grade}|${lot.coldChainTempC}C`,
        status: "ready-pickup",
      };

      setOpsState((curr) => ({
        ...curr,
        harborLots: curr.harborLots.map((l) => (l.id === lotId ? { ...l, stage: "labeled" } : l)),
        dispatchBoxes: [newBox, ...curr.dispatchBoxes],
      }));
      return boxCode;
    },
    [opsState.harborLots],
  );

  const assignBoxesToLineHaul = useCallback(
    (boxIds: string[], truckNumber = "TN-04-BB-7721", driverName = "Senthil Kumar") => {
      if (boxIds.length === 0) return "";
      const tripId = `trip-${Date.now().toString(36)}`;
      const tripCode = `LH-KAS-CHN-${Math.floor(10 + Math.random() * 89)}`;
      const newTrip: LineHaulTrip = {
        id: tripId,
        tripCode,
        truckNumber,
        driverName,
        driverPhone: "+91 98404 91280",
        origin: "Kasimedu Harbor Hub",
        destination: "Chennai Central Cold Hub",
        boxIds,
        cabinTempC: 1.4,
        tempLogs: [
          {
            id: `tl-${Date.now()}`,
            time: nowTimeLabel(),
            tempC: 1.4,
            note: `${boxIds.length} insulated crate(s) loaded & sealed`,
          },
        ],
        stage: "loading",
        etaText: "35 mins • Ready to roll",
      };

      setOpsState((curr) => ({
        ...curr,
        dispatchBoxes: curr.dispatchBoxes.map((b) =>
          boxIds.includes(b.id) ? { ...b, status: "line-haul", tripId } : b,
        ),
        lineHaulTrips: [newTrip, ...curr.lineHaulTrips],
      }));
      return tripCode;
    },
    [],
  );

  const logLineHaulTemp = useCallback((tripId: string, tempC: number, note: string) => {
    setOpsState((curr) => ({
      ...curr,
      lineHaulTrips: curr.lineHaulTrips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              cabinTempC: tempC,
              tempLogs: [
                {
                  id: `tl-${Date.now().toString(36)}`,
                  time: nowTimeLabel(),
                  tempC,
                  note: note || "Line-haul sensor check",
                },
                ...t.tempLogs,
              ],
            }
          : t,
      ),
    }));
  }, []);

  const advanceLineHaulStage = useCallback((tripId: string) => {
    setOpsState((curr) => {
      const target = curr.lineHaulTrips.find((t) => t.id === tripId);
      if (!target) return curr;
      const nextStage: LineHaulStage =
        target.stage === "loading"
          ? "in-transit"
          : target.stage === "in-transit"
            ? "arrived-hub"
            : "arrived-hub";
      const nextEta =
        nextStage === "in-transit"
          ? "22 mins via Harbor Expressway"
          : "Arrived • Unloaded at Chennai Hub";

      return {
        ...curr,
        lineHaulTrips: curr.lineHaulTrips.map((t) =>
          t.id === tripId ? { ...t, stage: nextStage, etaText: nextEta } : t,
        ),
        dispatchBoxes: curr.dispatchBoxes.map((b) =>
          target.boxIds.includes(b.id)
            ? {
                ...b,
                status: nextStage === "arrived-hub" ? "chennai-hub" : "line-haul",
              }
            : b,
        ),
      };
    });
  }, []);

  // Merge real customer orders from storefront with operational last-mile deliveries
  const combinedDeliveries = useMemo<LastMileDelivery[]>(() => {
    const orderDeliveries: LastMileDelivery[] = orders.map((order, idx) => {
      const stageMap: Record<number, DeliveryStage> = {
        0: "assigned",
        1: "picked-up",
        2: "out-for-delivery",
        3: "delivered",
      };
      const existing = opsState.lastMileDeliveries.find(
        (d) => d.linkedStoreOrderId === order.id,
      );
      const note = existing?.proofNote;
      return {
        id: existing?.id ?? `ord-del-${order.id}`,
        linkedStoreOrderId: order.id,
        customerName: `Store Order ${order.id}`,
        area: order.deliveryArea || "Chennai Metro Delivery Zone",
        slot: order.slot,
        itemsSummary: order.summary,
        riderName: existing?.riderName ?? (idx % 2 === 0 ? "Karthik V." : "Sathish M."),
        vehicleNo: existing?.vehicleNo ?? "TN-09-EV-208",
        bagTempC: existing?.bagTempC ?? 1.7,
        amountINR: order.total,
        paymentType: order.paymentMethod,
        otpCode: existing?.otpCode ?? String(1000 + ((order.total % 8999) || 245)),
        stage: stageMap[order.stage] ?? "assigned",
        ...(note ? { proofNote: note } : {}),
      };
    });

    const seedOnly = opsState.lastMileDeliveries.filter((d) => !d.linkedStoreOrderId);
    return [...orderDeliveries, ...seedOnly];
  }, [opsState.lastMileDeliveries, orders]);

  const logRiderBagTemp = useCallback(
    (deliveryId: string, tempC: number) => {
      setOpsState((curr) => {
        const exists = curr.lastMileDeliveries.some((d) => d.id === deliveryId);
        if (exists) {
          return {
            ...curr,
            lastMileDeliveries: curr.lastMileDeliveries.map((d) =>
              d.id === deliveryId ? { ...d, bagTempC: tempC } : d,
            ),
          };
        }
        const virtual = combinedDeliveries.find((d) => d.id === deliveryId);
        if (!virtual) return curr;
        return {
          ...curr,
          lastMileDeliveries: [{ ...virtual, bagTempC: tempC }, ...curr.lastMileDeliveries],
        };
      });
    },
    [combinedDeliveries],
  );

  const advanceDeliveryStage = useCallback(
    (deliveryId: string, proofNote?: string) => {
      const target = combinedDeliveries.find((d) => d.id === deliveryId);
      if (!target) return;

      const stageOrder: DeliveryStage[] = [
        "assigned",
        "picked-up",
        "out-for-delivery",
        "delivered",
      ];
      const nextIdx = Math.min(stageOrder.length - 1, stageOrder.indexOf(target.stage) + 1);
      const nextStage: DeliveryStage = stageOrder[nextIdx] ?? target.stage;

      // Sync stage directly back to live Storefront Order tracker if linked
      if (target.linkedStoreOrderId) {
        updateOrderStage(target.linkedStoreOrderId, nextIdx);
      }

      setOpsState((curr) => {
        const exists = curr.lastMileDeliveries.some((d) => d.id === deliveryId);
        const resolvedNote = proofNote ?? target.proofNote;
        const updatedRecord: LastMileDelivery = {
          ...target,
          stage: nextStage,
          ...(resolvedNote ? { proofNote: resolvedNote } : {}),
        };
        return {
          ...curr,
          lastMileDeliveries: exists
            ? curr.lastMileDeliveries.map((d) => (d.id === deliveryId ? updatedRecord : d))
            : [updatedRecord, ...curr.lastMileDeliveries],
        };
      });
    },
    [combinedDeliveries, updateOrderStage],
  );

  const updateCutoffRules = useCallback((patch: Partial<BatchCutoffRules>) => {
    setOpsState((curr) => ({
      ...curr,
      cutoffRules: { ...curr.cutoffRules, ...patch },
    }));
  }, []);

  const applyDynamicPriceRule = useCallback(
    (productId: number, pctChange: number, reason: string) => {
      const product = managedProducts.find((p) => p.id === productId);
      if (!product) return;
      const oldPrice = product.basePrice;
      const newPrice = Math.max(99, Math.round(oldPrice * (1 + pctChange / 100)));
      updateProductOverride(productId, { basePrice: newPrice });

      setOpsState((curr) => ({
        ...curr,
        pricingLogs: [
          {
            id: `dyn-${Date.now().toString(36)}`,
            productId,
            speciesName: product.name,
            oldPrice,
            newPrice,
            pctChange,
            reason,
            appliedAt: nowTimeLabel(),
          },
          ...curr.pricingLogs,
        ],
      }));
    },
    [managedProducts, updateProductOverride],
  );

  const resolveCatchShortfall = useCallback(
    (productId: number, shortfallKg: number, action: ShortfallActionType, note: string) => {
      const product = managedProducts.find((p) => p.id === productId);
      const demand = opsState.catchDemands.find((d) => d.productId === productId);
      if (action === "switch-arriving") {
        updateProductOverride(productId, { stockStatus: "arriving" });
      }
      setOpsState((curr) => ({
        ...curr,
        shortfallResolutions: [
          {
            id: `sf-${Date.now().toString(36)}`,
            productId,
            speciesName: product?.name ?? demand?.speciesName ?? "Seafood SKU",
            shortfallKg,
            action,
            note,
            resolvedAt: nowTimeLabel(),
          },
          ...curr.shortfallResolutions,
        ],
      }));
    },
    [managedProducts, opsState.catchDemands, updateProductOverride],
  );

  const approveFishermanPayout = useCallback((payoutId: string) => {
    setOpsState((curr) => ({
      ...curr,
      fishermanPayouts: curr.fishermanPayouts.map((p) =>
        p.id === payoutId
          ? { ...p, status: "approved", updatedAt: `Approved ${nowTimeLabel()}` }
          : p,
      ),
    }));
  }, []);

  const markFishermanPaid = useCallback((payoutId: string, utrRef: string) => {
    setOpsState((curr) => ({
      ...curr,
      fishermanPayouts: curr.fishermanPayouts.map((p) =>
        p.id === payoutId
          ? {
              ...p,
              status: "paid",
              utrRef: utrRef || `UTR${Date.now().toString().slice(-8)}`,
              updatedAt: `Settled ${nowTimeLabel()}`,
            }
          : p,
      ),
    }));
  }, []);

  const resetOpsDemo = useCallback(() => {
    setOpsState(DEFAULT_OPS_STATE);
    setOfflineQueue([]);
    setIsOfflineMode(false);
    window.localStorage.removeItem(OPS_STORAGE_KEY);
    window.localStorage.removeItem(FISHERMAN_OFFLINE_KEY);
  }, []);

  const demandSupply = useMemo<DemandSupplySummary[]>(() => {
    return opsState.catchDemands.map((dem) => {
      // Aggregate live customer checkout quantities into fleet catch demand (0.5kg/pack)
      let extraOrderPacks = 0;
      let extraOrderCount = 0;
      for (const order of orders) {
        const matchLines = order.lineItems?.filter((li) => li.productId === dem.productId) ?? [];
        if (matchLines.length > 0) {
          extraOrderCount += 1;
          extraOrderPacks += matchLines.reduce((s, li) => s + li.quantity, 0);
        }
      }
      const dynamicTargetKg = Number((dem.targetKg + extraOrderPacks * 0.5).toFixed(1));
      const dynamicPreOrders = dem.preOrders + extraOrderCount;

      const matchingHauls = opsState.hauls.filter(
        (h) => h.productId === dem.productId && h.status !== "received-at-harbor",
      );
      const loggedAtSeaKg = matchingHauls.reduce((s, h) => s + h.loggedKg, 0);
      const harborVerifiedKg = opsState.harborLots
        .filter((l) => l.productId === dem.productId && l.qualityGrade !== "rejected")
        .reduce((s, l) => s + l.receivedKg, 0);
      const totalSupplyKg = Number((loggedAtSeaKg + harborVerifiedKg).toFixed(1));
      const shortfallKg = Number(Math.max(0, dynamicTargetKg - totalSupplyKg).toFixed(1));
      const fillRatePct = Math.round((totalSupplyKg / Math.max(1, dynamicTargetKg)) * 100);
      const liveProd = managedProducts.find((p) => p.id === dem.productId);
      return {
        ...dem,
        targetKg: dynamicTargetKg,
        preOrders: dynamicPreOrders,
        loggedAtSeaKg: Number(loggedAtSeaKg.toFixed(1)),
        harborVerifiedKg: Number(harborVerifiedKg.toFixed(1)),
        totalSupplyKg,
        shortfallKg,
        fillRatePct,
        storePrice: liveProd?.basePrice ?? dem.shoreRatePerKg,
      };
    });
  }, [managedProducts, opsState.catchDemands, opsState.harborLots, opsState.hauls, orders]);

  const value = useMemo<OpsContextValue>(
    () => ({
      opsState,
      isOfflineMode,
      setOfflineMode: setIsOfflineMode,
      offlineQueue,
      demandSupply,
      combinedDeliveries,
      logHaulAtSea,
      triggerShoreArrival,
      syncOfflineQueue,
      receiveCatchAtHarbor,
      updateHarborQuality,
      logHarborColdTemp,
      updateHarborCutting,
      generateHarborBoxLabel,
      assignBoxesToLineHaul,
      logLineHaulTemp,
      advanceLineHaulStage,
      logRiderBagTemp,
      advanceDeliveryStage,
      updateCutoffRules,
      applyDynamicPriceRule,
      resolveCatchShortfall,
      approveFishermanPayout,
      markFishermanPaid,
      resetOpsDemo,
    }),
    [
      opsState,
      isOfflineMode,
      offlineQueue,
      demandSupply,
      combinedDeliveries,
      logHaulAtSea,
      triggerShoreArrival,
      syncOfflineQueue,
      receiveCatchAtHarbor,
      updateHarborQuality,
      logHarborColdTemp,
      updateHarborCutting,
      generateHarborBoxLabel,
      assignBoxesToLineHaul,
      logLineHaulTemp,
      advanceLineHaulStage,
      logRiderBagTemp,
      advanceDeliveryStage,
      updateCutoffRules,
      applyDynamicPriceRule,
      resolveCatchShortfall,
      approveFishermanPayout,
      markFishermanPaid,
      resetOpsDemo,
    ],
  );

  return <OpsContext.Provider value={value}>{children}</OpsContext.Provider>;
}

export function useOps() {
  const ctx = useContext(OpsContext);
  if (!ctx) throw new Error("useOps must be used inside OpsProvider");
  return ctx;
}
