import { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { PortalAuthGate } from "@/components/auth/PortalAuthGate";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { StorefrontProvider, useStorefront } from "@/lib/cart-context";
import { FESTIVAL_EVENTS, getFestivalTheme } from "@/lib/festival-events";
import { handleLiveSyncRequest } from "@/lib/live-sync-hub";
import { OpsProvider, useOps } from "@/lib/ops-context";
import { SUPABASE_TABLES_META, TARGET_SUPABASE_PROJECT_REF } from "@/lib/supabase-schema";
import {
  clearCustomSupabaseKey,
  getRuntimeSupabaseConfig,
  saveCustomSupabaseKey,
} from "@/lib/supabase-sync";
import {
  MASCOT_CHAT_STORAGE_KEY,
  createInitialMascotMessages,
  generateMascotReply,
  parseStoredMascotChat,
} from "@/lib/mascot-assistant";
import {
  filterAndSortProducts,
  getProductById,
  getRecipeBundleProducts,
  getRecipeById,
  products,
  recipes,
} from "@/lib/storefront-data";

function CartHarness() {
  const { items, itemCount, subtotal, addItem, setQuantity, clearCart } = useStorefront();
  const kingFish = getProductById(1)!;

  return (
    <div>
      <span data-testid="count">{itemCount}</span>
      <span data-testid="subtotal">{subtotal}</span>
      <span data-testid="lines">{items.length}</span>
      <button type="button" onClick={() => addItem(kingFish, "Tawa Fry Steaks", 1)}>
        Add King Fish
      </button>
      <button type="button" onClick={() => setQuantity(1, "Tawa Fry Steaks", 3)}>
        Set Qty 3
      </button>
      <button type="button" onClick={clearCart}>
        Clear
      </button>
    </div>
  );
}

function ensureLocalStorage() {
  if (typeof window.localStorage?.clear === "function") return;
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
}

function AdminHarness() {
  const {
    managedProducts,
    managedOffers,
    adminState,
    updateProductOverride,
    addCustomProduct,
    addCustomOffer,
    updateAdminSettings,
  } = useStorefront();

  const king = managedProducts.find((p) => p.id === 1);

  return (
    <div>
      <span data-testid="managed-count">{managedProducts.length}</span>
      <span data-testid="king-price">{king?.basePrice ?? 0}</span>
      <span data-testid="offers-count">{managedOffers.length}</span>
      <span data-testid="hero-headline">{adminState.settings.heroHeadline}</span>
      <button
        type="button"
        onClick={() => updateProductOverride(1, { basePrice: 1250 })}
      >
        Override Price
      </button>
      <button
        type="button"
        onClick={() =>
          addCustomProduct({
            name: "Custom Reef Fish",
            tamil: "மீன்",
            category: "seafood",
            subCat: "Fishes",
            basePrice: 550,
            unit: "500g",
            badge: "Fresh",
            cuts: ["Curry Cut"],
            stockStatus: "available",
            image: "",
          })
        }
      >
        Add Custom
      </button>
      <button
        type="button"
        onClick={() =>
          addCustomOffer({
            category: "all",
            big: "₹200 OFF",
            title: "Admin Promo",
            desc: "Test offer",
            code: "ADMIN200",
            discountFlat: 200,
            minOrder: 999,
          })
        }
      >
        Add Offer
      </button>
      <button
        type="button"
        onClick={() => updateAdminSettings({ heroHeadline: "Custom Admin Headline" })}
      >
        Update Settings
      </button>
    </div>
  );
}

describe("Best Buys storefront data & logic", () => {
  beforeEach(() => {
    ensureLocalStorage();
    window.localStorage.clear();
  });

  it("loads the full 95-product catalog across both sites and 6 recipes in category order", () => {
    expect(products).toHaveLength(95);
    expect(recipes).toHaveLength(6);

    const tbbProducts = filterAndSortProducts({ category: "all", sourceFilter: "thebestbuys.org" });
    const petrosProducts = filterAndSortProducts({
      category: "all",
      sourceFilter: "petrosglobalexim.com",
    });
    expect(tbbProducts).toHaveLength(50);
    expect(petrosProducts).toHaveLength(45);
    expect(products.every((p) => Boolean(p.image && p.fallbackImage))).toBe(true);
  });

  it("filters and sorts products by category, query, and price", () => {
    const seafoodUnder500 = filterAndSortProducts({
      category: "seafood",
      quickFilter: "under-500",
      sortBy: "price-asc",
    });
    expect(seafoodUnder500.length).toBeGreaterThan(0);
    expect(seafoodUnder500.every((p) => p.category === "seafood" && p.basePrice < 500)).toBe(true);

    const searchVanjiram = filterAndSortProducts({
      category: "all",
      query: "வஞ்சிரம்",
    });
    expect(searchVanjiram.some((p) => p.id === 1)).toBe(true);
  });

  it("resolves all recipe bundle products", () => {
    const r1 = getRecipeById("r1")!;
    const bundle = getRecipeBundleProducts(r1);
    expect(bundle.length).toBe(r1.bundleIds.length);
  });

  it("generates recipe and boneless product recommendations from the mascot assistant", () => {
    const recipeReply = generateMascotReply("How do I cook Madras Vanjiram Tawa Fry?");
    expect(recipeReply.recipeIds).toContain("r1");
    expect(recipeReply.productIds?.length).toBeGreaterThan(0);

    const kidsReply = generateMascotReply("boneless fish for kids");
    expect(kidsReply.speaker).toBe("kadal");
    expect(kidsReply.productIds?.length).toBeGreaterThan(0);

    const initial = createInitialMascotMessages();
    const roundTripped = parseStoredMascotChat(JSON.stringify(initial));
    expect(roundTripped).toHaveLength(1);
    expect(MASCOT_CHAT_STORAGE_KEY).toBe("bestbuys:mascot-chat:v1");
  });

  it("adds, updates, clears, and persists cart items in localStorage", () => {
    render(
      <StorefrontProvider>
        <CartHarness />
      </StorefrontProvider>,
    );

    fireEvent.click(screen.getByText("Add King Fish"));
    expect(screen.getByTestId("count").textContent).toBe("1");
    expect(screen.getByTestId("subtotal").textContent).toBe("1094");

    fireEvent.click(screen.getByText("Set Qty 3"));
    expect(screen.getByTestId("count").textContent).toBe("3");
    expect(screen.getByTestId("subtotal").textContent).toBe("3282");

    const stored = window.localStorage.getItem("bestbuys:cart:v1");
    expect(stored).toContain('"productId":1');

    fireEvent.click(screen.getByText("Clear"));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("manages products, coupons, and settings dynamically from admin controls", () => {
    render(
      <StorefrontProvider>
        <AdminHarness />
      </StorefrontProvider>,
    );

    expect(screen.getByTestId("managed-count").textContent).toBe("95");
    expect(screen.getByTestId("king-price").textContent).toBe("1094");

    fireEvent.click(screen.getByText("Override Price"));
    expect(screen.getByTestId("king-price").textContent).toBe("1250");

    fireEvent.click(screen.getByText("Add Custom"));
    expect(screen.getByTestId("managed-count").textContent).toBe("96");

    fireEvent.click(screen.getByText("Add Offer"));
    expect(Number(screen.getByTestId("offers-count").textContent)).toBe(6);

    fireEvent.click(screen.getByText("Update Settings"));
    expect(screen.getByTestId("hero-headline").textContent).toBe("Custom Admin Headline");
  });

  it("provides seasonal festival themes for major events", () => {
    const ids = FESTIVAL_EVENTS.map((e) => e.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "christmas",
        "pongal",
        "independence",
        "ramadhan",
        "bakrid",
        "blackfriday",
        "diwali",
        "newyear",
      ]),
    );
    expect(getFestivalTheme("pongal").promoCode).toBe("PONGAL150");
  });

  it("syncs offline fisherman haul, harbor grading/boxing, logistics transit, and admin ops command", () => {
    function OpsHarness() {
      const { managedProducts, addItem, placeDemoOrder, setDeliveryLocation } = useStorefront();
      const {
        opsState,
        demandSupply,
        combinedDeliveries,
        isOfflineMode,
        setOfflineMode,
        offlineQueue,
        logHaulAtSea,
        syncOfflineQueue,
        receiveCatchAtHarbor,
        updateHarborQuality,
        generateHarborBoxLabel,
        assignBoxesToLineHaul,
        advanceLineHaulStage,
        applyDynamicPriceRule,
        resolveCatchShortfall,
        markFishermanPaid,
      } = useOps();

      const king = managedProducts.find((p) => p.id === 1);
      const kingDemand = demandSupply.find((d) => d.productId === 1);
      const latestLot = opsState.harborLots[0];
      const latestBox = opsState.dispatchBoxes[0];
      const latestTrip = opsState.lineHaulTrips[0];
      const latestPay = opsState.fishermanPayouts[0];
      const firstDelivery = combinedDeliveries[0];

      return (
        <div>
          <span data-testid="offline-flag">{String(isOfflineMode)}</span>
          <span data-testid="queue-len">{offlineQueue.length}</span>
          <span data-testid="hauls-len">{opsState.hauls.length}</span>
          <span data-testid="lots-len">{opsState.harborLots.length}</span>
          <span data-testid="boxes-len">{opsState.dispatchBoxes.length}</span>
          <span data-testid="trips-len">{opsState.lineHaulTrips.length}</span>
          <span data-testid="king-store-price">{king?.basePrice ?? 0}</span>
          <span data-testid="king-stock">{king?.stockStatus ?? ""}</span>
          <span data-testid="king-demand-kg">{kingDemand?.targetKg ?? 0}</span>
          <span data-testid="first-del-area">{firstDelivery?.area ?? ""}</span>
          <span data-testid="latest-trip-stage">{latestTrip?.stage ?? ""}</span>
          <span data-testid="payout-status">{latestPay?.status ?? ""}</span>

          <button
            type="button"
            onClick={() => {
              setDeliveryLocation("Besant Nagar, Chennai");
              addItem(king!, "Tawa Fry Steaks", 4);
            }}
          >
            Add 4 King Fish
          </button>
          <button
            type="button"
            onClick={() => placeDemoOrder("Morning • 7:30–9:30 AM", "UPI")}
          >
            Checkout Order
          </button>

          <button type="button" onClick={() => setOfflineMode(true)}>
            Go Offline
          </button>
          <button
            type="button"
            onClick={() =>
              logHaulAtSea({
                vesselId: "v-alaigal",
                productId: 1,
                loggedKg: 30,
                holdTempC: 1.1,
                zone: "Deep Reef",
                catchMethod: "Hook & Line",
                estimatedGrade: "A+",
                shoreLandingPoint: "Kasimedu Gate 1",
              })
            }
          >
            Log Offline Haul
          </button>
          <button type="button" onClick={() => syncOfflineQueue()}>
            Sync Queue
          </button>
          <button
            type="button"
            onClick={() =>
              receiveCatchAtHarbor(opsState.hauls[0]!.id, 29.5, 1.2)
            }
          >
            Receive Latest
          </button>
          <button
            type="button"
            onClick={() =>
              updateHarborQuality(latestLot!.id, "A+", latestLot!.sensoryChecks)
            }
          >
            Grade Lot
          </button>
          <button
            type="button"
            onClick={() => generateHarborBoxLabel(latestLot!.id, 15, "Anna Nagar Cold Hub")}
          >
            Print Box
          </button>
          <button
            type="button"
            onClick={() => assignBoxesToLineHaul([latestBox!.id])}
          >
            Dispatch Truck
          </button>
          <button type="button" onClick={() => advanceLineHaulStage(latestTrip!.id)}>
            Advance Truck
          </button>
          <button
            type="button"
            onClick={() => applyDynamicPriceRule(1, -10, "Surplus catch")}
          >
            Drop King Price
          </button>
          <button
            type="button"
            onClick={() =>
              resolveCatchShortfall(1, 10, "switch-arriving", "Marked arriving")
            }
          >
            Shortfall Arriving
          </button>
          <button type="button" onClick={() => markFishermanPaid(latestPay!.id, "UTR998811")}>
            Pay Captain
          </button>
        </div>
      );
    }

    render(
      <StorefrontProvider>
        <OpsProvider>
          <OpsHarness />
        </OpsProvider>
      </StorefrontProvider>,
    );

    const initialHauls = Number(screen.getByTestId("hauls-len").textContent);

    fireEvent.click(screen.getByText("Add 4 King Fish"));
    fireEvent.click(screen.getByText("Checkout Order"));
    expect(screen.getByTestId("king-demand-kg").textContent).toBe("87");
    expect(screen.getByTestId("first-del-area").textContent).toBe("Besant Nagar, Chennai");

    fireEvent.click(screen.getByText("Go Offline"));
    expect(screen.getByTestId("offline-flag").textContent).toBe("true");

    fireEvent.click(screen.getByText("Log Offline Haul"));
    expect(screen.getByTestId("queue-len").textContent).toBe("1");
    expect(Number(screen.getByTestId("hauls-len").textContent)).toBe(initialHauls);

    fireEvent.click(screen.getByText("Sync Queue"));
    expect(screen.getByTestId("queue-len").textContent).toBe("0");
    expect(Number(screen.getByTestId("hauls-len").textContent)).toBe(initialHauls + 1);

    fireEvent.click(screen.getByText("Receive Latest"));
    expect(Number(screen.getByTestId("lots-len").textContent)).toBe(2);

    fireEvent.click(screen.getByText("Grade Lot"));
    fireEvent.click(screen.getByText("Print Box"));
    expect(Number(screen.getByTestId("boxes-len").textContent)).toBe(3);

    fireEvent.click(screen.getByText("Dispatch Truck"));
    expect(Number(screen.getByTestId("trips-len").textContent)).toBe(2);
    expect(screen.getByTestId("latest-trip-stage").textContent).toBe("loading");

    fireEvent.click(screen.getByText("Advance Truck"));
    expect(screen.getByTestId("latest-trip-stage").textContent).toBe("in-transit");

    fireEvent.click(screen.getByText("Drop King Price"));
    expect(screen.getByTestId("king-store-price").textContent).toBe("985");

    fireEvent.click(screen.getByText("Shortfall Arriving"));
    expect(screen.getByTestId("king-stock").textContent).toBe("arriving");

    fireEvent.click(screen.getByText("Pay Captain"));
    expect(screen.getByTestId("payout-status").textContent).toBe("paid");
  });

  it("enforces admin/admin123 portal gate and stores runtime Supabase target config", () => {
    function GateHarness() {
      const { logoutOperator } = useAuth();
      const [statusMsg, setStatusMsg] = useState("unlocked");
      return (
        <div>
          <span data-testid="portal-secret">{statusMsg}</span>
          <button
            type="button"
            onClick={() => {
              setStatusMsg("locked");
              logoutOperator();
            }}
          >
            Lock Now
          </button>
        </div>
      );
    }

    render(
      <AuthProvider>
        <PortalAuthGate portalName="Ops Command" portalDescription="Protected">
          <GateHarness />
        </PortalAuthGate>
      </AuthProvider>,
    );

    expect(screen.queryByTestId("portal-secret")).toBeNull();
    fireEvent.change(screen.getByLabelText("Portal username"), { target: { value: "admin" } });
    fireEvent.change(screen.getByLabelText("Portal password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Ops Command/i }));
    expect(screen.queryByTestId("portal-secret")).toBeNull();

    fireEvent.change(screen.getByLabelText("Portal password"), { target: { value: "admin123" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Ops Command/i }));
    expect(screen.getByTestId("portal-secret").textContent).toBe("unlocked");

    fireEvent.click(screen.getByText("Lock Now"));
    expect(screen.queryByTestId("portal-secret")).toBeNull();

    saveCustomSupabaseKey("sb_publishable_demo_key");
    const cfg = getRuntimeSupabaseConfig();
    expect(cfg.url).toContain(TARGET_SUPABASE_PROJECT_REF);
    expect(cfg.key).toBe("sb_publishable_demo_key");
    expect(SUPABASE_TABLES_META.length).toBe(15);
    clearCustomSupabaseKey();
  });

  it("relays admin and ops updates across devices via server live-sync endpoints", async () => {
    const postRes = await handleLiveSyncRequest(
      new Request("http://localhost:8080/api/live-sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slice: "admin",
          data: { settings: { activeEvent: "diwali" } },
          updatedAt: 5000,
          sourceClientId: "laptop-admin",
        }),
      }),
    );
    expect(postRes?.status).toBe(200);

    // Older stale timestamp must not overwrite newer snapshot
    await handleLiveSyncRequest(
      new Request("http://localhost:8080/api/live-sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slice: "admin",
          data: { settings: { activeEvent: "default" } },
          updatedAt: 4000,
          sourceClientId: "stale-device",
        }),
      }),
    );

    const getRes = await handleLiveSyncRequest(
      new Request("http://localhost:8080/api/live-sync", { method: "GET" }),
    );
    expect(getRes?.status).toBe(200);
    const snap = (await getRes?.json()) as {
      admin?: { data?: { settings?: { activeEvent?: string } }; sourceClientId?: string };
    };
    expect(snap.admin?.data?.settings?.activeEvent).toBe("diwali");
    expect(snap.admin?.sourceClientId).toBe("laptop-admin");
  });
});
