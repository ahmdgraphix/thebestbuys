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

import { useOptionalAuth } from "@/lib/auth-context";
import type { FestivalEventId } from "@/lib/festival-events";
import {
  fetchLiveSnapshot,
  pushLiveSlice,
  subscribeLiveStream,
} from "@/lib/live-sync-hub";
import {
  hydrateStorefrontFromSupabase,
  subscribeSupabaseRealtime,
  syncAllStorefrontToSupabase,
  syncProductRequestToSupabase,
  syncStoreOrderToSupabase,
} from "@/lib/supabase-sync";
import {
  deliveryLocations,
  getProductById,
  products as baseCatalogProducts,
  storeLanguages,
  storeOffers as baseStoreOffers,
  type Product,
  type StockStatus,
  type StoreCategory,
  type StoreOffer,
} from "@/lib/storefront-data";

const CART_STORAGE_KEY = "bestbuys:cart:v1";
const PREFS_STORAGE_KEY = "bestbuys:prefs:v1";
const ADMIN_STORAGE_KEY = "bestbuys:admin:v1";

export type ProductOverride = {
  name?: string;
  tamil?: string;
  basePrice?: number;
  badge?: string;
  subCat?: string;
  unit?: string;
  stockStatus?: StockStatus;
  image?: string;
  hidden?: boolean;
};

export type AdminStoreSettings = {
  activeEvent: FestivalEventId;
  festivalCustomBanner: string;
  announcementText: string;
  freeDeliveryThreshold: number;
  heroHeadline: string;
  heroSubtitle: string;
  showCatchTimeline: boolean;
  showRecipesSection: boolean;
  showScannerSection: boolean;
};

export type StoredAdminState = {
  productOverrides: Record<number, ProductOverride>;
  customProducts: Product[];
  disabledOfferIds: string[];
  customOffers: StoreOffer[];
  settings: AdminStoreSettings;
};

export const DEFAULT_ADMIN_SETTINGS: AdminStoreSettings = {
  activeEvent: "default",
  festivalCustomBanner: "",
  announcementText: "Free Chennai delivery over ₹999",
  freeDeliveryThreshold: 999,
  heroHeadline: "Fresh coastal catch, cleaned & cut for your Chennai kitchen.",
  heroSubtitle:
    "Explore verified essentials—wild-caught Chennai seafood, Joiz pickles & masalas, Graina cold-pressed oils, and Petros kitchen tech.",
  showCatchTimeline: true,
  showRecipesSection: true,
  showScannerSection: true,
};

const DEFAULT_ADMIN_STATE: StoredAdminState = {
  productOverrides: {},
  customProducts: [],
  disabledOfferIds: [],
  customOffers: [],
  settings: DEFAULT_ADMIN_SETTINGS,
};

export type CartLine = {
  productId: number;
  quantity: number;
  variant: string;
};

export type CartItem = CartLine & {
  product: Product;
  lineTotal: number;
};

export type StoreOrderItem = {
  productId: number;
  name: string;
  quantity: number;
  variant: string;
};

export type StoreOrder = {
  id: string;
  summary: string;
  slot: string;
  paymentMethod: string;
  total: number;
  advanceRequired: boolean;
  stage: number; // 0: Order placed, 1: Being packed, 2: Out for delivery, 3: Delivered
  createdAt: string;
  deliveryArea?: string;
  lineItems?: StoreOrderItem[];
};

export type RequestMessage = {
  id: string;
  mine: boolean;
  text: string;
};

export type ProductRequest = {
  id: string;
  text: string;
  category: StoreCategory | "bulk" | "other";
  urgency: string;
  status: "Received" | "Looking for it" | "Available";
  unread: boolean;
  msgs: RequestMessage[];
  createdAt: string;
};

type StoredPrefs = {
  wishlist: number[];
  appliedOffers: string[];
  reminders: number[];
  deliveryLocation: string;
  language: string;
  marathonCount: number;
  orders: StoreOrder[];
  requests: ProductRequest[];
};

const DEFAULT_PREFS: StoredPrefs = {
  wishlist: [],
  appliedOffers: [],
  reminders: [],
  deliveryLocation: deliveryLocations[0],
  language: storeLanguages[0],
  marathonCount: 2,
  orders: [],
  requests: [],
};

type StorefrontContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  ready: boolean;
  addItem: (product: Product, variant?: string, quantity?: number) => void;
  setQuantity: (productId: number, variant: string, quantity: number) => void;
  removeItem: (productId: number, variant: string) => void;
  clearCart: () => void;

  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  appliedOffers: string[];
  toggleOffer: (offerId: string) => void;
  reminders: number[];
  toggleReminder: (productId: number) => void;
  deliveryLocation: string;
  setDeliveryLocation: (location: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  marathonCount: number;
  orders: StoreOrder[];
  placeDemoOrder: (slot: string, paymentMethod: string) => StoreOrder;
  requests: ProductRequest[];
  unreadRequestsCount: number;
  submitProductRequest: (text: string, category: ProductRequest["category"], urgency: string) => ProductRequest;
  markRequestRead: (requestId: string) => void;
  sendRequestMessage: (requestId: string, text: string) => void;

  // Live Admin State & Controls
  adminState: StoredAdminState;
  allAdminProducts: (Product & { isHidden: boolean; isCustom: boolean })[];
  managedProducts: Product[];
  managedOffers: StoreOffer[];
  updateProductOverride: (productId: number, patch: ProductOverride) => void;
  clearProductOverride: (productId: number) => void;
  addCustomProduct: (input: {
    name: string;
    tamil: string;
    category: StoreCategory;
    subCat: string;
    basePrice: number;
    unit: string;
    badge: string;
    cuts: string[];
    stockStatus: StockStatus;
    image: string;
  }) => Product;
  deleteCustomProduct: (productId: number) => void;
  toggleOfferEnabled: (offerId: string) => void;
  addCustomOffer: (offer: Omit<StoreOffer, "id">) => StoreOffer;
  deleteCustomOffer: (offerId: string) => void;
  updateOrderStage: (orderId: string, stage: number) => void;
  deleteOrder: (orderId: string) => void;
  updateRequestStatus: (requestId: string, status: ProductRequest["status"]) => void;
  sendAdminReply: (requestId: string, text: string) => void;
  updateAdminSettings: (patch: Partial<AdminStoreSettings>) => void;
  resetAdminState: () => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

function parseCart(raw: string): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartLine => {
      if (item === null || typeof item !== "object") return false;
      const line = item as Record<string, unknown>;
      return (
        typeof line["productId"] === "number" &&
        typeof line["quantity"] === "number" &&
        Number.isFinite(line["quantity"]) &&
        typeof line["variant"] === "string" &&
        getProductById(line["productId"]) !== undefined
      );
    });
  } catch {
    return [];
  }
}

function parsePrefs(raw: string): StoredPrefs {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
      appliedOffers: Array.isArray(parsed.appliedOffers) ? parsed.appliedOffers : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      deliveryLocation:
        typeof parsed.deliveryLocation === "string" ? parsed.deliveryLocation : DEFAULT_PREFS.deliveryLocation,
      language: typeof parsed.language === "string" ? parsed.language : DEFAULT_PREFS.language,
      marathonCount: typeof parsed.marathonCount === "number" ? parsed.marathonCount : DEFAULT_PREFS.marathonCount,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function parseAdminState(raw: string): StoredAdminState {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredAdminState>;
    return {
      productOverrides:
        parsed.productOverrides && typeof parsed.productOverrides === "object"
          ? parsed.productOverrides
          : {},
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      disabledOfferIds: Array.isArray(parsed.disabledOfferIds) ? parsed.disabledOfferIds : [],
      customOffers: Array.isArray(parsed.customOffers) ? parsed.customOffers : [],
      settings: {
        ...DEFAULT_ADMIN_SETTINGS,
        ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}),
      },
    };
  } catch {
    return DEFAULT_ADMIN_STATE;
  }
}

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const auth = useOptionalAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [prefs, setPrefs] = useState<StoredPrefs>(DEFAULT_PREFS);
  const [adminState, setAdminState] = useState<StoredAdminState>(DEFAULT_ADMIN_STATE);
  const [ready, setReady] = useState(false);

  // Serialized fingerprints so remote updates never echo-loop back to server/Supabase
  const syncedAdminJsonRef = useRef<string>("");
  const syncedOrdersJsonRef = useRef<string>("");
  const syncedRequestsJsonRef = useRef<string>("");

  const applyRemoteAdmin = useCallback((rawAdmin: unknown) => {
    if (!rawAdmin || typeof rawAdmin !== "object") return;
    const normalized = parseAdminState(JSON.stringify(rawAdmin));
    const json = JSON.stringify(normalized);
    if (json === syncedAdminJsonRef.current) return;
    syncedAdminJsonRef.current = json;
    setAdminState(normalized);
  }, []);

  const applyRemoteOrders = useCallback((rawOrders: unknown) => {
    if (!Array.isArray(rawOrders)) return;
    const json = JSON.stringify(rawOrders);
    if (json === syncedOrdersJsonRef.current) return;
    syncedOrdersJsonRef.current = json;
    setPrefs((curr) => ({ ...curr, orders: rawOrders as StoreOrder[] }));
  }, []);

  const applyRemoteRequests = useCallback((rawReqs: unknown) => {
    if (!Array.isArray(rawReqs)) return;
    const json = JSON.stringify(rawReqs);
    if (json === syncedRequestsJsonRef.current) return;
    syncedRequestsJsonRef.current = json;
    setPrefs((curr) => ({ ...curr, requests: rawReqs as ProductRequest[] }));
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      const savedPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
      const savedAdmin = window.localStorage.getItem(ADMIN_STORAGE_KEY);
      const parsedPrefs = savedPrefs ? parsePrefs(savedPrefs) : DEFAULT_PREFS;
      const parsedAdmin = savedAdmin ? parseAdminState(savedAdmin) : DEFAULT_ADMIN_STATE;
      // Initialize fingerprints before marking ready so initial mount doesn't overwrite server state
      syncedAdminJsonRef.current = JSON.stringify(parsedAdmin);
      syncedOrdersJsonRef.current = JSON.stringify(parsedPrefs.orders);
      syncedRequestsJsonRef.current = JSON.stringify(parsedPrefs.requests);
      setLines(savedCart ? parseCart(savedCart) : []);
      setPrefs(parsedPrefs);
      setAdminState(parsedAdmin);
    };
    syncFromStorage();
    setReady(true);

    const pullRemoteStorefront = async () => {
      const snap = await fetchLiveSnapshot();
      if (snap?.admin?.data) applyRemoteAdmin(snap.admin.data);
      if (snap?.orders?.data) applyRemoteOrders(snap.orders.data);
      if (snap?.requests?.data) applyRemoteRequests(snap.requests.data);

      const supa = await hydrateStorefrontFromSupabase();
      if (supa) {
        if (supa.adminPatch && !snap?.admin?.data) {
          setAdminState((curr) => {
            const merged: StoredAdminState = {
              ...curr,
              ...supa.adminPatch,
              settings: { ...curr.settings, ...(supa.adminPatch?.settings ?? {}) },
            };
            syncedAdminJsonRef.current = JSON.stringify(merged);
            return merged;
          });
        }
        if (supa.orders && supa.orders.length > 0 && !snap?.orders?.data) {
          applyRemoteOrders(supa.orders);
        }
        if (supa.requests && supa.requests.length > 0 && !snap?.requests?.data) {
          applyRemoteRequests(supa.requests);
        }
      }
    };

    void pullRemoteStorefront();

    const unsubSse = subscribeLiveStream((envelope) => {
      if (envelope.slice === "admin") applyRemoteAdmin(envelope.data);
      if (envelope.slice === "orders") applyRemoteOrders(envelope.data);
      if (envelope.slice === "requests") applyRemoteRequests(envelope.data);
    });

    const unsubSupa = subscribeSupabaseRealtime(
      () => {
        void hydrateStorefrontFromSupabase().then((supa) => {
          if (!supa) return;
          if (supa.adminPatch) {
            setAdminState((curr) => {
              const merged: StoredAdminState = {
                ...curr,
                ...supa.adminPatch,
                settings: { ...curr.settings, ...(supa.adminPatch?.settings ?? {}) },
              };
              syncedAdminJsonRef.current = JSON.stringify(merged);
              return merged;
            });
          }
          if (supa.orders) applyRemoteOrders(supa.orders);
          if (supa.requests) applyRemoteRequests(supa.requests);
        });
      },
      () => {},
    );

    const handleVisibility = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        void pullRemoteStorefront();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY && e.newValue !== null) {
        setLines(parseCart(e.newValue));
      } else if (e.key === PREFS_STORAGE_KEY && e.newValue !== null) {
        const parsed = parsePrefs(e.newValue);
        syncedOrdersJsonRef.current = JSON.stringify(parsed.orders);
        syncedRequestsJsonRef.current = JSON.stringify(parsed.requests);
        setPrefs(parsed);
      } else if (e.key === ADMIN_STORAGE_KEY && e.newValue !== null) {
        const parsed = parseAdminState(e.newValue);
        syncedAdminJsonRef.current = JSON.stringify(parsed);
        setAdminState(parsed);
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
  }, [applyRemoteAdmin, applyRemoteOrders, applyRemoteRequests]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    const ordersJson = JSON.stringify(prefs.orders);
    if (ordersJson !== syncedOrdersJsonRef.current) {
      syncedOrdersJsonRef.current = ordersJson;
      void pushLiveSlice("orders", prefs.orders);
    }
    const reqsJson = JSON.stringify(prefs.requests);
    if (reqsJson !== syncedRequestsJsonRef.current) {
      syncedRequestsJsonRef.current = reqsJson;
      void pushLiveSlice("requests", prefs.requests);
    }
  }, [prefs, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminState));
    const adminJson = JSON.stringify(adminState);
    if (adminJson !== syncedAdminJsonRef.current) {
      syncedAdminJsonRef.current = adminJson;
      void pushLiveSlice("admin", adminState);
    }
  }, [adminState, ready]);

  const addItem = useCallback((product: Product, variant?: string, quantity = 1) => {
    const chosenVariant = variant ?? product.cuts[0] ?? product.unit;
    setLines((current) => {
      const match = current.find((line) => line.productId === product.id && line.variant === chosenVariant);
      if (match) {
        return current.map((line) =>
          line.productId === product.id && line.variant === chosenVariant
            ? { ...line, quantity: line.quantity + quantity }
            : line,
        );
      }
      return [...current, { productId: product.id, quantity, variant: chosenVariant }];
    });
  }, []);

  const setQuantity = useCallback((productId: number, variant: string, quantity: number) => {
    if (quantity <= 0) {
      setLines((current) => current.filter((line) => !(line.productId === productId && line.variant === variant)));
      return;
    }
    setLines((current) =>
      current.map((line) => (line.productId === productId && line.variant === variant ? { ...line, quantity } : line)),
    );
  }, []);

  const removeItem = useCallback((productId: number, variant: string) => {
    setLines((current) => current.filter((line) => !(line.productId === productId && line.variant === variant)));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const toggleWishlist = useCallback((productId: number) => {
    setPrefs((curr) => ({
      ...curr,
      wishlist: curr.wishlist.includes(productId)
        ? curr.wishlist.filter((id) => id !== productId)
        : [...curr.wishlist, productId],
    }));
  }, []);

  const toggleOffer = useCallback((offerId: string) => {
    setPrefs((curr) => ({
      ...curr,
      appliedOffers: curr.appliedOffers.includes(offerId)
        ? curr.appliedOffers.filter((id) => id !== offerId)
        : [...curr.appliedOffers, offerId],
    }));
  }, []);

  const toggleReminder = useCallback((productId: number) => {
    setPrefs((curr) => ({
      ...curr,
      reminders: curr.reminders.includes(productId)
        ? curr.reminders.filter((id) => id !== productId)
        : [...curr.reminders, productId],
    }));
  }, []);

  const setDeliveryLocation = useCallback((deliveryLocation: string) => {
    setPrefs((curr) => ({ ...curr, deliveryLocation }));
  }, []);

  const setLanguage = useCallback((language: string) => {
    setPrefs((curr) => ({ ...curr, language }));
  }, []);

  const allAdminProducts = useMemo(() => {
    const combined = [...adminState.customProducts, ...baseCatalogProducts];
    return combined.map((p) => {
      const ov = adminState.productOverrides[p.id];
      const isCustom = adminState.customProducts.some((c) => c.id === p.id);
      const nextImage = ov?.image && ov.image.trim() ? ov.image.trim() : p.image;
      const merged: Product & { isHidden: boolean; isCustom: boolean } = {
        ...p,
        ...(ov?.name ? { name: ov.name } : {}),
        ...(ov?.tamil !== undefined ? { tamil: ov.tamil } : {}),
        ...(typeof ov?.basePrice === "number" && ov.basePrice > 0 ? { basePrice: ov.basePrice } : {}),
        ...(ov?.badge ? { badge: ov.badge } : {}),
        ...(ov?.subCat ? { subCat: ov.subCat } : {}),
        ...(ov?.unit ? { unit: ov.unit } : {}),
        ...(ov?.stockStatus ? { stockStatus: ov.stockStatus } : {}),
        image: nextImage,
        gallery: ov?.image && ov.image.trim() ? [nextImage, ...p.gallery] : p.gallery,
        isHidden: Boolean(ov?.hidden),
        isCustom,
      };
      return merged;
    });
  }, [adminState.customProducts, adminState.productOverrides]);

  const managedProducts = useMemo<Product[]>(
    () =>
      allAdminProducts
        .filter((p) => !p.isHidden)
        .map(({ isHidden: _h, isCustom: _c, ...product }) => product),
    [allAdminProducts],
  );

  const managedOffers = useMemo<StoreOffer[]>(() => {
    const builtIn = baseStoreOffers.filter((o) => !adminState.disabledOfferIds.includes(o.id));
    return [...adminState.customOffers, ...builtIn];
  }, [adminState.disabledOfferIds, adminState.customOffers]);

  const items = useMemo(
    () =>
      lines.flatMap((line) => {
        const product =
          managedProducts.find((p) => p.id === line.productId) ?? getProductById(line.productId);
        return product ? [{ ...line, product, lineTotal: product.basePrice * line.quantity }] : [];
      }),
    [lines, managedProducts],
  );

  const itemCount = useMemo(() => items.reduce((total, item) => total + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((total, item) => total + item.lineTotal, 0), [items]);

  const discountAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    return prefs.appliedOffers.reduce((acc, offerId) => {
      const offer = managedOffers.find((o) => o.id === offerId);
      if (!offer || subtotal < offer.minOrder || offer.id === "free-delivery") return acc;
      return acc + offer.discountFlat;
    }, 0);
  }, [prefs.appliedOffers, managedOffers, subtotal]);

  const placeDemoOrder = useCallback(
    (slot: string, paymentMethod: string): StoreOrder => {
      const netTotal = Math.max(0, subtotal - discountAmount);
      const advanceRequired = netTotal >= 5000;
      const lineItems: StoreOrderItem[] = items.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        quantity: item.quantity,
        variant: item.variant,
      }));
      const firstTitle = items[0]
        ? `${items[0].product.name} (${items[0].variant}) × ${items[0].quantity}${
            items.length > 1 ? ` +${items.length - 1} more` : ""
          }`
        : `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
      const order: StoreOrder = {
        id: `BB-${Math.floor(1000 + Math.random() * 9000)}`,
        summary: `${firstTitle} • ${slot}`,
        slot,
        paymentMethod,
        total: netTotal,
        advanceRequired,
        stage: 0,
        createdAt: new Date().toISOString(),
        deliveryArea: prefs.deliveryLocation,
        lineItems,
      };
      setPrefs((curr) => ({
        ...curr,
        orders: [order, ...curr.orders],
        marathonCount: netTotal >= 2000 ? Math.min(5, curr.marathonCount + 1) : curr.marathonCount,
      }));
      setLines([]);
      void syncStoreOrderToSupabase(order, auth?.customerUser?.email ?? "guest@thebestbuys.org");
      return order;
    },
    [subtotal, discountAmount, itemCount, items, prefs.deliveryLocation, auth?.customerUser?.email],
  );

  const submitProductRequest = useCallback(
    (text: string, category: ProductRequest["category"], urgency: string): ProductRequest => {
      const req: ProductRequest = {
        id: `req-${Date.now()}`,
        text: text.trim(),
        category,
        urgency,
        status: "Received",
        unread: false,
        msgs: [
          { id: `m1-${Date.now()}`, mine: true, text: text.trim() },
          {
            id: `m2-${Date.now()}`,
            mine: false,
            text: "Thanks! Kadal & Joiz received your request and are checking with our Kasimedu harbour & Petros suppliers.",
          },
        ],
        createdAt: new Date().toISOString(),
      };
      setPrefs((curr) => ({ ...curr, requests: [req, ...curr.requests] }));
      void syncProductRequestToSupabase(req, auth?.customerUser?.email ?? "guest@thebestbuys.org");
      return req;
    },
    [auth?.customerUser?.email],
  );

  const markRequestRead = useCallback((requestId: string) => {
    setPrefs((curr) => ({
      ...curr,
      requests: curr.requests.map((r) => (r.id === requestId ? { ...r, unread: false } : r)),
    }));
  }, []);

  const sendRequestMessage = useCallback((requestId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setPrefs((curr) => ({
      ...curr,
      requests: curr.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "Looking for it",
              msgs: [
                ...r.msgs,
                { id: `mu-${Date.now()}`, mine: true, text: trimmed },
                {
                  id: `ma-${Date.now() + 1}`,
                  mine: false,
                  text: "Got it! We've noted that preference and will confirm price & availability shortly.",
                },
              ],
            }
          : r,
      ),
    }));
  }, []);

  const unreadRequestsCount = useMemo(
    () => prefs.requests.filter((r) => r.unread).length,
    [prefs.requests],
  );

  const updateProductOverride = useCallback((productId: number, patch: ProductOverride) => {
    setAdminState((curr) => ({
      ...curr,
      productOverrides: {
        ...curr.productOverrides,
        [productId]: {
          ...curr.productOverrides[productId],
          ...patch,
        },
      },
    }));
  }, []);

  const clearProductOverride = useCallback((productId: number) => {
    setAdminState((curr) => {
      const next = { ...curr.productOverrides };
      delete next[productId];
      return { ...curr, productOverrides: next };
    });
  }, []);

  const addCustomProduct = useCallback(
    (input: {
      name: string;
      tamil: string;
      category: StoreCategory;
      subCat: string;
      basePrice: number;
      unit: string;
      badge: string;
      cuts: string[];
      stockStatus: StockStatus;
      image: string;
    }): Product => {
      const id = Date.now();
      const refProduct = baseCatalogProducts.find((p) => p.category === input.category) ?? baseCatalogProducts[0];
      const fallback = refProduct?.fallbackImage ?? "";
      const primaryImg = input.image.trim() || fallback;
      const slugBase = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const created: Product = {
        id,
        source: input.category === "seafood" ? "thebestbuys.org" : "petrosglobalexim.com",
        category: input.category as Product["category"],
        subCat: input.subCat.trim() || "Featured",
        name: input.name.trim(),
        tamil: input.tamil.trim() || input.name.trim(),
        basePrice: Math.max(1, Number(input.basePrice) || 199),
        unit: input.unit.trim() || "500g Pack",
        cuts: input.cuts.length > 0 ? input.cuts : ["Standard Cut"],
        badge: input.badge.trim() || "New Arrival",
        protein: refProduct?.protein ?? "18g",
        omega3: refProduct?.omega3 ?? "0.8g",
        kcal: refProduct?.kcal ?? "120 kcal",
        bone: refProduct?.bone ?? "Cleaned",
        dish: "Chef Special",
        imageKey: refProduct?.imageKey ?? "kingFish",
        slug: `${slugBase || "item"}-${id}`,
        image: primaryImg,
        fallbackImage: fallback,
        gallery: [primaryImg, fallback].filter(Boolean),
        localAlias: "",
        stockStatus: input.stockStatus,
      };
      setAdminState((curr) => ({
        ...curr,
        customProducts: [created, ...curr.customProducts],
      }));
      return created;
    },
    [],
  );

  const deleteCustomProduct = useCallback((productId: number) => {
    setAdminState((curr) => ({
      ...curr,
      customProducts: curr.customProducts.filter((p) => p.id !== productId),
    }));
  }, []);

  const toggleOfferEnabled = useCallback((offerId: string) => {
    setAdminState((curr) => ({
      ...curr,
      disabledOfferIds: curr.disabledOfferIds.includes(offerId)
        ? curr.disabledOfferIds.filter((id) => id !== offerId)
        : [...curr.disabledOfferIds, offerId],
    }));
  }, []);

  const addCustomOffer = useCallback((offer: Omit<StoreOffer, "id">): StoreOffer => {
    const created: StoreOffer = {
      ...offer,
      id: `custom-${Date.now()}`,
    };
    setAdminState((curr) => ({
      ...curr,
      customOffers: [created, ...curr.customOffers],
    }));
    return created;
  }, []);

  const deleteCustomOffer = useCallback((offerId: string) => {
    setAdminState((curr) => ({
      ...curr,
      customOffers: curr.customOffers.filter((o) => o.id !== offerId),
    }));
  }, []);

  const updateOrderStage = useCallback((orderId: string, stage: number) => {
    const clamped = Math.max(0, Math.min(3, stage));
    setPrefs((curr) => ({
      ...curr,
      orders: curr.orders.map((o) => (o.id === orderId ? { ...o, stage: clamped } : o)),
    }));
  }, []);

  const deleteOrder = useCallback((orderId: string) => {
    setPrefs((curr) => ({
      ...curr,
      orders: curr.orders.filter((o) => o.id !== orderId),
    }));
  }, []);

  const updateRequestStatus = useCallback(
    (requestId: string, status: ProductRequest["status"]) => {
      setPrefs((curr) => ({
        ...curr,
        requests: curr.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
      }));
    },
    [],
  );

  const sendAdminReply = useCallback((requestId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setPrefs((curr) => ({
      ...curr,
      requests: curr.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              unread: true,
              msgs: [...r.msgs, { id: `adm-${Date.now()}`, mine: false, text: trimmed }],
            }
          : r,
      ),
    }));
  }, []);

  const updateAdminSettings = useCallback((patch: Partial<AdminStoreSettings>) => {
    setAdminState((curr) => ({
      ...curr,
      settings: { ...curr.settings, ...patch },
    }));
  }, []);

  const resetAdminState = useCallback(() => {
    setAdminState(DEFAULT_ADMIN_STATE);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      void syncAllStorefrontToSupabase({
        products: allAdminProducts,
        orders: prefs.orders,
        offers: [...adminState.customOffers, ...baseStoreOffers],
        disabledOfferIds: adminState.disabledOfferIds,
        requests: prefs.requests,
        settings: adminState.settings,
        userEmail: auth?.customerUser?.email ?? "guest@thebestbuys.org",
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [
    ready,
    allAdminProducts,
    prefs.orders,
    prefs.requests,
    adminState.customOffers,
    adminState.disabledOfferIds,
    adminState.settings,
    auth?.customerUser?.email,
  ]);

  const value = useMemo<StorefrontContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      discountAmount,
      ready,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      wishlist: prefs.wishlist,
      toggleWishlist,
      appliedOffers: prefs.appliedOffers,
      toggleOffer,
      reminders: prefs.reminders,
      toggleReminder,
      deliveryLocation: prefs.deliveryLocation,
      setDeliveryLocation,
      language: prefs.language,
      setLanguage,
      marathonCount: prefs.marathonCount,
      orders: prefs.orders,
      placeDemoOrder,
      requests: prefs.requests,
      unreadRequestsCount,
      submitProductRequest,
      markRequestRead,
      sendRequestMessage,
      adminState,
      allAdminProducts,
      managedProducts,
      managedOffers,
      updateProductOverride,
      clearProductOverride,
      addCustomProduct,
      deleteCustomProduct,
      toggleOfferEnabled,
      addCustomOffer,
      deleteCustomOffer,
      updateOrderStage,
      deleteOrder,
      updateRequestStatus,
      sendAdminReply,
      updateAdminSettings,
      resetAdminState,
    }),
    [
      items,
      itemCount,
      subtotal,
      discountAmount,
      ready,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      prefs,
      toggleWishlist,
      toggleOffer,
      toggleReminder,
      setDeliveryLocation,
      setLanguage,
      placeDemoOrder,
      unreadRequestsCount,
      submitProductRequest,
      markRequestRead,
      sendRequestMessage,
      adminState,
      allAdminProducts,
      managedProducts,
      managedOffers,
      updateProductOverride,
      clearProductOverride,
      addCustomProduct,
      deleteCustomProduct,
      toggleOfferEnabled,
      addCustomOffer,
      deleteCustomOffer,
      updateOrderStage,
      deleteOrder,
      updateRequestStatus,
      sendAdminReply,
      updateAdminSettings,
      resetAdminState,
    ],
  );

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const value = useContext(StorefrontContext);
  if (!value) throw new Error("useStorefront must be used within StorefrontProvider.");
  return value;
}
