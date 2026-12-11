import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type {
  AdminStoreSettings,
  ProductOverride,
  ProductRequest,
  StoreOrder,
  StoredAdminState,
} from "@/lib/cart-context";
import type { OpsState } from "@/lib/ops-context";
import {
  TARGET_SUPABASE_API_URL,
  TARGET_SUPABASE_PROJECT_REF,
  type SupabaseTableId,
} from "@/lib/supabase-schema";
import {
  products as baseCatalogProducts,
  storeOffers as baseStoreOffers,
  type Product,
  type StoreOffer,
} from "@/lib/storefront-data";

const CUSTOM_SUPA_CONFIG_KEY = "bestbuys:supabase-runtime:v1";

export type RuntimeSupabaseConfig = {
  url: string;
  key: string;
  source: "custom" | "env";
};

export type SyncDiagnostics = {
  connectedUrl: string;
  targetProjectRef: string;
  isTargetProjectMatched: boolean;
  hasKey: boolean;
  lastCheckedAt: string;
  status: "connected" | "schema-missing" | "auth-error" | "offline";
  message: string;
};

let cachedClientKey = "";
let cachedClient: SupabaseClient | null = null;

export function getRuntimeSupabaseConfig(): RuntimeSupabaseConfig {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(CUSTOM_SUPA_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<RuntimeSupabaseConfig>;
        if (parsed.url && parsed.key) {
          return {
            url: parsed.url.replace(/\/+$/, ""),
            key: parsed.key.trim(),
            source: "custom",
          };
        }
      }
    } catch {
      // ignore invalid storage
    }
  }

  const envUrl =
    (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ||
    TARGET_SUPABASE_API_URL;
  const envKey =
    (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ||
    (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ||
    "";

  return {
    url: envUrl.replace(/\/+$/, ""),
    key: envKey.trim(),
    source: "env",
  };
}

export function saveCustomSupabaseKey(key: string, url = TARGET_SUPABASE_API_URL) {
  if (typeof window === "undefined") return;
  const cleanKey = key.trim();
  const cleanUrl = url.replace(/\/+$/, "") || TARGET_SUPABASE_API_URL;
  if (!cleanKey) {
    window.localStorage.removeItem(CUSTOM_SUPA_CONFIG_KEY);
  } else {
    window.localStorage.setItem(
      CUSTOM_SUPA_CONFIG_KEY,
      JSON.stringify({ url: cleanUrl, key: cleanKey }),
    );
  }
  cachedClient = null;
  cachedClientKey = "";
}

export function clearCustomSupabaseKey() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CUSTOM_SUPA_CONFIG_KEY);
  cachedClient = null;
  cachedClientKey = "";
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getRuntimeSupabaseConfig();
  if (!cfg.url || !cfg.key) return null;
  const signature = `${cfg.url}|${cfg.key}`;
  if (cachedClient && cachedClientKey === signature) {
    return cachedClient;
  }
  cachedClientKey = signature;
  cachedClient = createClient(cfg.url, cfg.key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return cachedClient;
}

export function isPointingToTargetProject(url: string): boolean {
  return url.includes(TARGET_SUPABASE_PROJECT_REF);
}

export async function checkSupabaseHealth(): Promise<SyncDiagnostics> {
  const cfg = getRuntimeSupabaseConfig();
  const matched = isPointingToTargetProject(cfg.url);
  const client = getSupabaseClient();
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (!client || !cfg.key) {
    return {
      connectedUrl: cfg.url,
      targetProjectRef: TARGET_SUPABASE_PROJECT_REF,
      isTargetProjectMatched: matched,
      hasKey: false,
      lastCheckedAt: now,
      status: "auth-error",
      message: `Add your Publishable / Anon key for ${TARGET_SUPABASE_PROJECT_REF} to sync live.`,
    };
  }

  try {
    const { error } = await client.from("bb_store_settings").select("id").limit(1);
    if (!error) {
      return {
        connectedUrl: cfg.url,
        targetProjectRef: TARGET_SUPABASE_PROJECT_REF,
        isTargetProjectMatched: matched,
        hasKey: true,
        lastCheckedAt: now,
        status: "connected",
        message: matched
          ? `Connected to ${TARGET_SUPABASE_PROJECT_REF} and tables are live.`
          : `Connected to ${cfg.url} (override key in Admin DB tab to switch to ${TARGET_SUPABASE_PROJECT_REF}).`,
      };
    }

    const msg = error.message || "";
    if (
      error.code === "42P01" ||
      msg.toLowerCase().includes("does not exist") ||
      msg.toLowerCase().includes("could not find the table")
    ) {
      return {
        connectedUrl: cfg.url,
        targetProjectRef: TARGET_SUPABASE_PROJECT_REF,
        isTargetProjectMatched: matched,
        hasKey: true,
        lastCheckedAt: now,
        status: "schema-missing",
        message: "Supabase reachable, but bb_* tables are not created yet. Run the SQL Setup script below.",
      };
    }

    return {
      connectedUrl: cfg.url,
      targetProjectRef: TARGET_SUPABASE_PROJECT_REF,
      isTargetProjectMatched: matched,
      hasKey: true,
      lastCheckedAt: now,
      status: "auth-error",
      message: msg || "Supabase rejected request (check URL & Anon/Publishable key).",
    };
  } catch (err) {
    return {
      connectedUrl: cfg.url,
      targetProjectRef: TARGET_SUPABASE_PROJECT_REF,
      isTargetProjectMatched: matched,
      hasKey: Boolean(cfg.key),
      lastCheckedAt: now,
      status: "offline",
      message: err instanceof Error ? err.message : "Network unreachable",
    };
  }
}

export async function fetchTableRows(
  table: SupabaseTableId,
  limit = 100,
): Promise<{ rows: Record<string, unknown>[]; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { rows: [], error: "Supabase client key missing" };
  }
  try {
    const { data, error } = await client.from(table).select("*").limit(limit);
    if (error) return { rows: [], error: error.message };
    return { rows: (data as Record<string, unknown>[]) ?? [], error: null };
  } catch (err) {
    return {
      rows: [],
      error: err instanceof Error ? err.message : "Failed to fetch table rows",
    };
  }
}

export async function upsertGoogleUserToSupabase(user: {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  deliveryLocation?: string;
}) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("bb_users").upsert({
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      avatar_url: user.avatarUrl,
      provider: "google",
      delivery_location: user.deliveryLocation ?? "Chennai",
      last_seen_at: new Date().toISOString(),
    });
  } catch {
    // Non-blocking fallback when schema or key not yet applied
  }
}

export async function syncStoreOrderToSupabase(order: StoreOrder, userEmail: string) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("bb_orders").upsert({
      id: order.id,
      user_email: userEmail || "guest@thebestbuys.org",
      summary: order.summary,
      slot: order.slot,
      payment_method: order.paymentMethod,
      total: order.total,
      advance_required: order.advanceRequired,
      stage: order.stage,
      delivery_area: order.deliveryArea ?? "Chennai",
      line_items: order.lineItems ?? [],
      created_at: order.createdAt,
    });
  } catch {
    // Non-blocking sync
  }
}

export async function syncProductRequestToSupabase(
  req: ProductRequest,
  userEmail: string,
) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("bb_requests").upsert({
      id: req.id,
      user_email: userEmail || "guest@thebestbuys.org",
      text: req.text,
      category: req.category,
      urgency: req.urgency,
      status: req.status,
      msgs: req.msgs,
      created_at: req.createdAt,
    });
  } catch {
    // Non-blocking sync
  }
}

export async function syncAllStorefrontToSupabase(input: {
  products: (Product & { isHidden: boolean; isCustom: boolean })[];
  orders: StoreOrder[];
  offers: StoreOffer[];
  disabledOfferIds: string[];
  requests: ProductRequest[];
  settings: Record<string, unknown>;
  userEmail?: string;
}): Promise<{ synced: number; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) return { synced: 0, error: "Supabase key missing" };

  try {
    let synced = 0;

    const productRows = input.products.map((p) => ({
      id: p.id,
      name: p.name,
      tamil: p.tamil,
      category: p.category,
      sub_cat: p.subCat,
      base_price: p.basePrice,
      unit: p.unit,
      stock_status: p.stockStatus,
      badge: p.badge,
      is_hidden: p.isHidden,
      is_custom: p.isCustom,
      payload: p,
      updated_at: new Date().toISOString(),
    }));
    const { error: prodErr } = await client.from("bb_products").upsert(productRows);
    if (prodErr) return { synced, error: prodErr.message };
    synced += productRows.length;

    if (input.orders.length > 0) {
      const orderRows = input.orders.map((o) => ({
        id: o.id,
        user_email: input.userEmail || "guest@thebestbuys.org",
        summary: o.summary,
        slot: o.slot,
        payment_method: o.paymentMethod,
        total: o.total,
        advance_required: o.advanceRequired,
        stage: o.stage,
        delivery_area: o.deliveryArea ?? "Chennai",
        line_items: o.lineItems ?? [],
        created_at: o.createdAt,
      }));
      const { error: ordErr } = await client.from("bb_orders").upsert(orderRows);
      if (ordErr) return { synced, error: ordErr.message };
      synced += orderRows.length;
    }

    const offerRows = input.offers.map((o) => ({
      id: o.id,
      category: o.category,
      big: o.big,
      title: o.title,
      description: o.desc,
      code: o.code,
      discount_flat: o.discountFlat,
      min_order: o.minOrder,
      enabled: !input.disabledOfferIds.includes(o.id),
    }));
    if (offerRows.length > 0) {
      const { error: offErr } = await client.from("bb_offers").upsert(offerRows);
      if (offErr) return { synced, error: offErr.message };
      synced += offerRows.length;
    }

    if (input.requests.length > 0) {
      const reqRows = input.requests.map((r) => ({
        id: r.id,
        user_email: input.userEmail || "guest@thebestbuys.org",
        text: r.text,
        category: r.category,
        urgency: r.urgency,
        status: r.status,
        msgs: r.msgs,
        created_at: r.createdAt,
      }));
      const { error: reqErr } = await client.from("bb_requests").upsert(reqRows);
      if (reqErr) return { synced, error: reqErr.message };
      synced += reqRows.length;
    }

    const { error: setErr } = await client.from("bb_store_settings").upsert({
      id: "active-store-settings",
      payload: input.settings,
      updated_at: new Date().toISOString(),
    });
    if (setErr) return { synced, error: setErr.message };
    synced += 1;

    return { synced, error: null };
  } catch (err) {
    return {
      synced: 0,
      error: err instanceof Error ? err.message : "Storefront sync failed",
    };
  }
}

export async function syncAllOpsToSupabase(
  opsState: OpsState,
): Promise<{ synced: number; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) return { synced: 0, error: "Supabase key missing" };

  try {
    let synced = 0;

    if (opsState.vessels.length > 0) {
      const { error } = await client.from("bb_vessels").upsert(
        opsState.vessels.map((v) => ({
          id: v.id,
          name: v.name,
          reg_no: v.regNo,
          captain: v.captain,
          harbor: v.harbor,
          status: v.status,
          payload: v,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.vessels.length;
    }

    if (opsState.catchDemands.length > 0) {
      const { error } = await client.from("bb_catch_demands").upsert(
        opsState.catchDemands.map((d) => ({
          id: d.id,
          product_id: d.productId,
          species_name: d.speciesName,
          target_kg: d.targetKg,
          pre_orders: d.preOrders,
          shore_rate_per_kg: d.shoreRatePerKg,
          payload: d,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.catchDemands.length;
    }

    if (opsState.hauls.length > 0) {
      const { error } = await client.from("bb_hauls").upsert(
        opsState.hauls.map((h) => ({
          id: h.id,
          vessel_id: h.vesselId,
          vessel_name: h.vesselName,
          product_id: h.productId,
          species_name: h.speciesName,
          logged_kg: h.loggedKg,
          hold_temp_c: h.holdTempC,
          status: h.status,
          payload: h,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.hauls.length;
    }

    if (opsState.harborLots.length > 0) {
      const { error } = await client.from("bb_harbor_lots").upsert(
        opsState.harborLots.map((l) => ({
          id: l.id,
          lot_code: l.lotCode,
          haul_id: l.haulId,
          species_name: l.speciesName,
          received_kg: l.receivedKg,
          quality_grade: l.qualityGrade,
          cold_chain_temp_c: l.coldChainTempC,
          stage: l.stage,
          payload: l,
          updated_at: new Date().toISOString(),
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.harborLots.length;
    }

    if (opsState.dispatchBoxes.length > 0) {
      const { error } = await client.from("bb_dispatch_boxes").upsert(
        opsState.dispatchBoxes.map((b) => ({
          id: b.id,
          box_code: b.boxCode,
          lot_code: b.lotCode,
          species_name: b.speciesName,
          net_weight_kg: b.netWeightKg,
          grade: b.grade,
          status: b.status,
          payload: b,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.dispatchBoxes.length;
    }

    if (opsState.lineHaulTrips.length > 0) {
      const { error } = await client.from("bb_line_haul_trips").upsert(
        opsState.lineHaulTrips.map((t) => ({
          id: t.id,
          trip_code: t.tripCode,
          truck_number: t.truckNumber,
          driver_name: t.driverName,
          cabin_temp_c: t.cabinTempC,
          stage: t.stage,
          payload: t,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.lineHaulTrips.length;
    }

    if (opsState.lastMileDeliveries.length > 0) {
      const { error } = await client.from("bb_last_mile_deliveries").upsert(
        opsState.lastMileDeliveries.map((d) => ({
          id: d.id,
          linked_store_order_id: d.linkedStoreOrderId ?? "",
          customer_name: d.customerName,
          area: d.area,
          bag_temp_c: d.bagTempC,
          amount_inr: d.amountINR,
          stage: d.stage,
          payload: d,
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.lastMileDeliveries.length;
    }

    if (opsState.fishermanPayouts.length > 0) {
      const { error } = await client.from("bb_fisherman_payouts").upsert(
        opsState.fishermanPayouts.map((p) => ({
          id: p.id,
          vessel_id: p.vesselId,
          captain_name: p.captainName,
          accepted_kg: p.acceptedKg,
          net_payable: p.netPayable,
          status: p.status,
          utr_ref: p.utrRef ?? "",
          payload: p,
          updated_at: new Date().toISOString(),
        })),
      );
      if (error) return { synced, error: error.message };
      synced += opsState.fishermanPayouts.length;
    }

    const { error: ruleErr } = await client.from("bb_ops_rules_logs").upsert({
      id: "ops-command-state",
      kind: "cutoff-pricing-shortfall",
      payload: {
        cutoffRules: opsState.cutoffRules,
        pricingLogs: opsState.pricingLogs,
        shortfallResolutions: opsState.shortfallResolutions,
      },
      updated_at: new Date().toISOString(),
    });
    if (ruleErr) return { synced, error: ruleErr.message };
    synced += 1;

    return { synced, error: null };
  } catch (err) {
    return {
      synced: 0,
      error: err instanceof Error ? err.message : "Ops sync failed",
    };
  }
}

export async function hydrateOpsFromSupabase(): Promise<Partial<OpsState> | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const [vesselsRes, demandsRes, haulsRes, lotsRes, boxesRes, tripsRes, delsRes, payRes, rulesRes] =
      await Promise.all([
        client.from("bb_vessels").select("payload"),
        client.from("bb_catch_demands").select("payload"),
        client.from("bb_hauls").select("payload"),
        client.from("bb_harbor_lots").select("payload"),
        client.from("bb_dispatch_boxes").select("payload"),
        client.from("bb_line_haul_trips").select("payload"),
        client.from("bb_last_mile_deliveries").select("payload"),
        client.from("bb_fisherman_payouts").select("payload"),
        client.from("bb_ops_rules_logs").select("payload").eq("id", "ops-command-state").maybeSingle(),
      ]);

    const patch: Partial<OpsState> = {};
    if (!vesselsRes.error && Array.isArray(vesselsRes.data) && vesselsRes.data.length > 0) {
      patch.vessels = vesselsRes.data.map((r) => r.payload as OpsState["vessels"][number]);
    }
    if (!demandsRes.error && Array.isArray(demandsRes.data) && demandsRes.data.length > 0) {
      patch.catchDemands = demandsRes.data.map((r) => r.payload as OpsState["catchDemands"][number]);
    }
    if (!haulsRes.error && Array.isArray(haulsRes.data) && haulsRes.data.length > 0) {
      patch.hauls = haulsRes.data.map((r) => r.payload as OpsState["hauls"][number]);
    }
    if (!lotsRes.error && Array.isArray(lotsRes.data) && lotsRes.data.length > 0) {
      patch.harborLots = lotsRes.data.map((r) => r.payload as OpsState["harborLots"][number]);
    }
    if (!boxesRes.error && Array.isArray(boxesRes.data) && boxesRes.data.length > 0) {
      patch.dispatchBoxes = boxesRes.data.map((r) => r.payload as OpsState["dispatchBoxes"][number]);
    }
    if (!tripsRes.error && Array.isArray(tripsRes.data) && tripsRes.data.length > 0) {
      patch.lineHaulTrips = tripsRes.data.map((r) => r.payload as OpsState["lineHaulTrips"][number]);
    }
    if (!delsRes.error && Array.isArray(delsRes.data) && delsRes.data.length > 0) {
      patch.lastMileDeliveries = delsRes.data.map(
        (r) => r.payload as OpsState["lastMileDeliveries"][number],
      );
    }
    if (!payRes.error && Array.isArray(payRes.data) && payRes.data.length > 0) {
      patch.fishermanPayouts = payRes.data.map(
        (r) => r.payload as OpsState["fishermanPayouts"][number],
      );
    }
    if (!rulesRes.error && rulesRes.data?.payload) {
      const rp = rulesRes.data.payload as {
        cutoffRules?: OpsState["cutoffRules"];
        pricingLogs?: OpsState["pricingLogs"];
        shortfallResolutions?: OpsState["shortfallResolutions"];
      };
      if (rp.cutoffRules) patch.cutoffRules = rp.cutoffRules;
      if (Array.isArray(rp.pricingLogs)) patch.pricingLogs = rp.pricingLogs;
      if (Array.isArray(rp.shortfallResolutions)) patch.shortfallResolutions = rp.shortfallResolutions;
    }
    return Object.keys(patch).length > 0 ? patch : null;
  } catch {
    return null;
  }
}

export async function hydrateStorefrontFromSupabase(): Promise<{
  adminPatch?: Partial<StoredAdminState>;
  orders?: StoreOrder[];
  requests?: ProductRequest[];
} | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const [settingsRes, productsRes, offersRes, ordersRes, reqsRes] = await Promise.all([
      client
        .from("bb_store_settings")
        .select("payload")
        .eq("id", "active-store-settings")
        .maybeSingle(),
      client.from("bb_products").select("*").limit(250),
      client.from("bb_offers").select("*").limit(100),
      client
        .from("bb_orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      client
        .from("bb_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    const result: {
      adminPatch?: Partial<StoredAdminState>;
      orders?: StoreOrder[];
      requests?: ProductRequest[];
    } = {};

    const adminPatch: Partial<StoredAdminState> = {};

    if (!settingsRes.error && settingsRes.data?.payload) {
      adminPatch.settings = settingsRes.data.payload as AdminStoreSettings;
    }

    if (!productsRes.error && Array.isArray(productsRes.data) && productsRes.data.length > 0) {
      const overrides: Record<number, ProductOverride> = {};
      const customProducts: Product[] = [];
      for (const row of productsRes.data) {
        const id = Number(row["id"]);
        const payload = (row["payload"] ?? {}) as Partial<Product>;
        const isCustom = Boolean(row["is_custom"]);
        const isHidden = Boolean(row["is_hidden"]);
        if (isCustom && payload.name) {
          customProducts.push(payload as Product);
        }
        const base = baseCatalogProducts.find((b) => b.id === id);
        if (base) {
          const ov: ProductOverride = {};
          const nextPrice = Number(row["base_price"] ?? base.basePrice);
          const nextName = String(row["name"] ?? base.name);
          const nextStock = String(row["stock_status"] ?? base.stockStatus) as ProductOverride["stockStatus"];
          if (nextPrice !== base.basePrice) ov.basePrice = nextPrice;
          if (nextName !== base.name) ov.name = nextName;
          if (nextStock && nextStock !== base.stockStatus) ov.stockStatus = nextStock;
          if (isHidden) ov.hidden = true;
          if (payload.image && payload.image !== base.image) ov.image = payload.image;
          if (payload.badge && payload.badge !== base.badge) ov.badge = payload.badge;
          if (Object.keys(ov).length > 0) overrides[id] = ov;
        }
      }
      adminPatch.productOverrides = overrides;
      adminPatch.customProducts = customProducts;
    }

    if (!offersRes.error && Array.isArray(offersRes.data) && offersRes.data.length > 0) {
      const disabledIds: string[] = [];
      const customOffers: StoreOffer[] = [];
      const builtInIds = new Set(baseStoreOffers.map((o) => o.id));
      for (const row of offersRes.data) {
        const id = String(row["id"]);
        if (row["enabled"] === false) disabledIds.push(id);
        if (!builtInIds.has(id)) {
          customOffers.push({
            id,
            category: String(row["category"] ?? "all") as StoreOffer["category"],
            big: String(row["big"] ?? ""),
            title: String(row["title"] ?? ""),
            desc: String(row["description"] ?? ""),
            code: String(row["code"] ?? ""),
            discountFlat: Number(row["discount_flat"] ?? 0),
            minOrder: Number(row["min_order"] ?? 0),
          });
        }
      }
      adminPatch.disabledOfferIds = disabledIds;
      adminPatch.customOffers = customOffers;
    }

    if (Object.keys(adminPatch).length > 0) {
      result.adminPatch = adminPatch;
    }

    if (!ordersRes.error && Array.isArray(ordersRes.data) && ordersRes.data.length > 0) {
      result.orders = ordersRes.data.map((row) => ({
        id: String(row.id),
        summary: String(row.summary),
        slot: String(row.slot ?? ""),
        paymentMethod: String(row.payment_method ?? ""),
        total: Number(row.total ?? 0),
        advanceRequired: Boolean(row.advance_required),
        stage: Number(row.stage ?? 0),
        createdAt: String(row.created_at ?? new Date().toISOString()),
        deliveryArea: String(row.delivery_area ?? "Chennai"),
        lineItems: Array.isArray(row.line_items)
          ? (row.line_items as NonNullable<StoreOrder["lineItems"]>)
          : [],
      }));
    }

    if (!reqsRes.error && Array.isArray(reqsRes.data) && reqsRes.data.length > 0) {
      result.requests = reqsRes.data.map((row) => ({
        id: String(row.id),
        text: String(row.text ?? ""),
        category: String(row.category ?? "other") as ProductRequest["category"],
        urgency: String(row.urgency ?? "normal"),
        status: String(row.status ?? "Received") as ProductRequest["status"],
        unread: false,
        msgs: Array.isArray(row.msgs) ? (row.msgs as ProductRequest["msgs"]) : [],
        createdAt: String(row.created_at ?? new Date().toISOString()),
      }));
    }

    return Object.keys(result).length > 0 ? result : null;
  } catch {
    return null;
  }
}

export function subscribeSupabaseRealtime(
  onStorefrontTableChanged: () => void,
  onOpsTableChanged: () => void,
): () => void {
  const client = getSupabaseClient();
  if (!client || typeof window === "undefined") return () => {};
  if (typeof navigator !== "undefined" && navigator.userAgent.toLowerCase().includes("jsdom")) {
    return () => {};
  }

  try {
    const channel = client
      .channel("bestbuys-global-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_store_settings" },
        () => onStorefrontTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_products" },
        () => onStorefrontTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_offers" },
        () => onStorefrontTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_orders" },
        () => onStorefrontTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_requests" },
        () => onStorefrontTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_hauls" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_harbor_lots" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_dispatch_boxes" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_line_haul_trips" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_last_mile_deliveries" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_fisherman_payouts" },
        () => onOpsTableChanged(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bb_ops_rules_logs" },
        () => onOpsTableChanged(),
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  } catch {
    return () => {};
  }
}

export async function hydrateOrdersFromSupabase(): Promise<StoreOrder[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from("bb_orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error || !data || data.length === 0) return null;
    return data.map((row) => ({
      id: String(row.id),
      summary: String(row.summary),
      slot: String(row.slot ?? ""),
      paymentMethod: String(row.payment_method ?? ""),
      total: Number(row.total ?? 0),
      advanceRequired: Boolean(row.advance_required),
      stage: Number(row.stage ?? 0),
      createdAt: String(row.created_at ?? new Date().toISOString()),
      deliveryArea: String(row.delivery_area ?? "Chennai"),
      lineItems: Array.isArray(row.line_items)
        ? (row.line_items as NonNullable<StoreOrder["lineItems"]>)
        : [],
    }));
  } catch {
    return null;
  }
}
