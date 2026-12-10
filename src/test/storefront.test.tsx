import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { StorefrontProvider, useStorefront } from "@/lib/cart-context";
import { FESTIVAL_EVENTS, getFestivalTheme } from "@/lib/festival-events";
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
});
